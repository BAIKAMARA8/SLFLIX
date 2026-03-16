-- ═══════════════════════════════════════════════════════════
--  SLFlix 2.0 — Supabase Database Setup
--  Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════

-- 1. MOVIES TABLE
create table if not exists movies (
  id            bigserial primary key,
  created_at    timestamptz default now(),
  title         text not null,
  year          text,
  rating        text,
  genre         text,
  overview      text,
  poster_url    text,
  backdrop_url  text,
  video_url     text,
  subtitle_url  text,
  quality_urls  text  -- JSON string: {"360":"url","720":"url","1080":"url"}
);

-- 2. SERIES TABLE
create table if not exists series (
  id            bigserial primary key,
  created_at    timestamptz default now(),
  title         text not null,
  year          text,
  rating        text,
  genre         text,
  overview      text,
  poster_url    text,
  backdrop_url  text
);

-- 3. EPISODES TABLE
create table if not exists episodes (
  id             bigserial primary key,
  created_at     timestamptz default now(),
  series_id      bigint references series(id) on delete cascade,
  season_number  int default 1,
  episode_number int default 1,
  title          text,
  video_url      text,
  subtitle_url   text
);

-- 4. COMMENTS TABLE
create table if not exists comments (
  id          bigserial primary key,
  created_at  timestamptz default now(),
  media_key   text not null,   -- e.g. "movie_123" or "series_45"
  author      text default 'Anonymous',
  body        text not null
);

-- 5. Enable Row Level Security (RLS) and allow public reads/writes
alter table movies   enable row level security;
alter table series   enable row level security;
alter table episodes enable row level security;
alter table comments enable row level security;

-- Allow anyone to read everything
create policy "Public read movies"   on movies   for select using (true);
create policy "Public read series"   on series   for select using (true);
create policy "Public read episodes" on episodes for select using (true);
create policy "Public read comments" on comments for select using (true);

-- Allow anyone to insert comments (viewers post comments)
create policy "Public insert comments" on comments for insert with check (true);

-- Allow service role (your admin via anon key with proper setup) to insert/update/delete
-- For simplicity with anon key, allow all for now:
create policy "Admin insert movies"   on movies   for insert with check (true);
create policy "Admin update movies"   on movies   for update using (true);
create policy "Admin delete movies"   on movies   for delete using (true);
create policy "Admin insert series"   on series   for insert with check (true);
create policy "Admin update series"   on series   for update using (true);
create policy "Admin delete series"   on series   for delete using (true);
create policy "Admin insert episodes" on episodes for insert with check (true);
create policy "Admin delete episodes" on episodes for delete using (true);
create policy "Admin delete comments" on comments for delete using (true);
