-- Muscat Commercial Services: backend schema for Supabase
-- Run once: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.

-- 1. Editable website content (one row per section) ---------------------------
create table if not exists public.site_content (
  key         text primary key,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Anyone can read content"   on public.site_content;
drop policy if exists "Staff can insert content"  on public.site_content;
drop policy if exists "Staff can update content"  on public.site_content;
drop policy if exists "Staff can delete content"  on public.site_content;

create policy "Anyone can read content"  on public.site_content for select using (true);
create policy "Staff can insert content" on public.site_content for insert to authenticated with check (true);
create policy "Staff can update content" on public.site_content for update to authenticated using (true) with check (true);
create policy "Staff can delete content" on public.site_content for delete to authenticated using (true);

-- 2. Quote requests (leads) ---------------------------------------------------
create table if not exists public.leads (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  phone       text not null check (char_length(phone) between 7 and 30),
  email       text check (email is null or char_length(email) <= 160),
  service     text not null check (char_length(service) between 1 and 120),
  details     text not null check (char_length(details) between 10 and 2000),
  link        text check (link is null or char_length(link) <= 500),
  source      text default 'website',
  status      text not null default 'new' check (status in ('new','contacted','won','lost')),
  notes       text
);

alter table public.leads enable row level security;

drop policy if exists "Public can submit a request" on public.leads;
drop policy if exists "Staff can read leads"        on public.leads;
drop policy if exists "Staff can update leads"      on public.leads;
drop policy if exists "Staff can delete leads"      on public.leads;

-- Visitors can only INSERT (never read) and can only set a new lead's basic fields.
create policy "Public can submit a request" on public.leads for insert to anon, authenticated
  with check (status = 'new' and notes is null);
create policy "Staff can read leads"   on public.leads for select to authenticated using (true);
create policy "Staff can update leads" on public.leads for update to authenticated using (true) with check (true);
create policy "Staff can delete leads" on public.leads for delete to authenticated using (true);

-- 3. Image storage (public bucket, staff-only upload) -------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Anyone can view media"   on storage.objects;
drop policy if exists "Staff can upload media"  on storage.objects;
drop policy if exists "Staff can update media"  on storage.objects;
drop policy if exists "Staff can delete media"  on storage.objects;

create policy "Anyone can view media"  on storage.objects for select using (bucket_id = 'media');
create policy "Staff can upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "Staff can update media" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "Staff can delete media" on storage.objects for delete to authenticated using (bucket_id = 'media');
