-- the app's content version is a short hash, not a number
alter table public.events alter column cv type text;

-- older projects hand every new table to all roles. Start from nothing, then add what sync needs
revoke all on public.events from anon, authenticated;
revoke all on sequence public.events_seq_seq from anon, authenticated;
grant select, insert on public.events to authenticated;
