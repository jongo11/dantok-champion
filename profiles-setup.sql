-- ===== 프로필 (골드·아바타) : 12-21 추가 =====
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nick text,
  gold integer not null default 0,
  owned jsonb not null default '[]'::jsonb,
  avatar jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select using (true);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = user_id);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update using (auth.uid() = user_id);
