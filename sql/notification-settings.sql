-- Slideshot: Slack notification settings for DMs (Uda, 22 Dec 2026; Figma 1884:26800 account menu, 1884:26868 dialog).
-- Run once on live in the Supabase SQL editor, AFTER sql/notifications.sql, sql/temp-dms.sql + sql/temp-dm-notify.sql,
-- sql/load-reduction.sql, sql/revision-stages.sql and sql/order-decks.sql. Then redeploy notify-slack (paste
-- supabase/notify-slack-dashboard.ts). Safe to run twice.
--
-- Each DM (and each Temporary DM, during their window) picks how they hear about slides to review (slides sent, new
-- versions, alternatives). Assignment, approval and change request messages don't change.
--   slide     When a slide is done (default, no row = this): as before, one message per order + designer every 3 min.
--   designer  When a designer is done: same 3 min batch, but the message goes out only when that designer has nothing left
--             to send in that order, stage and deck (no assigned slide unsent, none in "changes"); otherwise the rows are
--             held (send_after = infinity) and join the designer's next message. Plus one reminder per order and stage
--             2 hours before the deadline when slides of the DM's team are still unsent or in "changes".
--   hourly    Hourly summary: one message on the hour for all orders, only when something new was sent.
--   off       Nothing about slides to review is queued.
-- Changing the setting regroups (or, for off, deletes) the recipient's messages that are still waiting.
--
-- Plumbing: the same notification_queue, notify-slack function and one-minute cron. Group keys:
--   slide     recipient|order|slide_sent|designer[|dN]     (unchanged)
--   designer  recipient|order|done|designer[|dN]
--   hourly    recipient|hourly
--   reminder  deadline|order|stage|<deadline epoch>        (recipient_id null: the sender picks the DMs at send time)
-- With nothing due, notify_claim is still the one cheap query of every cron run.

-- 0. Stop early with a clear message when an earlier file is missing
do $$ begin
  if to_regclass('public.notification_queue') is null then raise exception 'Run sql/notifications.sql first.'; end if;
  if to_regclass('public.order_decks') is null then raise exception 'Run sql/order-decks.sql first.'; end if;
  if to_regprocedure('public.stage_num(text)') is null then raise exception 'Run sql/revision-stages.sql first.'; end if;
end $$;

-- 1. The setting: one row per user, only their own
create table if not exists public.notification_settings (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  review_mode text not null default 'slide' check (review_mode in ('slide', 'designer', 'hourly', 'off')),
  updated_at  timestamptz not null default now()
);
alter table public.notification_settings enable row level security;

drop policy if exists "notification_settings own read" on public.notification_settings;
create policy "notification_settings own read" on public.notification_settings
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "notification_settings own insert" on public.notification_settings;
create policy "notification_settings own insert" on public.notification_settings
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "notification_settings own update" on public.notification_settings;
create policy "notification_settings own update" on public.notification_settings
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "members only" on public.notification_settings;
create policy "members only" on public.notification_settings as restrictive for all to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));

revoke all on public.notification_settings from anon;
grant select, insert, update on public.notification_settings to authenticated;

-- A recipient's setting; no row = When a slide is done
create or replace function public.notify_mode(p_user uuid) returns text
  language sql stable security definer set search_path = public
  as $$ select coalesce((select s.review_mode from public.notification_settings s where s.user_id = p_user), 'slide') $$;

-- 2. The queue: a reminder event, and reminders have no recipient row (the sender picks the DMs when it is due)
alter table public.notification_queue drop constraint if exists notification_queue_event_check;
alter table public.notification_queue add constraint notification_queue_event_check
  check (event in ('slide_sent', 'slide_revised', 'assignment_changed', 'changes_requested', 'approved', 'deadline_reminder'));
alter table public.notification_queue alter column recipient_id drop not null;

