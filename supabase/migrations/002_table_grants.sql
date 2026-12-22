-- Grant table privileges to authenticated users (enforced by Row Level Security policies).
grant usage on schema public to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.loans to authenticated;
grant select, insert, update, delete on public.repayments to authenticated;
grant select, insert, update, delete on public.outstanding_balances to authenticated;
