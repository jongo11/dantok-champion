-- Supabase > SQL Editor 에 붙여넣고 Run
create table if not exists public.scores (
  user_id uuid primary key references auth.users on delete cascade,
  nick text not null,
  best integer not null default 0,
  best_day date,
  day date,
  day_score integer not null default 0,
  day_time integer not null default 0,
  day_kills integer not null default 0,
  day_bosses integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.scores enable row level security;
drop policy if exists "모두 읽기" on public.scores;
create policy "모두 읽기" on public.scores for select using (true);
drop policy if exists "내 기록만 추가" on public.scores;
create policy "내 기록만 추가" on public.scores for insert with check (auth.uid() = user_id);
drop policy if exists "내 기록만 수정" on public.scores;
create policy "내 기록만 수정" on public.scores for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
do $$ begin alter publication supabase_realtime add table public.scores; exception when others then null; end $$;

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

-- 권한 (새 Supabase 프로젝트는 표를 만들어도 앱에서 읽고 쓸 권한이 자동으로 생기지 않아요)
grant usage on schema public to anon, authenticated;
grant select on public.scores to anon, authenticated;
grant insert, update on public.scores to authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
