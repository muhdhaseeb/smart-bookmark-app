"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Bookmark = {
  id: string;
  title: string;
  url: string;
  user_id: string;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);

  // ✅ URL validation helper
  const isValidUrl = (value: string) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  };

  useEffect(() => {
    let channel: any;

    const init = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.push("/login");
        return;
      }

      setUser(data.user);

      const { data: initialData, error } = await supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      if (!error && initialData) {
        setBookmarks(initialData);
      }

      channel = supabase
        .channel("bookmarks-channel")

        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "bookmarks",
          },
          (payload) => {
            const newRow = payload.new as Bookmark;
            setBookmarks((prev) => [newRow, ...prev]);
          }
        )

        .on(
          "postgres_changes",
          {
            event: "DELETE",
            schema: "public",
            table: "bookmarks",
          },
          (payload) => {
            const oldRow = payload.old as Bookmark;

            setBookmarks((prev) =>
              prev.filter((bm) => bm.id !== oldRow.id)
            );
          }
        )

        .subscribe();

      setLoading(false);
    };

    init();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [router]);

  const handleAdd = async () => {
    if (!user) return;

    const trimmedTitle = title.trim();
    let trimmedUrl = url.trim();

    if (!trimmedTitle || !trimmedUrl) return;

    // Auto-add https:// if missing
    if (!/^https?:\/\//i.test(trimmedUrl)) {
      trimmedUrl = "https://" + trimmedUrl;
    }

    if (!isValidUrl(trimmedUrl)) {
      alert("Please enter a valid URL.");
      return;
    }

    setAdding(true);

    await supabase.from("bookmarks").insert([
      {
        title: trimmedTitle,
        url: trimmedUrl,
        user_id: user.id,
      },
    ]);

    setTitle("");
    setUrl("");
    setAdding(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <div className="w-full max-w-2xl bg-white shadow-2xl rounded-2xl p-8 transition-all">

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Smart Bookmarks
          </h1>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-600 hover:underline transition"
          >
            Logout
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            type="text"
            placeholder="Bookmark title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-gray-300 focus:border-black focus:ring-2 focus:ring-black outline-none p-3 rounded-lg flex-1 transition"
          />
          <input
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="border border-gray-300 focus:border-black focus:ring-2 focus:ring-black outline-none p-3 rounded-lg flex-1 transition"
          />
          <button
            onClick={handleAdd}
            disabled={adding}
            className="bg-black text-white px-6 py-3 rounded-lg 
                      hover:bg-gray-800 
                      active:scale-95 
                      active:shadow-inner 
                      transition-all duration-150 
                      disabled:opacity-50 
                      disabled:cursor-not-allowed"
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </div>

        {bookmarks.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">No bookmarks yet</p>
            <p className="text-sm mt-2">
              Add your first bookmark above.
            </p>
          </div>
        )}

        <ul className="space-y-4">
          {bookmarks.map((bm) => (
            <li
              key={bm.id}
              className="border border-gray-200 rounded-xl p-4 
                        flex justify-between items-center 
                        bg-white 
                        hover:shadow-lg 
                        hover:-translate-y-1 
                        transition-all duration-200"
            >
              <div className="max-w-[75%]">
                <p className="font-semibold text-lg truncate">
                  {bm.title}
                </p>
                <a
                  href={bm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 text-sm truncate block 
                            hover:underline 
                            transition"
                >
                  {bm.url}
                </a>
              </div>

              <button
                onClick={() => handleDelete(bm.id)}
                className="text-sm text-red-500 
                          hover:text-white 
                          hover:bg-red-500 
                          px-3 py-1 
                          rounded-md 
                          transition-all duration-200 
                          active:scale-95"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>

      </div>
    </div>
  );
}
