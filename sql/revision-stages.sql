-- Slideshot: Revision rounds, explicit stages (Uda, 7-8 Dec 2026; Figma 1719:8845).
-- Each stage of an order (Sample Draft, First Draft, Revision 1, 2, ...) is its own explicit stage. A stage is done once
-- its final file is on Google Drive (deliveries); a done stage is read-only. Run once on live, in the Supabase SQL editor,
-- after sql/deliveries.sql, sql/assignment-details.sql and sql/temp-dms.sql. Safe to run again.
--
-- What it adds:
--   1. public.stage_num(text): Sample Draft 0, First Draft 1, Revision n = n + 1 (same as the apps' stageNum).
--   2. Table public.order_stages: one row per order and stage, written by the dashboard when a DM assigns or adds a stage.
--      An order with rows here is an "explicit" order; orders without rows keep the time-based v2.86 rule until they finish.
--   3. slide_shots.stage: the stage a slide was sent in, filled by a trigger from the order's current stage (also for
--      add-ins that haven't been updated yet). On an explicit order, a send into a stage that is already on Drive is refused.
--   4. slide_assignments.kind: 'work' (slides to work on) or 'new' (new slides added after the deck's last slide).
--   5. A trigger on deliveries that marks the stage done in order_stages (designers can't read deliveries).
-- Until this has run, both apps work as before: shots without a stage use the v2.86 rule.

-- 1. Stage order
create or replace function public.stage_num(s text) returns int
language sql immutable as $$
  select case
    when s = 'Sample Draft' then 0
    when s = 'First Draft' then 1
    when s ~ '^Revision [0-9]+$' then substring(s from '[0-9]+')::int + 1
    else null end
$$;

-- 2. Stages of an order
create table if not exists public.order_stages (
  order_key     text not null check (order_key ~ '^\d+$'),     -- order digits, as in deliveries
  stage         text not null check (public.stage_num(stage) is not null),
  base_count    int,           -- slides in the deck when the stage starts (new slides start at base_count + 1); null for the first stage
  final_count   int,           -- slides in the file uploaded to Drive for this stage (written by the add-in after the upload)
  alt_positions jsonb,         -- where this stage's alternatives sit in that file, e.g. {"1a": 11, "4a": 12}
  delivered_at  timestamptz,   -- set by the trigger on deliveries: the stage is done
  created_by    uuid default auth.uid(),
  created_at    timestamptz not null default now(),
  primary key (order_key, stage)
);

alter table public.order_stages enable row level security;

drop policy if exists "order_stages read" on public.order_stages;
create policy "order_stages read" on public.order_stages
  for select to authenticated using (public.is_member());

-- DMs (and active temporary DMs, via is_dm) add, adjust and remove stages; the add-in (a DM) records final_count after the upload
drop policy if exists "order_stages write" on public.order_stages;
create policy "order_stages write" on public.order_stages
  for all to authenticated using (public.is_dm()) with check (public.is_dm());

drop policy if exists "members only" on public.order_stages;
create policy "members only" on public.order_stages as restrictive for all to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));

grant select, insert, update, delete on public.order_stages to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.order_stages;
exception when duplicate_object then null; end $$;

-- 5. Done = on Drive. deliveries is written only by the Edge Function drive-upload; this copies the time to order_stages.
create or replace function public.order_stage_delivered() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.order_stages set delivered_at = new.uploaded_at
   where order_key = new.order_key and stage = new.stage;
  return new;
end $$;

drop trigger if exists order_stage_delivered on public.deliveries;
create trigger order_stage_delivered after insert or update of uploaded_at on public.deliveries
  for each row execute function public.order_stage_delivered();

-- Rows that already exist (re-runs): copy delivered times
update public.order_stages s set delivered_at = d.uploaded_at
  from public.deliveries d where d.order_key = s.order_key and d.stage = s.stage and s.delivered_at is distinct from d.uploaded_at;

-- 4. New slides
alter table public.slide_assignments add column if not exists kind text not null default 'work';
do $$ begin
  alter table public.slide_assignments add constraint slide_assignments_kind check (kind in ('work', 'new'));
exception when duplicate_object then null; end $$;

-- 3. The stage of a send
alter table public.slide_shots add column if not exists stage text;

create or replace function public.slide_shot_stage() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  k  text := regexp_replace(coalesce(new.project, ''), '\D', '', 'g');
  st text;
begin
  -- The order's current stage = the latest stage in its distribution (rows saved without a stage don't count)
  select a.stage into st
    from public.slide_assignments a
   where regexp_replace(a.order_key, '\D', '', 'g') = k and a.stage is not null
   order by public.stage_num(a.stage) desc nulls last
   limit 1;
  new.stage := st;
  -- Explicit orders only: a stage that is on Drive takes no new slides or versions
  if st is not null
     and exists (select 1 from public.order_stages s where s.order_key = k and s.stage = st)
     and exists (select 1 from public.deliveries d where d.order_key = k and d.stage = st) then
    raise exception 'SLIDESHOT_STAGE_DONE: % of order #% is already on Google Drive.', st, k using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists slide_shot_stage on public.slide_shots;
create trigger slide_shot_stage before insert on public.slide_shots
  for each row execute function public.slide_shot_stage();

-- Checks
-- select public.stage_num('Sample Draft'), public.stage_num('First Draft'), public.stage_num('Revision 3');   -- 0, 1, 4
-- select * from public.order_stages order by created_at desc limit 20;
-- select project, slide_number, stage, created_at from public.slide_shots order by created_at desc limit 20;
-- Undo:
--   drop trigger slide_shot_stage on public.slide_shots; drop function public.slide_shot_stage();
--   drop trigger order_stage_delivered on public.deliveries; drop function public.order_stage_delivered();
--   alter table public.slide_shots drop column stage; alter table public.slide_assignments drop column kind;
--   drop table public.order_stages; drop function public.stage_num(text);
