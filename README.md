# 📘 Smart Bookmark App

A real-time bookmark manager built using **Next.js (App Router)** and **Supabase**.

🔗 **Live Demo:**  
https://smart-bookmark-app-rose-eight.vercel.app

---

## 🚀 Tech Stack

- Next.js (App Router)
- Supabase
  - Authentication (Google OAuth)
  - PostgreSQL Database
  - Realtime Subscriptions
- Tailwind CSS
- Vercel Deployment

---

## 🔐 Features

- Google OAuth login (no email/password authentication)
- Add bookmarks (Title + URL)
- URL validation with automatic `https://` prefix
- Delete bookmarks
- Bookmarks are private per user (Row Level Security)
- Real-time sync across multiple browser tabs
- Clean and responsive UI
- Deployed on Vercel (production-ready)

---

## 🧠 Architecture Overview

The application follows a simple but secure architecture:

- Frontend: Next.js App Router
- Authentication: Supabase Google OAuth
- Database: Supabase PostgreSQL
- Security: Row Level Security (RLS)
- Realtime: Supabase `postgres_changes` subscriptions
- Hosting: Vercel

All business logic runs on the client, while security is enforced at the database level using RLS.

---

## 🗄 Database Schema

Table: `bookmarks`

| Column      | Type      | Description |
|-------------|----------|-------------|
| id          | uuid     | Primary key |
| user_id     | uuid     | References auth.users |
| title       | text     | Bookmark title |
| url         | text     | Bookmark URL |
| created_at  | timestamp| Auto-generated |

---

## 🔒 Row Level Security (RLS)

RLS is enabled on the `bookmarks` table to ensure users can only access their own data.

### SELECT Policy

auth.uid() = user_id


### INSERT Policy


auth.uid() = user_id


### DELETE Policy


auth.uid() = user_id


This guarantees per-user data isolation at the database level.

---

## ⚡ Realtime Implementation

- `bookmarks` table added to `supabase_realtime` publication
- `replica identity full` enabled on table
- Separate listeners for:
  - INSERT
  - DELETE
- UI updates immediately when changes occur
- Channel cleanup handled on component unmount

This enables live synchronization across multiple tabs without manual refetching.

---

## ⚠ Challenges Faced & Solutions

### 1️⃣ DELETE Realtime Events Not Updating UI

**Problem:**  
DELETE events were not updating state properly.

**Cause:**  
PostgreSQL was not sending full row data for DELETE events.

**Solution:**  
- Enabled `replica identity full`
- Verified RLS configuration
- Used separate INSERT and DELETE listeners
- Removed redundant client-side filtering

---

### 2️⃣ OAuth Redirect Failing in Production

**Problem:**  
After login, the app redirected back to the login page.

**Cause:**  
`redirectTo` was hardcoded to `http://localhost:3000`.

**Solution:**  
Replaced with dynamic origin:



redirectTo: ${window.location.origin}/auth/callback


This ensures correct redirect behavior in both development and production.

---

## 🛠 Local Development

1. Clone repository
2. Install dependencies:



npm install


3. Create `.env.local`:



NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key


4. Start development server:



npm run dev


---

## 🌍 Production Deployment

- Repository hosted on GitHub (public)
- Deployed on Vercel
- Environment variables configured
- Supabase Site URL and Redirect URLs updated
- Production OAuth tested with multiple Google accounts
- Real-time behavior verified in production

---

## 🎯 Final Notes

This project demonstrates:

- Secure authentication handling
- Proper use of Row Level Security
- Real-time database subscriptions
- Debugging production OAuth issues
- Clean frontend implementation
- Production deployment workflow
