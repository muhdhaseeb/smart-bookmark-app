import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    // Supabase handles session automatically on redirect
  }

  return NextResponse.redirect(new URL("/dashboard", request.url));
}
