-- ─────────────────────────────────────────────────────────────
-- Design DNA Extractor — Supabase Migration
-- Run this in: Supabase Dashboard > SQL Editor > New Query
-- ─────────────────────────────────────────────────────────────

-- 1. ANALYSES TABLE
create table if not exists public.analyses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  title         text not null,
  screenshot_urls text[] not null default '{}',
  result        jsonb,
  status        text not null default 'pending'
                check (status in ('pending', 'processing', 'complete', 'error')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger analyses_updated_at
  before update on public.analyses
  for each row execute function update_updated_at();

-- 2. ROW LEVEL SECURITY
alter table public.analyses enable row level security;

-- Users can only see their own analyses
create policy "Users can view own analyses"
  on public.analyses for select
  using (auth.uid() = user_id);

create policy "Users can insert own analyses"
  on public.analyses for insert
  with check (auth.uid() = user_id);

create policy "Users can update own analyses"
  on public.analyses for update
  using (auth.uid() = user_id);

create policy "Users can delete own analyses"
  on public.analyses for delete
  using (auth.uid() = user_id);

-- 3. STORAGE BUCKET
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', true)
on conflict (id) do nothing;

-- Storage RLS: users can only manage their own folder
create policy "Users can upload screenshots"
  on storage.objects for insert
  with check (
    bucket_id = 'screenshots' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Public screenshots are viewable"
  on storage.objects for select
  using (bucket_id = 'screenshots');

create policy "Users can delete own screenshots"
  on storage.objects for delete
  using (
    bucket_id = 'screenshots' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- 4. INDEX for performance
create index if not exists analyses_user_id_idx on public.analyses(user_id);
create index if not exists analyses_created_at_idx on public.analyses(created_at desc);
