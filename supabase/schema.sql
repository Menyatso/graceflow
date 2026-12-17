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


-- Daily quota counter. Users may read their own counter but cannot write it.
create table if not exists public.daily_generation_counts (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  generation_type text not null default 'caption',
  count int not null default 0 check (count >= 0 and count <= 10),
  primary key (user_id, day, generation_type)
);

-- Ensure an existing installation receives the tightened count constraint too.
alter table public.daily_generation_counts
  drop constraint if exists daily_generation_counts_count_check;
alter table public.daily_generation_counts
  add constraint daily_generation_counts_count_check
  check (count >= 0 and count <= 10);

alter table public.daily_generation_counts enable row level security;

-- Remove the previous permissive policy and recreate the read-only owner policy.
drop policy if exists "daily count owner access" on public.daily_generation_counts;
drop policy if exists "daily count owner select only" on public.daily_generation_counts;
create policy "daily count owner select only" on public.daily_generation_counts
  for select using (auth.uid() = user_id);

revoke insert, update, delete on public.daily_generation_counts from authenticated;
revoke insert, update, delete on public.daily_generation_counts from anon;

create or replace function public.try_consume_generation(
  p_user_id uuid,
  p_type text,
  p_limit int
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  if auth.uid() is null or auth.uid() <> p_user_id then
    raise exception 'Unauthorized quota check';
  end if;

  if p_limit is null or p_limit < 1 or p_limit > 10 then
    raise exception 'Invalid limit';
  end if;

  if p_type is null or p_type <> 'caption' then
    raise exception 'Invalid generation type';
  end if;

  insert into public.daily_generation_counts (user_id, day, generation_type, count)
  values (p_user_id, current_date, p_type, 0)
  on conflict (user_id, day, generation_type) do nothing;

  select count into v_count
  from public.daily_generation_counts
  where user_id = p_user_id
    and day = current_date
    and generation_type = p_type
  for update;

  if v_count >= p_limit then
    return false;
  end if;

  update public.daily_generation_counts
  set count = count + 1
  where user_id = p_user_id
    and day = current_date
    and generation_type = p_type;

  insert into public.generation_usage (user_id, generation_type)
  values (p_user_id, p_type);

  return true;
end;
$$;

revoke all on function public.try_consume_generation(uuid, text, int) from public;
grant execute on function public.try_consume_generation(uuid, text, int) to authenticated;
