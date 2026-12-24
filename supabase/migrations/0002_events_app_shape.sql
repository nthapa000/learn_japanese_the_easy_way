-- the app's content version is a short hash, not a number
alter table public.events alter column cv type text;

-- older projects hand every new table to all roles. Start from nothing, then add what sync needs
revoke all on public.events from anon, authenticated;
revoke all on sequence public.events_seq_seq from anon, authenticated;
grant select, insert on public.events to authenticated;

-- the app's ids and versions are short. Without a cap one row could hold megabytes
alter table public.events
  add constraint events_short check (octet_length(cv) <= 64 and octet_length(item) <= 64 and octet_length(skill) <= 64);
