-- Slideshot: link to the order in the Inner Platform (pilot request, 4 Dec 2026)
-- One link per order (not per designer or per stage), set by a DM in Assign order and shown on the
-- order number in the Distribution table. Run once on live, in the Supabase SQL editor.
-- Until this has run, the dashboard saves distributions without the link and says the database needs an update.

create table if not exists public.order_links (
  order_key  text primary key check (order_key ~ '^\d+$'),                    -- order digits, as in deliveries
  link       text not null check (link ~* '^https://([a-z0-9-]+\.)*24slides\.com([/?#]|$)'),
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

alter table public.order_links enable row level security;

drop policy if exists "order_links read" on public.order_links;
create policy "order_links read" on public.order_links
  for select to authenticated using (public.is_member());

drop policy if exists "order_links write" on public.order_links;
create policy "order_links write" on public.order_links
  for all to authenticated using (public.is_dm()) with check (public.is_dm());

-- Members only (same restrictive rule as sql/members-only.sql)
drop policy if exists "members only" on public.order_links;
create policy "members only" on public.order_links
  as restrictive for all to authenticated using (public.is_member()) with check (public.is_member());

grant select, insert, update, delete on public.order_links to authenticated;
