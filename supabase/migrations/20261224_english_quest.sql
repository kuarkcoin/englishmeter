-- English Quest: The Language Adventure (Phase 1 MVP)
-- Cloud save storage for authenticated EnglishMeter players.
-- Follows Supabase Postgres best practices: strict types, constraints, indexed RLS, and safe search_path trigger.

create table if not exists public.english_quest_saves (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  schema_version integer not null default 1 check (schema_version >= 1),
  character_class text not null check (character_class in ('warrior', 'mage', 'archer', 'knight')),
  rpg_level integer not null default 1 check (rpg_level between 1 and 100),
  cefr_level text not null default 'A1' check (cefr_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  gold integer not null default 0 check (gold >= 0),
  world_id text not null default 'green-forest',
  world_completed boolean not null default false,
  save_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists english_quest_saves_updated_at_idx
  on public.english_quest_saves (updated_at desc);

create or replace function public.set_english_quest_saves_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_english_quest_saves_updated_at on public.english_quest_saves;
create trigger trg_english_quest_saves_updated_at
  before update on public.english_quest_saves
  for each row
  execute function public.set_english_quest_saves_updated_at();

alter table public.english_quest_saves enable row level security;

drop policy if exists english_quest_saves_select_own on public.english_quest_saves;
create policy english_quest_saves_select_own
  on public.english_quest_saves
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists english_quest_saves_insert_own on public.english_quest_saves;
create policy english_quest_saves_insert_own
  on public.english_quest_saves
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists english_quest_saves_update_own on public.english_quest_saves;
create policy english_quest_saves_update_own
  on public.english_quest_saves
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists english_quest_saves_delete_own on public.english_quest_saves;
create policy english_quest_saves_delete_own
  on public.english_quest_saves
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
