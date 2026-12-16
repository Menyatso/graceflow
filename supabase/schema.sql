-- GRACEFLOW Milestone 1 schema
-- Run in Supabase SQL Editor. All user-owned rows are protected by RLS.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_kits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ministry_name text not null default '',
  logo_path text,
  colors jsonb not null default '{"navy":"#0A1A3A","gold":"#D4AF37","white":"#FFFFFF","lightGrey":"#F2F2F2"}'::jsonb,
  master_prompt text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  project_type text not null default 'writing',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  content text not null,
  content_type text not null default 'caption',
  created_at timestamptz not null default now()
);

create table if not exists public.generation_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  generation_type text not null default 'caption',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.brand_kits enable row level security;
alter table public.projects enable row level security;
alter table public.documents enable row level security;
alter table public.generation_usage enable row level security;

create policy "profile owner access" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "brand kit owner access" on public.brand_kits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project owner access" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "document owner access" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "usage owner read" on public.generation_usage for select using (auth.uid() = user_id);

-- Private user media bucket. Storage object paths must begin with the authenticated user's UUID.
insert into storage.buckets (id, name, public) values ('user-media', 'user-media', false)
on conflict (id) do nothing;

create policy "users read own media" on storage.objects for select
using (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users upload own media" on storage.objects for insert
with check (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users update own media" on storage.objects for update
using (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users delete own media" on storage.objects for delete
using (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);
