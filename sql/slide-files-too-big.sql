-- Slideshot: slide files that are too big to store (panel v3.01, Uda 9 Dec 2026; pilot #354635, Bagus: slide 28 with a
-- video was 56 MB, over the 50 MB bucket limit of the Supabase Free plan).
-- The panel now records such a slide in slide_files with status 'too_big' and its size, without a file (storage_path null),
-- and uploads the slide file to the order's Drive folder "Slides for compile" (drive-upload, action bigslide_*): drive_link.
-- Compile skips it (the old slide stays) and names it with the Drive link, so the DM pastes it in by hand; the dashboard
-- shows "Too big to compile". Run once on live, in the Supabase SQL editor. Safe to run again.
-- Until this has run, the panel only shows "File too big to send" on the designer's computer (as before v3.01).

alter table public.slide_files add column if not exists status text not null default 'saved';
alter table public.slide_files drop constraint if exists slide_files_status_check;
alter table public.slide_files add constraint slide_files_status_check check (status in ('saved', 'too_big'));
alter table public.slide_files alter column storage_path drop not null;
alter table public.slide_files add column if not exists drive_file_id text;   -- the too-big slide file on Google Drive
alter table public.slide_files add column if not exists drive_link text;
alter table public.slide_files drop constraint if exists slide_files_path_check;
alter table public.slide_files add constraint slide_files_path_check check (status = 'too_big' or storage_path is not null);

-- No policy change: the designer already reads and upserts their own rows; DMs read every row.
