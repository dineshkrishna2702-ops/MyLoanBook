# MyLoanBook

A manual-first personal loan information and EMI repayment management application built for Indian users using React, TypeScript, Tailwind CSS, React Router, Lucide Icons, and Supabase.

> **Product Principle:** MyLoanBook is strictly manual-first. It does not connect to banks or lenders automatically, and clearly separates `User-entered` personal records from `Lender statement` records.

## Features

- **Authentication (Supabase Auth):** Email + password registration, sign-in, session persistence, protected routes, and user profile initialization.
- **Loan Overview:** Searchable dashboard of active loans displaying original loan amount (`₹`), monthly EMI, dynamic repayment progress, remaining instalments, and outstanding balance (shown only when recorded with a reliable source, otherwise `Outstanding: Unavailable`).
- **Add Existing Loan (2-Step Flow):** Validated form accepting Indian currency values, optional fields, and a review screen before saving to Supabase.
- **Individual Loan Details & Repayment Ledger:** View loan terms with source labels, switch between saved loans, edit terms, archive/restore or permanently remove loans, and record/edit/remove full EMI instalments, partial payments, and additional payments.
- **Dynamic Repayment Progress:** Automatically recalculates completed vs. remaining scheduled instalments from `Full instalment` entries while tracking partial and additional payments separately.
- **Outstanding Amount Tracking:** Manually record or update outstanding balances with source (`Lender statement` or `User-entered`) and recorded date.
- **Archived Loans:** View archived loans with preserved repayment history, restore to active, or permanently delete after confirmation.
- **Database Security (RLS):** PostgreSQL schema with Row Level Security ensuring every user can only access their own profile, loans, repayments, and outstanding balances.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Supabase project and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase **SQL Editor**.
3. Copy `.env.example` to `.env` and add your Supabase credentials (from **Project Settings -> API**):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run typecheck` — Run TypeScript type checking
- `npm run test` — Run unit tests (`vitest`)
- `npm run build` — Build production bundle (`dist/`)

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the repository in Vercel (`vercel.json` is pre-configured with SPA rewrites).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Environment Variables.
4. In Supabase Dashboard -> **Authentication -> URL Configuration**, add your production Vercel domain to **Site URL** and **Redirect URLs**.
