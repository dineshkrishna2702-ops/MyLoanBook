# Supabase Setup Guide for MyLoanBook

1. Create a new project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor** in your Supabase project and run the contents of `supabase/migrations/001_initial_schema.sql`.
3. Verify in **Authentication -> Providers -> Email** that Email/Password sign-in is enabled.
   - Under **Authentication -> URL Configuration**, add your local dev URL (`http://localhost:5173/**`) and your production Vercel URL (`https://your-app.vercel.app/**`) to **Redirect URLs**.
4. Copy your **Project URL** and **Anon / Publishable Key** from **Project Settings -> API** into `.env` (for local development) and Vercel Environment Variables (for production):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Never expose your `service_role` key in frontend code or `.env` files shipped to the browser.
