-- ==============================================================================
-- KASBORA Platform — Supabase Database Schema
-- Year: 2026
-- Version: MVP v1.0.0
-- ==============================================================================

-- 1. Create Profiles Table (Stores detailed registered user info)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  name text not null,
  surname text not null,
  role text not null check (role in ('STUDENT', 'EMPLOYER', 'UNIVERSITY', 'MENTOR', 'ADMIN', 'SUPPORT')),
  university text default 'TATU',
  faculty text default 'Kompyuter injiniringi',
  specialization text default 'Frontend Developer',
  grad_year int default 2026,
  company_name text,
  city text default 'Toshkent',
  avatar_url text,
  bio text,
  work_readiness_score int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- 3. RLS Policies
-- Anyone can view student profiles (for public Skill Passport verification)
create policy "Public profiles are viewable by everyone"
  on public.profiles
  for select
  using (true);

-- Authenticated users can insert their own profile upon registration
create policy "Users can insert their own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update their own profile"
  on public.profiles
  for update
  using (auth.uid() = id);

-- 4. Automatic Profile Creation Trigger on Supabase Auth SignUp
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    name,
    surname,
    role,
    university,
    faculty,
    specialization,
    grad_year,
    company_name
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', 'Foydalanuvchi'),
    coalesce(new.raw_user_meta_data->>'surname', ''),
    coalesce(new.raw_user_meta_data->>'role', 'STUDENT'),
    coalesce(new.raw_user_meta_data->>'university', 'TATU'),
    coalesce(new.raw_user_meta_data->>'faculty', 'Kompyuter injiniringi'),
    coalesce(new.raw_user_meta_data->>'specialization', 'Frontend Developer'),
    coalesce((new.raw_user_meta_data->>'grad_year')::int, 2026),
    new.raw_user_meta_data->>'company_name'
  )
  on conflict (id) do update set
    name = excluded.name,
    surname = excluded.surname,
    role = excluded.role,
    updated_at = timezone('utc'::text, now());

  return new;
end;
$$;

-- Drop trigger if already exists and recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Indexes for fast lookup
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_grad_year on public.profiles(grad_year);
create index if not exists idx_profiles_created_at on public.profiles(created_at desc);
