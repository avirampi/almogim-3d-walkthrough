-- Almogim walkthrough: accounts that need an admin's approval + per-user synced state.
-- Paste into Supabase → SQL Editor → Run. Safe to run more than once.

-- ---------- 1. Who may use the app ----------
-- Every account that signs in gets a row here (by the trigger below), not approved.
create table if not exists public.app_users (
  user_id     uuid        primary key references auth.users (id) on delete cascade,
  email       text        not null,
  approved    boolean     not null default false,
  is_admin    boolean     not null default false,
  created_at  timestamptz not null default now(),
  approved_at timestamptz
);
alter table public.app_users enable row level security;

-- Helpers used by the policies. SECURITY DEFINER so they can read app_users without recursing into its RLS.
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
as $$ select coalesce((select is_admin from public.app_users where user_id = auth.uid()), false) $$;

create or replace function public.is_approved() returns boolean
  language sql stable security definer set search_path = ''
as $$ select coalesce((select approved or is_admin from public.app_users where user_id = auth.uid()), false) $$;

-- New sign-ups land here as "waiting for approval".
create or replace function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.app_users (user_id, email) values (new.id, coalesce(new.email, ''))
  on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that already signed in before this script ran.
insert into public.app_users (user_id, email)
  select id, coalesce(email, '') from auth.users
  on conflict (user_id) do nothing;

-- Users see their own row; admins see everyone and are the only ones who can approve.
drop policy if exists "app_users: read own or admin" on public.app_users;
create policy "app_users: read own or admin" on public.app_users
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "app_users: admin updates" on public.app_users;
create policy "app_users: admin updates" on public.app_users
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

revoke all on public.app_users from anon, authenticated;
grant select on public.app_users to authenticated;
grant update (approved, approved_at) on public.app_users to authenticated;

-- ---------- 2. Per-user synced state ----------
create table if not exists public.user_state (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  key        text        not null check (char_length(key) <= 100),
  value      text        not null check (char_length(value) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.user_state enable row level security;

-- Only approved users can read or write, and only their own rows.
drop policy if exists "user_state: own rows" on public.user_state;
create policy "user_state: own rows" on public.user_state
  for all to authenticated
  using ((select auth.uid()) = user_id and (select public.is_approved()))
  with check ((select auth.uid()) = user_id and (select public.is_approved()));

grant select, insert, update, delete on public.user_state to authenticated;
revoke all on public.user_state from anon;

-- ---------- 3. Make yourself the admin (run once, with your own email) ----------
-- update public.app_users set approved = true, is_admin = true where email = 'you@example.com';
