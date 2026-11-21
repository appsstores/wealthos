-- WealthOS cloud sync — Supabase schema
--
-- How to run this:
--   1. Create a free project at https://supabase.com (see README section
--      "Cloud sync (sign up / login)").
--   2. In the Supabase dashboard, open the SQL Editor, paste this whole
--      file, and press Run.
--   3. That's it — the app creates one row per user automatically.
--
-- Design: one row per user in `user_data`. All seven collections
-- (accounts, transactions, bills, investments, loans, budgets, goals)
-- plus the display name live in the `data` JSONB column, so a sync is
-- a single upsert and the cloud copy is never half-written.
-- Row Level Security guarantees a user can only ever read or write
-- their own row — enforced in the database, not just in the app.

create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row Level Security: on, and only the signed-in owner may touch a row.
alter table public.user_data enable row level security;

drop policy if exists "Users can read their own data" on public.user_data;
create policy "Users can read their own data"
  on public.user_data for select
  using (auth.uid() = user_id);

drop policy if exists "Users can write their own data" on public.user_data;
create policy "Users can write their own data"
  on public.user_data for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own data" on public.user_data;
create policy "Users can update their own data"
  on public.user_data for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own data" on public.user_data;
create policy "Users can delete their own data"
  on public.user_data for delete
  using (auth.uid() = user_id);
