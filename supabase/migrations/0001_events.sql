-- one row per learning action, never edited
create table public.events (
  id      uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  dev     uuid not null,
  kind    text not null check (kind in ('seen','review','lesson','scene','exam','setting')),
  item    text,
  skill   text,
  grade   smallint check (grade between 1 and 4),
  data    jsonb not null default '{}' check (octet_length(data::text) < 4000),
  at      timestamptz not null check (at < now() + interval '1 day'),
  day     date not null,
  cv      integer not null,
  seq     bigint generated always as identity
);
create index events_pull on public.events (user_id, seq);
alter table public.events enable row level security;
create policy read_own on public.events for select to authenticated using (user_id = (select auth.uid()));
create policy add_own  on public.events for insert to authenticated with check (user_id = (select auth.uid()));
grant select, insert on public.events to authenticated;
