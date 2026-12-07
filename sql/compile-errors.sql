-- Slideshot: error log for compile and Drive upload (panel v2.95, Uda 7 Dec 2026; pilot #354830, Danny on Windows)
-- Every error the add-in meets while compiling or uploading to Drive is saved here, so we can see what PowerPoint said
-- on a device we can't test on. The add-in never waits for this insert and never fails when it can't log.
-- Run once on live, in the Supabase SQL editor. Until it has run, the add-in only writes a console warning.

create table if not exists public.compile_errors (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  user_id        uuid not null default auth.uid(),
  kind           text not null check (kind in ('compile', 'drive')),
  order_key      text,                  -- order digits
  stage          text,                  -- Sample Draft / First Draft / Revision N
  slide          text,                  -- position ("4") or alternative label ("1a"); empty when not about one slide
  step           text,                  -- insert, insert_with_comments, delete, cleanup, download, trim, drive_upload, drive_pdf…
  result         text,                  -- stopped (the user saw the error) or continued (fallback, e.g. inserted without comments)
  attempt        int,                   -- 1 or 2 for the insert with comments
  mode           text,                  -- keep / only (compile)
  had_comments   boolean,               -- the old slide had customer comments
  comment_kind   text,                  -- modern / legacy / both
  error_name     text,
  error_code     text,                  -- e.g. GeneralException
  error_message  text,
  error_detail   text,                  -- Office debugInfo as JSON (errorLocation, statement)
  app_version    text,
  office_platform text,                 -- PC / Mac / OfficeOnline
  office_version text
);

create index if not exists compile_errors_created on public.compile_errors (created_at desc);

alter table public.compile_errors enable row level security;

-- Everyone signed in writes only their own rows
drop policy if exists "compile_errors insert own" on public.compile_errors;
create policy "compile_errors insert own" on public.compile_errors
  for insert to authenticated with check (user_id = auth.uid());

-- DMs (Uda included) read
drop policy if exists "compile_errors read" on public.compile_errors;
create policy "compile_errors read" on public.compile_errors
  for select to authenticated using (public.is_dm());

-- Members only (same restrictive rule as sql/members-only.sql)
drop policy if exists "members only" on public.compile_errors;
create policy "members only" on public.compile_errors
  as restrictive for all to authenticated using (public.is_member()) with check (public.is_member());

grant select, insert on public.compile_errors to authenticated;

-- Read the log (newest first):
-- select e.created_at, p.name, e.kind, e.order_key, e.stage, e.slide, e.step, e.result, e.error_code, e.error_message,
--        e.had_comments, e.comment_kind, e.app_version, e.office_platform, e.office_version, e.error_detail
-- from public.compile_errors e left join public.profiles p on p.user_id = e.user_id
-- order by e.created_at desc limit 50;
