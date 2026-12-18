-- Slideshot: multiple decks per order (Uda, 18 Dec 2026; Figma 1860:13252, 1862:15797, 1860:19685, 1864:16009, 1860:23453,
-- compile panel 1668:3501 row F). Run once on live, in the Supabase SQL editor, AFTER sql/revision-stages.sql,
-- sql/notifications.sql and sql/temp-dm-notify.sql. Safe to run again.
--
-- One order (same order number, same stage) can have several decks. Every deck is in the same stage; positions are per deck
-- (each deck starts at slide 1). An order with no order_decks rows is one default deck (deck_no 1) and works exactly as before:
-- every column added here defaults to 1, so every existing row is deck 1.
--
-- What it adds:
--   1. public.order_decks: one row per deck (deck_no 1..n, name), written by the dashboard's Assign order dialog.
--   2. deck_no (int, not null, default 1) on slide_assignments, slide_shots, slide_files, deliveries, compile_errors and
--      order_stages. The deck's slide count per stage lives in order_stages.base_count of that (stage, deck): order_stages'
--      key becomes (order_key, stage, deck_no) and deliveries' unique key (order_key, stage, deck_no).
--   3. Triggers that already work per stage now work per (stage, deck): a send into a deck whose stage is on Drive is refused;
--      the delivered time is copied to the matching deck's order_stages row.
--   5. order_stages.compiled_at: set when a deck's file is compiled for the stage, so other decks show "Compiled".
--   4. Slack: notification groups are per deck, and the payload carries deck_no and deck_count (messages say "Deck 2 of 3"
--      when the order has 2+ decks; never the deck name, which may hold a customer's name).
-- Until this has run, both apps work as before (they read and write deck columns only for orders with 2+ decks).

-- 1. Decks of an order
create table if not exists public.order_decks (
  order_key  text not null check (order_key ~ '^\d+$'),      -- order digits, as in order_stages and deliveries
  deck_no    int  not null check (deck_no between 1 and 50),
  name       text not null default '' check (char_length(name) <= 120),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  unique (order_key, deck_no)
);
create index if not exists order_decks_order_idx on public.order_decks (order_key);

alter table public.order_decks enable row level security;

drop policy if exists "order_decks read" on public.order_decks;
create policy "order_decks read" on public.order_decks
  for select to authenticated using (public.is_member());

drop policy if exists "order_decks write" on public.order_decks;
create policy "order_decks write" on public.order_decks
  for all to authenticated using (public.is_dm()) with check (public.is_dm());

drop policy if exists "members only" on public.order_decks;
create policy "members only" on public.order_decks as restrictive for all to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));

grant select, insert, update, delete on public.order_decks to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.order_decks;
exception when duplicate_object then null; end $$;

-- 2. deck_no everywhere (existing rows = deck 1)
alter table public.slide_assignments add column if not exists deck_no int not null default 1;
alter table public.slide_shots       add column if not exists deck_no int not null default 1;
alter table public.slide_files       add column if not exists deck_no int not null default 1;
alter table public.deliveries        add column if not exists deck_no int not null default 1;
alter table public.compile_errors    add column if not exists deck_no int not null default 1;
alter table public.order_stages      add column if not exists deck_no int not null default 1;
-- When the deck's file was last compiled for this stage (set by the add-in's compile, DMs; read by both apps: "Compiled")
alter table public.order_stages      add column if not exists compiled_at timestamptz;

-- order_stages: one row per order, stage and deck
do $$
declare cols text;
begin
  select string_agg(a.attname, ',' order by a.attname) into cols
    from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
   where c.conrelid = 'public.order_stages'::regclass and c.contype = 'p';
  if cols is distinct from 'deck_no,order_key,stage' then
    execute (select 'alter table public.order_stages drop constraint ' || quote_ident(conname)
               from pg_constraint where conrelid = 'public.order_stages'::regclass and contype = 'p');
    alter table public.order_stages add primary key (order_key, stage, deck_no);
  end if;
end $$;

-- deliveries: one row per order, stage and deck (the Edge Function drive-upload upserts on these three)
do $$
declare cname text;
begin
  select c.conname into cname from pg_constraint c
   where c.conrelid = 'public.deliveries'::regclass and c.contype = 'u'
     and (select array_agg(a.attname::text order by a.attname) from pg_attribute a
           where a.attrelid = c.conrelid and a.attnum = any (c.conkey)) = array['order_key', 'stage'];
  if cname is not null then execute 'alter table public.deliveries drop constraint ' || quote_ident(cname); end if;
  if not exists (select 1 from pg_constraint c where c.conrelid = 'public.deliveries'::regclass and c.contype = 'u'
                   and (select array_agg(a.attname::text order by a.attname) from pg_attribute a
                         where a.attrelid = c.conrelid and a.attnum = any (c.conkey)) = array['deck_no', 'order_key', 'stage']) then
    alter table public.deliveries add constraint deliveries_order_stage_deck unique (order_key, stage, deck_no);
  end if;
end $$;

-- 3a. Done = on Drive, per deck
create or replace function public.order_stage_delivered() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.order_stages set delivered_at = new.uploaded_at
   where order_key = new.order_key and stage = new.stage and deck_no = coalesce(new.deck_no, 1);
  return new;
end $$;

