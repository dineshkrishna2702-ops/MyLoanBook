-- MyLoanBook Initial PostgreSQL Schema & Row Level Security Policies
-- Apply this migration in Supabase Dashboard -> SQL Editor (or via Supabase CLI).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Helper trigger function to maintain updated_at timestamps
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Profiles table (linked 1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profile row whenever a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when excluded.full_name <> '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 3. Loans table
-- ---------------------------------------------------------------------------
create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lender_name text not null check (char_length(trim(lender_name)) > 0),
  loan_type text check (loan_type is null or char_length(trim(loan_type)) <= 100),
  original_amount numeric(14, 2) not null check (original_amount > 0),
  monthly_emi numeric(14, 2) not null check (monthly_emi > 0),
  interest_rate numeric(5, 2) check (interest_rate is null or (interest_rate >= 0 and interest_rate <= 100)),
  tenure_months integer not null check (tenure_months > 0 and tenure_months <= 600),
  start_date date not null,
  expected_end_date date check (expected_end_date is null or expected_end_date >= start_date),
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_loans_user_status on public.loans (user_id, status, created_at desc);

drop trigger if exists trg_loans_updated_at on public.loans;
create trigger trg_loans_updated_at
  before update on public.loans
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Repayments table
-- ---------------------------------------------------------------------------
create table if not exists public.repayments (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  payment_date date not null,
  amount numeric(14, 2) not null check (amount > 0),
  classification text not null check (
    classification in ('full_instalment', 'partial_payment', 'additional_payment')
  ),
  information_source text not null check (
    information_source in ('user_entered', 'lender_statement')
  ),
  payment_status text not null check (
    payment_status in ('recorded', 'confirmed')
  ),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A user-entered repayment must never be labelled lender-confirmed
  constraint repayments_source_status_integrity check (
    (information_source = 'user_entered' and payment_status = 'recorded')
    or (information_source = 'lender_statement')
  )
);

create index if not exists idx_repayments_loan_date on public.repayments (loan_id, payment_date desc, created_at desc);
create index if not exists idx_repayments_user_id on public.repayments (user_id);

drop trigger if exists trg_repayments_updated_at on public.repayments;
create trigger trg_repayments_updated_at
  before update on public.repayments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Outstanding Balances table (one latest reliable record per loan)
-- ---------------------------------------------------------------------------
create table if not exists public.outstanding_balances (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null unique references public.loans(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  outstanding_amount numeric(14, 2) not null check (outstanding_amount >= 0),
  information_source text not null check (
    information_source in ('user_entered', 'lender_statement')
  ),
  recorded_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_outstanding_balances_user_id on public.outstanding_balances (user_id);

drop trigger if exists trg_outstanding_balances_updated_at on public.outstanding_balances;
create trigger trg_outstanding_balances_updated_at
  before update on public.outstanding_balances
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.loans enable row level security;
alter table public.repayments enable row level security;
alter table public.outstanding_balances enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Loans policies
drop policy if exists "loans_select_own" on public.loans;
create policy "loans_select_own"
  on public.loans for select
  using (auth.uid() = user_id);

drop policy if exists "loans_insert_own" on public.loans;
create policy "loans_insert_own"
  on public.loans for insert
  with check (auth.uid() = user_id);

drop policy if exists "loans_update_own" on public.loans;
create policy "loans_update_own"
  on public.loans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "loans_delete_own" on public.loans;
create policy "loans_delete_own"
  on public.loans for delete
  using (auth.uid() = user_id);

-- Repayments policies (enforce both user_id ownership and loan ownership)
drop policy if exists "repayments_select_own" on public.repayments;
create policy "repayments_select_own"
  on public.repayments for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = repayments.loan_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "repayments_insert_own" on public.repayments;
create policy "repayments_insert_own"
  on public.repayments for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = repayments.loan_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "repayments_update_own" on public.repayments;
create policy "repayments_update_own"
  on public.repayments for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = repayments.loan_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "repayments_delete_own" on public.repayments;
create policy "repayments_delete_own"
  on public.repayments for delete
  using (auth.uid() = user_id);

-- Outstanding balances policies (enforce both user_id ownership and loan ownership)
drop policy if exists "outstanding_balances_select_own" on public.outstanding_balances;
create policy "outstanding_balances_select_own"
  on public.outstanding_balances for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = outstanding_balances.loan_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "outstanding_balances_insert_own" on public.outstanding_balances;
create policy "outstanding_balances_insert_own"
  on public.outstanding_balances for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = outstanding_balances.loan_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "outstanding_balances_update_own" on public.outstanding_balances;
create policy "outstanding_balances_update_own"
  on public.outstanding_balances for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = outstanding_balances.loan_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "outstanding_balances_delete_own" on public.outstanding_balances;
create policy "outstanding_balances_delete_own"
  on public.outstanding_balances for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 7. Role Grants (enforced by RLS above)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.loans to authenticated;
grant select, insert, update, delete on public.repayments to authenticated;
grant select, insert, update, delete on public.outstanding_balances to authenticated;
