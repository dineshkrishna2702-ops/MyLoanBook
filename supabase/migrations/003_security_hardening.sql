begin;

-- 1. Fix mutable search_path on trigger helper function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- 2. Align DELETE RLS policies on child tables with SELECT/INSERT/UPDATE ownership checks
alter policy "repayments_delete_own"
  on public.repayments
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = repayments.loan_id and l.user_id = auth.uid()
    )
  );

alter policy "outstanding_balances_delete_own"
  on public.outstanding_balances
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.loans l
      where l.id = outstanding_balances.loan_id and l.user_id = auth.uid()
    )
  );

commit;
