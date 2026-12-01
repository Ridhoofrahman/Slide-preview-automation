-- Temporary DM (Figma 1365:55851, 2026-12-01)
-- A DM picks a designer of their team to stand in while they are away: from / until, with a note.
-- During that window the designer counts as a DM (public.is_dm() is true for them): review, approve,
-- request changes, comment and compile, in both the dashboard and the add-in.
-- Only real DMs (public.design_managers) can assign or revoke a temporary DM, and only for their own team.
-- Every member can see who is (or will be) the temporary DM.
-- Run once in the Supabase SQL Editor. Safe to run again.

create table if not exists public.temp_dms (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  team        text not null,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  note        text,
  created_by  uuid not null default auth.uid(),
  created_at  timestamptz not null default now(),
  revoked_at  timestamptz,
  revoked_by  uuid,
  constraint temp_dms_window check (ends_at > starts_at)
);
create index if not exists temp_dms_user on public.temp_dms (user_id, ends_at);
create index if not exists temp_dms_team on public.temp_dms (team, ends_at);
alter table public.temp_dms enable row level security;

-- A real DM: listed in design_managers (what is_dm() was before this file)
create or replace function public.is_real_dm() returns boolean
  language sql stable security definer set search_path = public
  as $$ select exists (select 1 from public.design_managers where user_id = auth.uid()) $$;

-- Is the signed-in user a temporary DM right now?
create or replace function public.is_temp_dm() returns boolean
  language sql stable security definer set search_path = public
  as $$ select exists (select 1 from public.temp_dms where user_id = auth.uid() and revoked_at is null and now() >= starts_at and now() < ends_at) $$;

-- Every policy that says is_dm() now also lets an active temporary DM through
create or replace function public.is_dm() returns boolean
  language sql stable security definer set search_path = public
  as $$ select public.is_real_dm() or public.is_temp_dm() $$;

-- The signed-in DM's team (profiles is the source of truth)
create or replace function public.my_team() returns text
  language sql stable security definer set search_path = public
  as $$ select team from public.profiles where user_id = auth.uid() $$;

drop policy if exists "temp dms: members read" on public.temp_dms;
create policy "temp dms: members read" on public.temp_dms for select to authenticated using (true);
drop policy if exists "temp dms: DMs add" on public.temp_dms;
create policy "temp dms: DMs add" on public.temp_dms for insert to authenticated
  with check (public.is_real_dm() and created_by = auth.uid() and team = public.my_team());
drop policy if exists "temp dms: DMs revoke" on public.temp_dms;
create policy "temp dms: DMs revoke" on public.temp_dms for update to authenticated
  using (public.is_real_dm() and team = public.my_team()) with check (public.is_real_dm() and team = public.my_team());
drop policy if exists "temp dms: DMs remove" on public.temp_dms;
create policy "temp dms: DMs remove" on public.temp_dms for delete to authenticated
  using (public.is_real_dm() and team = public.my_team());

-- Members only, like every other data table (sql/members-only.sql)
drop policy if exists "members only" on public.temp_dms;
create policy "members only" on public.temp_dms as restrictive for all to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));

-- Live updates on the dashboard
do $$ begin
  alter publication supabase_realtime add table public.temp_dms;
exception when duplicate_object then null; end $$;

-- Check: who is a temporary DM now or later
-- select name, team, starts_at, ends_at, revoked_at from public.temp_dms where ends_at > now() order by starts_at;
