-- Almogim walkthrough: per-user synced state.
-- Paste into Supabase → SQL Editor → Run. Safe to run more than once.

create table if not exists public.user_state (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  key        text        not null check (char_length(key) <= 100),
  value      text        not null check (char_length(value) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Row-level security: each signed-in user can only see and change their own rows.
alter table public.user_state enable row level security;

drop policy if exists "user_state: own rows" on public.user_state;
create policy "user_state: own rows" on public.user_state
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_state to authenticated;
revoke all on public.user_state from anon;
