# Supabase Setup Guide for MyLoanBook

1. Create a new project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor** in your Supabase project and run the migration files in order:
   1. `supabase/migrations/001_initial_schema.sql` — creates `profiles`, `loans`, `repayments`, `outstanding_balances`, triggers, constraints, indexes, and RLS policies.
   2. `supabase/migrations/002_table_grants.sql` — idempotent table `GRANT`s for `authenticated` users (skip if already applied via Section 7 of `001_initial_schema.sql`).
   3. `supabase/migrations/003_security_hardening.sql` — sets `search_path = ''` on `public.set_updated_at()` and aligns `DELETE` RLS policies on child tables with parent loan ownership checks.
3. Verify in **Authentication -> Providers -> Email** that Email/Password sign-in is enabled.
   - Under **Authentication -> URL Configuration**, add your local dev URL (`http://localhost:5173/**`) and your production Vercel URL (`https://your-app.vercel.app/**`) to **Redirect URLs**.
4. Copy your **Project URL** and **Anon / Publishable Key** from **Project Settings -> API** into `.env` (for local development) and Vercel Environment Variables (for production):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Never expose your `service_role` key in frontend code or `.env` files shipped to the browser.