update public.order_stages s set delivered_at = d.uploaded_at
  from public.deliveries d
 where d.order_key = s.order_key and d.stage = s.stage and d.deck_no = s.deck_no and s.delivered_at is distinct from d.uploaded_at;

-- 3b. The stage of a send; a deck whose stage is on Drive takes no new slides or versions (explicit orders only)
create or replace function public.slide_shot_stage() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  k  text := regexp_replace(coalesce(new.project, ''), '\D', '', 'g');
  st text;
begin
  select a.stage into st
    from public.slide_assignments a
   where regexp_replace(a.order_key, '\D', '', 'g') = k and a.stage is not null
   order by public.stage_num(a.stage) desc nulls last
   limit 1;
  new.stage := st;
  if st is not null
     and exists (select 1 from public.order_stages s where s.order_key = k and s.stage = st and s.deck_no = coalesce(new.deck_no, 1))
     and exists (select 1 from public.deliveries d where d.order_key = k and d.stage = st and d.deck_no = coalesce(new.deck_no, 1)) then
    raise exception 'SLIDESHOT_STAGE_DONE: % of order #% is already on Google Drive.', st, k using errcode = 'P0001';
  end if;
  return new;
end $$;

-- 4. Slack, per deck. Same as sql/notifications.sql, plus: the deck of the row (payload deck_no, or the slide's deck for
-- slide events) joins the group key, and deck_no + deck_count go into the payload when the order has 2+ decks.
create or replace function public.notify_enqueue(p_event text, p_recipient uuid, p_actor uuid, p_order_key text,
                                                 p_payload jsonb, p_group_extra text default null) returns void
  language plpgsql security definer set search_path = public
as $$
declare gk text; sa timestamptz; nm text; dk int; dn int; pl jsonb := coalesce(p_payload, '{}');
begin
  if p_recipient is null or coalesce(p_order_key, '') = '' then return; end if;
  if p_actor is not null and p_actor = p_recipient and p_event <> 'assignment_changed' then return; end if;
  begin
    select count(*) into dn from public.order_decks d where d.order_key = p_order_key;
    if dn >= 2 then
      dk := nullif(pl->>'deck_no', '')::int;
      if dk is null and pl ? 'shot_id' then select s.deck_no into dk from public.slide_shots s where s.id::text = pl->>'shot_id'; end if;
      dk := coalesce(dk, 1);
      pl := pl || jsonb_build_object('deck_no', dk, 'deck_count', dn);
    end if;
  exception when others then dk := null; end;
  gk := concat_ws('|', p_recipient::text, p_order_key, p_event, p_group_extra, case when dk is not null then 'd' || dk end);
  perform pg_advisory_xact_lock(hashtext(gk));
  select q.send_after into sa from public.notification_queue q
   where q.group_key = gk and q.sent_at is null and q.claimed_at is null order by q.id limit 1;
  select p.name into nm from public.profiles p where p.user_id = p_actor;
  insert into public.notification_queue (event, recipient_id, actor_id, actor_name, order_key, payload, group_key, send_after)
  values (p_event, p_recipient, p_actor, nm, p_order_key, pl, gk, coalesce(sa, now() + public.notify_window(p_event)));
end $$;

create or replace function public.notify_slide_assignments() returns trigger
  language plpgsql security definer set search_path = public
as $$
declare ok text;
begin
  begin
    if tg_op = 'DELETE' then ok := regexp_replace(coalesce(old.order_name, old.order_key), '\D', '', 'g');
    else ok := regexp_replace(coalesce(new.order_name, new.order_key), '\D', '', 'g'); end if;
    if tg_op = 'INSERT' then
      perform public.notify_enqueue('assignment_changed', new.assignee_id, auth.uid(), ok,
        jsonb_build_object('before', null, 'after', to_jsonb(new.slides), 'deck_no', new.deck_no));
    elsif tg_op = 'DELETE' then
      perform public.notify_enqueue('assignment_changed', old.assignee_id, auth.uid(), ok,
        jsonb_build_object('before', to_jsonb(old.slides), 'after', null, 'deck_no', old.deck_no));
    elsif new.assignee_id is distinct from old.assignee_id or new.deck_no is distinct from old.deck_no then
      perform public.notify_enqueue('assignment_changed', old.assignee_id, auth.uid(), ok,
        jsonb_build_object('before', to_jsonb(old.slides), 'after', null, 'deck_no', old.deck_no));
      perform public.notify_enqueue('assignment_changed', new.assignee_id, auth.uid(), ok,
        jsonb_build_object('before', null, 'after', to_jsonb(new.slides), 'deck_no', new.deck_no));
    elsif new.slides is distinct from old.slides then
      perform public.notify_enqueue('assignment_changed', new.assignee_id, auth.uid(), ok,
        jsonb_build_object('before', to_jsonb(old.slides), 'after', to_jsonb(new.slides), 'deck_no', new.deck_no));
    end if;
  exception when others then
    raise warning 'notify_slide_assignments: %', sqlerrm;
  end;
  return null;
end $$;

-- Checks
-- select * from public.order_decks order by created_at desc limit 20;
-- select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid in ('public.order_stages'::regclass, 'public.deliveries'::regclass);
-- Undo (only before any order has 2+ decks):
--   drop table public.order_decks;
--   then run sql/revision-stages.sql and sql/notifications.sql + sql/temp-dm-notify.sql again for the old functions;
--   the deck_no columns can stay (every row is 1).
