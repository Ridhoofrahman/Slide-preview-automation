-- Load reduction (16 Dec 2026, panel v3.11 / dashboard 1.1). Pilot outage the same day: the database (NANO compute) was
-- overloaded by realtime and polling; compute is Micro since then. This script lets the apps match an order exactly and filter
-- their live updates to one order or one team.
--
-- Safe while people use the app: no long locks, no rewrite of a table. Run it in Supabase → SQL Editor in THREE parts, in order.
-- Run it BEFORE pushing panel v3.11 / the new dashboard (they also work without it, the old slower way, until it has run).
-- Old panels (v3.08 and older) keep working: they never read the new columns, and the triggers fill them for their sends too.
--
--   Part 1: one Run (a few seconds). Function, columns, triggers, lighter notify_claim.
--   Part 2: run each UPDATE again until it says "UPDATE 0" (fills order_key on existing rows, 2000 at a time).
--   Part 3: run each CREATE INDEX on its own (select the line, Run selected). CONCURRENTLY can't run with other statements.
--
-- Undo (if ever needed), in this order:
--   drop trigger if exists shot_comment_order_key on public.shot_comments;
--   drop trigger if exists slide_shot_order_key on public.slide_shots;
--   (the columns and indexes can stay; old panels never read them)


-- ============================================================ PART 1 (one Run) ============================================
-- Give up instead of queueing behind a long query (a queued ALTER would block everyone's reads). If it says
-- "canceling statement due to lock timeout", just run Part 1 again.
set lock_timeout = '5s';

-- 1. The order key = the order's digits, same rule as orderId() in both apps:
--    "Order #354513", "#354513", "354513" → '354513'; "Order #354513 - ACME" → '354513' (5-7 digits at the start);
--    anything else → the name in lower case, trimmed.
create or replace function public.slideshot_order_key(p text) returns text
  language sql immutable set search_path = '' as $$
  select coalesce(
    (pg_catalog.regexp_match(pg_catalog.btrim(p), '^(?:order\s*)?#?\s*(\d+)\s*$', 'i'))[1],
    (pg_catalog.regexp_match(pg_catalog.btrim(p), '^(?:order\s*)?#?\s*(\d{5,7})(?!\d)', 'i'))[1],
    pg_catalog.lower(pg_catalog.btrim(p)))
$$;

-- 2. New columns (no default: adding them is instant and doesn't rewrite the table)
alter table public.slide_shots   add column if not exists order_key text;   -- the order's digits (exact match, realtime filter)
alter table public.shot_comments add column if not exists order_key text;   -- copied from the slide, for the realtime filter
alter table public.shot_comments add column if not exists team text;        -- the slide's team, for the dashboard's filter

-- 3. Filled by triggers, so every client (old panels included) writes them without knowing
create or replace function public.slide_shot_order_key() returns trigger
  language plpgsql set search_path = public as $$
begin
  new.order_key := public.slideshot_order_key(new.project);
  return new;
end $$;
create or replace trigger slide_shot_order_key before insert or update of project on public.slide_shots
  for each row execute function public.slide_shot_order_key();

create or replace function public.shot_comment_order_key() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  select public.slideshot_order_key(s.project), s.team into new.order_key, new.team
    from public.slide_shots s where s.id = new.shot_id;
  return new;
end $$;
create or replace trigger shot_comment_order_key before insert or update of shot_id on public.shot_comments
  for each row execute function public.shot_comment_order_key();

-- 4. notify_claim (called every minute by the notify-slack cron): same as sql/notifications.sql, but the clean-up of sent rows
--    older than 30 days runs once an hour (minute 0) instead of every minute. Nothing else changes; with nothing due the
--    Edge Function still returns right after this call.
create or replace function public.notify_claim(p_groups int default 100) returns setof public.notification_queue
  language plpgsql security definer set search_path = public
as $$
begin
  if extract(minute from now()) = 0 then
    delete from public.notification_queue where sent_at < now() - interval '30 days';   -- housekeeping, hourly
  end if;
  return query
  with due as (
    select distinct q.group_key from public.notification_queue q
     where q.sent_at is null and q.attempts < 5 and q.send_after <= now()
       and (q.claimed_at is null or q.claimed_at < now() - interval '5 minutes')
     limit p_groups),
  rows as (
    select q.id from public.notification_queue q join due using (group_key)
     where q.sent_at is null and q.attempts < 5
       and (q.claimed_at is null or q.claimed_at < now() - interval '5 minutes')
     for update of q skip locked)
  update public.notification_queue q set claimed_at = now() from rows where q.id = rows.id returning q.*;
end $$;
revoke execute on function public.notify_claim(int) from public, anon, authenticated;
grant  execute on function public.notify_claim(int) to service_role;

reset lock_timeout;


-- ============================================================ PART 2 (repeat each until "UPDATE 0") =======================
-- Fills the new columns on existing rows, 2000 rows per run (short row locks only). Each updated row is also a realtime
-- event, so run this after working hours. Slides first, then comments.
update public.slide_shots set order_key = public.slideshot_order_key(project)
 where id in (select id from public.slide_shots where order_key is null limit 2000);

update public.shot_comments c set order_key = public.slideshot_order_key(s.project), team = s.team
  from public.slide_shots s
 where s.id = c.shot_id
   and c.id in (select id from public.shot_comments where order_key is null limit 2000);

-- Check: both should be 0
select (select count(*) from public.slide_shots where order_key is null) as shots_left,
       (select count(*) from public.shot_comments where order_key is null) as comments_left;


-- ============================================================ PART 3 (one statement per Run) ===============================
-- CONCURRENTLY builds the index without blocking writes. IF NOT EXISTS skips an index that is already there (some of these
-- exist from supabase-setup.sql; they are listed so the live database surely has them).
create index concurrently if not exists slide_shots_order_key_idx on public.slide_shots (order_key, created_at desc);
create index concurrently if not exists slide_shots_designer_idx on public.slide_shots (designer_id, file_key);
create index concurrently if not exists slide_shots_project_idx on public.slide_shots (project);
create index concurrently if not exists slide_shots_file_idx on public.slide_shots (file_key, slide_id, version desc);
create index concurrently if not exists slide_shots_created_idx on public.slide_shots (created_at desc);
create index concurrently if not exists shot_comments_shot_idx on public.shot_comments (shot_id, created_at);
create index concurrently if not exists slide_files_order_idx on public.slide_files (order_key);
create index concurrently if not exists slide_files_file_idx on public.slide_files (file_key, slide_id);
create index concurrently if not exists slide_files_shot_idx on public.slide_files (shot_id);
create index concurrently if not exists slide_assignments_order_idx on public.slide_assignments (order_key);
create index concurrently if not exists deliveries_order_idx on public.deliveries (order_key, uploaded_at desc);

-- Check: a CONCURRENTLY build that failed leaves an INVALID index, which IF NOT EXISTS would then skip.
-- This should return no rows; for any row: drop index concurrently public.<name>; then run its CREATE again.
select c.relname as invalid_index from pg_index i join pg_class c on c.oid = i.indexrelid where not i.indisvalid;
