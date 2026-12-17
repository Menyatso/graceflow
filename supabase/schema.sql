-- GRACEFLOW Milestone 1 schema
-- Run once in Supabase SQL Editor. Safe to re-run: policies and triggers are recreated.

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

-- Recreate policies so this schema can safely be run more than once.
drop policy if exists "profile owner access" on public.profiles;
create policy "profile owner access" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "brand kit owner access" on public.brand_kits;
create policy "brand kit owner access" on public.brand_kits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "project owner access" on public.projects;
create policy "project owner access" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "document owner access" on public.documents;
create policy "document owner access" on public.documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "usage owner read" on public.generation_usage;
create policy "usage owner read" on public.generation_usage
  for select using (auth.uid() = user_id);

drop policy if exists "usage owner insert" on public.generation_usage;
create policy "usage owner insert" on public.generation_usage
  for insert with check (auth.uid() = user_id);

-- Keep updated_at current for mutable records.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists brand_kits_set_updated_at on public.brand_kits;
create trigger brand_kits_set_updated_at
  before update on public.brand_kits
  for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Create a profile automatically whenever a new Supabase Auth user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Private user media bucket. Storage object paths must begin with the authenticated user's UUID.
insert into storage.buckets (id, name, public)
values ('user-media', 'user-media', false)
on conflict (id) do nothing;

drop policy if exists "users read own media" on storage.objects;
create policy "users read own media" on storage.objects for select
  using (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "users upload own media" on storage.objects;
create policy "users upload own media" on storage.objects for insert
  with check (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "users update own media" on storage.objects;
create policy "users update own media" on storage.objects for update
  using (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "users delete own media" on storage.objects;
create policy "users delete own media" on storage.objects for delete
  using (bucket_id = 'user-media' and (storage.foldername(name))[1] = auth.uid()::text);