-- Group key of a review message (slides sent / new versions) for a recipient's setting. The payload carries the designer
-- (designer_key, since this file; older rows: the designer's name) and, on 2+ deck orders, deck_no.
create or replace function public.notify_review_key(p_recipient uuid, p_order text, p_event text, p_payload jsonb, p_mode text)
  returns text language sql immutable set search_path = public
as $$
  select case when p_mode = 'hourly' then p_recipient::text || '|hourly'
    else concat_ws('|', p_recipient::text, p_order, case when p_mode = 'designer' then 'done' else p_event end,
                   coalesce(nullif(p_payload->>'designer_key', ''), nullif(p_payload->>'designer', '')),
                   case when p_payload ? 'deck_no' then 'd' || (p_payload->>'deck_no') end) end
$$;

-- When a new group is due: the next full hour for the summary, else the event's window
create or replace function public.notify_due(p_mode text, p_event text) returns timestamptz
  language sql stable set search_path = public
  as $$ select case when p_mode = 'hourly' then date_trunc('hour', now()) + interval '1 hour' else now() + public.notify_window(p_event) end $$;

-- 3. notify_enqueue: same as sql/order-decks.sql, plus the recipient's setting for review messages.
--    Held rows (send_after = infinity) never set a group's time; a new row starts a new window and the claim takes both.
create or replace function public.notify_enqueue(p_event text, p_recipient uuid, p_actor uuid, p_order_key text,
                                                 p_payload jsonb, p_group_extra text default null) returns void
  language plpgsql security definer set search_path = public
as $$
declare gk text; sa timestamptz; nm text; dk int; dn int; pl jsonb := coalesce(p_payload, '{}'); md text;
        review boolean := p_event in ('slide_sent', 'slide_revised');
begin
  if p_recipient is null or coalesce(p_order_key, '') = '' then return; end if;
  if p_actor is not null and p_actor = p_recipient and p_event <> 'assignment_changed' then return; end if;
  if review then
    md := public.notify_mode(p_recipient);
    if md = 'off' then return; end if;                                   -- Off: queue nothing
    if p_group_extra is not null then pl := pl || jsonb_build_object('designer_key', p_group_extra); end if;
  end if;
  begin
    select count(*) into dn from public.order_decks d where d.order_key = p_order_key;
    if dn >= 2 then
      dk := nullif(pl->>'deck_no', '')::int;
      if dk is null and pl ? 'shot_id' then select s.deck_no into dk from public.slide_shots s where s.id::text = pl->>'shot_id'; end if;
      dk := coalesce(dk, 1);
      pl := pl || jsonb_build_object('deck_no', dk, 'deck_count', dn);
    end if;
  exception when others then dk := null; end;
  if review then
    if dk is null then pl := pl - 'deck_no'; end if;
    gk := public.notify_review_key(p_recipient, p_order_key, p_event, pl, md);
  else
    gk := concat_ws('|', p_recipient::text, p_order_key, p_event, p_group_extra, case when dk is not null then 'd' || dk end);
  end if;
  perform pg_advisory_xact_lock(hashtext(gk));
  select q.send_after into sa from public.notification_queue q
   where q.group_key = gk and q.sent_at is null and q.claimed_at is null and q.send_after < 'infinity' order by q.id limit 1;
  select p.name into nm from public.profiles p where p.user_id = p_actor;
  insert into public.notification_queue (event, recipient_id, actor_id, actor_name, order_key, payload, group_key, send_after)
  values (p_event, p_recipient, p_actor, nm, p_order_key, pl, gk, coalesce(sa, public.notify_due(coalesce(md, 'slide'), p_event)));
end $$;

-- 4. A changed setting applies to the messages still waiting (not to a group a sender run is working on right now)
create or replace function public.notify_settings_regroup() returns trigger
  language plpgsql security definer set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and new.review_mode is not distinct from old.review_mode then return new; end if;
  begin
    if new.review_mode = 'off' then
      delete from public.notification_queue q
       where q.recipient_id = new.user_id and q.event in ('slide_sent', 'slide_revised') and q.sent_at is null and q.claimed_at is null;
    else
      update public.notification_queue q
         set group_key  = public.notify_review_key(q.recipient_id, q.order_key, q.event, q.payload, new.review_mode),
             send_after = case when new.review_mode = 'hourly' then date_trunc('hour', now()) + interval '1 hour'
                               else greatest(now(), q.created_at + public.notify_window(q.event)) end
       where q.recipient_id = new.user_id and q.event in ('slide_sent', 'slide_revised') and q.sent_at is null and q.claimed_at is null;
    end if;
  exception when others then
    raise warning 'notify_settings_regroup: %', sqlerrm;                 -- the setting is saved anyway
  end;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists notify_settings_regroup on public.notification_settings;
create trigger notify_settings_regroup before insert or update on public.notification_settings
  for each row execute function public.notify_settings_regroup();

-- 5. Missing slides reminder: one queue row per order, stage and deadline, due 2 hours before the deadline.
--    The sender decides at that moment who gets it (DMs and active Temporary DMs on When a designer is done) and whether
--    anything is missing. Once per deadline (the group key holds it, sent rows stay 30 days); a changed deadline replaces
--    the waiting row. Skipped when the stage was assigned less than 2 hours before the deadline, or the time has passed.
create or replace function public.notify_deadline_queue() returns trigger
  language plpgsql security definer set search_path = public
as $$
declare ok text; top int; since timestamptz; at timestamptz; gk text;
begin
  begin
    if new.deadline is null then return null; end if;
    if tg_op = 'UPDATE' and new.deadline is not distinct from old.deadline and new.stage is not distinct from old.stage then return null; end if;
    ok := regexp_replace(coalesce(new.order_name, new.order_key), '\D', '', 'g');
    if ok = '' then return null; end if;
    select max(public.stage_num(a.stage)), min(a.created_at) filter (where a.stage is not distinct from new.stage)
      into top, since
      from public.slide_assignments a
     where a.order_key in (ok, 'order #' || ok) and regexp_replace(coalesce(a.order_name, a.order_key), '\D', '', 'g') = ok;
    if top is not null and public.stage_num(new.stage) is distinct from top then return null; end if;   -- an earlier stage
    since := least(coalesce(since, new.created_at), coalesce(new.created_at, now()));
    at := new.deadline - interval '2 hours';
    if at < since or at <= now() then return null; end if;
    gk := concat_ws('|', 'deadline', ok, coalesce(new.stage, '-'), extract(epoch from new.deadline)::bigint::text);
    perform pg_advisory_xact_lock(hashtext(gk));
    if exists (select 1 from public.notification_queue q where q.group_key = gk) then return null; end if;   -- already queued or sent
    delete from public.notification_queue q
     where q.event = 'deadline_reminder' and q.order_key = ok and q.sent_at is null and q.claimed_at is null;   -- an older deadline or stage
    insert into public.notification_queue (event, recipient_id, order_key, payload, group_key, send_after)
    values ('deadline_reminder', null, ok, jsonb_build_object('stage', new.stage, 'deadline', new.deadline), gk, at);
  exception when others then
    raise warning 'notify_deadline_queue: %', sqlerrm;
  end;
  return null;
end $$;

drop trigger if exists notify_deadline on public.slide_assignments;
create trigger notify_deadline after insert or update of deadline, stage on public.slide_assignments
  for each row execute function public.notify_deadline_queue();

-- 6. What is left in an order's current stage, per deck and designer (for "designer is done" and the reminder).
--    assigned = slots assigned; unsent = assigned slots with no slide sent in this stage; changes = slots (or own
--    alternatives) whose latest version is in "changes"; waiting = latest versions in "ready" (to review).
create or replace function public.notify_order_state(p_order text)
  returns table (stage text, deck_no int, designer_id uuid, designer_name text, team text,
                 assigned int, unsent int, changes int, waiting int, deadline timestamptz)
  language sql stable security definer set search_path = public
as $$
  with r as (
    select a.* from public.slide_assignments a
     where a.order_key in (p_order, 'order #' || p_order) and regexp_replace(coalesce(a.order_name, a.order_key), '\D', '', 'g') = p_order),
  top as (select max(public.stage_num(r.stage)) as n from r),
  cur as (select r.* from r, top where top.n is null or public.stage_num(r.stage) = top.n),
  meta as (select min(cur.stage) as st, min(cur.created_at) as since, max(cur.deadline) as dl from cur),
  s as (
    select x.* from public.slide_shots x, meta
     where x.order_key = p_order
       and (meta.st is null or x.stage = meta.st or (x.stage is null and x.created_at >= meta.since))),
  pos as (
    select distinct on (x.deck_no, x.slide_number) x.deck_no, x.slide_number as n, x.status, x.designer_id
      from s x where x.alternative_of is null order by x.deck_no, x.slide_number, x.created_at desc),
  alts as (
    select distinct on (x.file_key, x.slide_id) x.deck_no, x.status, x.designer_id
      from s x where x.alternative_of is not null order by x.file_key, x.slide_id, x.created_at desc),
  slots as (select c.deck_no, unnest(c.slides) as n, c.assignee_id, c.assignee_name, c.assignee_team from cur c),
  per as (
    select sl.deck_no, sl.assignee_id as did, sl.assignee_name as nm, sl.assignee_team as tm, 1 as a,
           (p.n is null)::int as u, coalesce(p.status = 'changes', false)::int as c, coalesce(p.status = 'ready', false)::int as w
      from slots sl left join pos p on p.deck_no = sl.deck_no and p.n = sl.n
    union all
    select p.deck_no, p.designer_id, null, null, 0, 0, (p.status = 'changes')::int, (p.status = 'ready')::int
      from pos p where not exists (select 1 from slots sl where sl.deck_no = p.deck_no and sl.n = p.n)
    union all
    select x.deck_no, x.designer_id, null, null, 0, 0, (x.status = 'changes')::int, (x.status = 'ready')::int from alts x)
  select meta.st, per.deck_no, per.did, coalesce(max(per.nm), max(pr.name)), coalesce(max(per.tm), max(pr.team)),
         sum(per.a)::int, sum(per.u)::int, sum(per.c)::int, sum(per.w)::int, meta.dl
    from per cross join meta left join public.profiles pr on pr.user_id = per.did
   group by meta.st, meta.dl, per.deck_no, per.did
$$;

-- Who gets a reminder: DMs of these teams and their active Temporary DMs, on When a designer is done
create or replace function public.notify_reminder_recipients(p_teams text[]) returns table (user_id uuid, team text)
  language plpgsql stable security definer set search_path = public
as $$
#variable_conflict use_column
begin
  if to_regclass('public.temp_dms') is null then
    return query select d.user_id, p.team from public.design_managers d join public.profiles p on p.user_id = d.user_id
                  where p.team = any (p_teams) and public.notify_mode(d.user_id) = 'designer';
  else
    return query execute
      'select x.user_id, x.team from (
         select d.user_id, p.team from public.design_managers d join public.profiles p on p.user_id = d.user_id where p.team = any ($1)
         union
         select t.user_id, t.team from public.temp_dms t
          where t.team = any ($1) and t.revoked_at is null and now() >= t.starts_at and now() < t.ends_at) x
        where public.notify_mode(x.user_id) = ''designer'''
      using p_teams;
  end if;
end $$;

-- 7. Hold a designer's rows until they are done: they wait without a time and join the designer's next group
create or replace function public.notify_hold(p_ids bigint[]) returns void
  language sql security definer set search_path = public
  as $$ update public.notification_queue set claimed_at = null, send_after = 'infinity' where id = any (p_ids) $$;

-- notify_claim: as in sql/load-reduction.sql; the hourly clean-up also removes held rows older than 30 days
create or replace function public.notify_claim(p_groups int default 100) returns setof public.notification_queue
  language plpgsql security definer set search_path = public
as $$
begin
  if extract(minute from now()) = 0 then
    delete from public.notification_queue
     where sent_at < now() - interval '30 days'
        or (sent_at is null and send_after = 'infinity' and created_at < now() - interval '30 days');   -- housekeeping, hourly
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

revoke execute on function public.notify_review_key(uuid, text, text, jsonb, text) from public, anon, authenticated;
revoke execute on function public.notify_order_state(text)               from public, anon, authenticated;
revoke execute on function public.notify_reminder_recipients(text[])      from public, anon, authenticated;
revoke execute on function public.notify_hold(bigint[])                   from public, anon, authenticated;
revoke execute on function public.notify_claim(int)                       from public, anon, authenticated;
revoke execute on function public.notify_enqueue(text, uuid, uuid, text, jsonb, text) from public, anon, authenticated;
grant  execute on function public.notify_order_state(text)               to service_role;
grant  execute on function public.notify_reminder_recipients(text[])      to service_role;
grant  execute on function public.notify_hold(bigint[])                   to service_role;
grant  execute on function public.notify_claim(int)                       to service_role;

-- Checks
-- select * from public.notification_settings;                                      -- who picked what (no row = slide)
-- select id, event, recipient_id, group_key, send_after, sent_at, message from public.notification_queue
--  where sent_at is null order by id desc limit 50;                                 -- waiting (infinity = held)
-- select * from public.notify_order_state('351265');                               -- what is left in an order
-- Undo: drop trigger notify_settings_regroup on public.notification_settings; drop trigger notify_deadline on public.slide_assignments;
--       drop table public.notification_settings; run sql/order-decks.sql (section 4) and sql/load-reduction.sql (section 4) again.
