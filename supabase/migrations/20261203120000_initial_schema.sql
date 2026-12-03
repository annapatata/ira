-- Initial schema for the Heraklis Agiou Dimitriou volleyball app (PLAN.md section 4).
-- Every table has RLS enabled with default deny; access is granted only by the policies below.
-- Plan deviations agreed with the owner:
--   * players can READ practices and practice_items (write stays coach-only)
--   * no guardian_consent column (no players under 15)

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('coach', 'player');
create type public.position as enum ('setter', 'outside', 'opposite', 'middle', 'libero');
create type public.dominant_hand as enum ('right', 'left', 'both');
create type public.injury_status as enum ('active', 'recovered');
create type public.exercise_category as enum ('court', 'gym');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'player',
  username text not null unique check (username ~ '^[a-z0-9._-]{3,32}$'),
  full_name text not null check (char_length(full_name) between 1 and 100),
  is_active boolean not null default true,
  must_change_password boolean not null default true,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Security definer so policies can call it without recursing into profiles' own RLS.
create or replace function public.is_coach()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'coach' and p.is_active
  );
$$;

revoke execute on function public.is_coach() from public, anon;
grant execute on function public.is_coach() to authenticated;

-- ---------------------------------------------------------------------------
-- player_details
-- ---------------------------------------------------------------------------
create table public.player_details (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  position public.position,
  secondary_position public.position,
  jersey_number smallint check (jersey_number between 0 and 99),
  date_of_birth date check (date_of_birth > '1900-01-01'),
  height_cm smallint check (height_cm between 100 and 250),
  weight_kg numeric(5, 1) check (weight_kg between 30 and 250),
  dominant_hand public.dominant_hand,
  photo_path text,
  wishlist text[] not null default '{}',
  wishlist_notes text check (char_length(wishlist_notes) <= 1000),
  consent_at timestamptz,
  updated_at timestamptz not null default now()
);

create trigger player_details_updated_at
  before update on public.player_details
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- injuries
-- ---------------------------------------------------------------------------
create table public.injuries (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  body_area text not null check (char_length(body_area) between 1 and 100),
  description text check (char_length(description) <= 1000),
  since date,
  status public.injury_status not null default 'active',
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index injuries_player_id_idx on public.injuries (player_id);

create trigger injuries_updated_at
  before update on public.injuries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- exercises (library)
-- ---------------------------------------------------------------------------
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  category public.exercise_category not null,
  tags text[] not null default '{}',
  description text,
  default_sets smallint check (default_sets > 0),
  default_reps smallint check (default_reps > 0),
  default_duration_sec integer check (default_duration_sec > 0),
  default_load text,
  default_rest_sec integer check (default_rest_sec >= 0),
  video_url text,
  is_archived boolean not null default false,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index exercises_category_idx on public.exercises (category) where not is_archived;

-- ---------------------------------------------------------------------------
-- practices + practice_items
-- ---------------------------------------------------------------------------
create table public.practices (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  start_time time,
  duration_min smallint check (duration_min > 0),
  focus text,
  notes text,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index practices_date_idx on public.practices (date desc);

create table public.practice_items (
  id uuid primary key default gen_random_uuid(),
  practice_id uuid not null references public.practices (id) on delete cascade,
  exercise_id uuid references public.exercises (id) on delete set null,
  name_snapshot text not null,
  order_index integer not null default 0,
  duration_min smallint check (duration_min > 0),
  sets smallint check (sets > 0),
  reps smallint check (reps > 0),
  notes text
);

create index practice_items_practice_id_idx on public.practice_items (practice_id, order_index);
create index practice_items_exercise_id_idx on public.practice_items (exercise_id);

-- ---------------------------------------------------------------------------
-- gym_assignments (snapshot of a library exercise per player)
-- ---------------------------------------------------------------------------
create table public.gym_assignments (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  exercise_id uuid references public.exercises (id) on delete set null,
  name_snapshot text not null,
  description_snapshot text,
  video_url text,
  sets smallint check (sets > 0),
  reps smallint check (reps > 0),
  duration_sec integer check (duration_sec > 0),
  load text,
  rest_sec integer check (rest_sec >= 0),
  day_label text,
  order_index integer not null default 0,
  coach_notes text,
  is_active boolean not null default true,
  assigned_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gym_assignments_player_idx on public.gym_assignments (player_id, order_index);

create trigger gym_assignments_updated_at
  before update on public.gym_assignments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- announcements
-- ---------------------------------------------------------------------------
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 150),
  body text not null default '',
  is_pinned boolean not null default false,
  expires_at timestamptz,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- roster_public: the only teammate data a player may see (name, number, position, photo).
-- Runs with the owner's rights on purpose so it can expose these few columns of other
-- players without opening player_details itself. Restricted to signed-in users.
-- ---------------------------------------------------------------------------
create view public.roster_public
with (security_invoker = false)
as
select
  p.id as player_id,
  p.full_name,
  d.jersey_number,
  d.position,
  d.secondary_position,
  d.photo_path,
  p.is_active
from public.profiles p
left join public.player_details d on d.player_id = p.id
where p.role = 'player'
  and auth.uid() is not null;

-- ---------------------------------------------------------------------------
-- Privileges: nothing for anon; authenticated gets table access filtered by RLS.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke all on public.roster_public from anon, authenticated;
grant select on public.roster_public to authenticated;

-- profiles: rows are created/deleted only by Edge Functions (service role).
-- Users may flip only these flags; role, username and is_active change only server-side.
revoke insert, update, delete on public.profiles from authenticated;
grant update (must_change_password, onboarding_completed) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.player_details enable row level security;
alter table public.injuries enable row level security;
alter table public.exercises enable row level security;
alter table public.practices enable row level security;
alter table public.practice_items enable row level security;
alter table public.gym_assignments enable row level security;
alter table public.announcements enable row level security;

-- profiles
create policy "profiles: read own or coach reads all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_coach()));

create policy "profiles: update own flags or coach" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_coach()))
  with check (id = (select auth.uid()) or (select public.is_coach()));

-- player_details
create policy "player_details: own or coach" on public.player_details
  for all to authenticated
  using (player_id = (select auth.uid()) or (select public.is_coach()))
  with check (player_id = (select auth.uid()) or (select public.is_coach()));

-- injuries
create policy "injuries: own or coach" on public.injuries
  for all to authenticated
  using (player_id = (select auth.uid()) or (select public.is_coach()))
  with check (player_id = (select auth.uid()) or (select public.is_coach()));

-- exercises: coach only
create policy "exercises: coach only" on public.exercises
  for all to authenticated
  using ((select public.is_coach()))
  with check ((select public.is_coach()));

-- practices: everyone signed in reads, coach writes
create policy "practices: signed-in read" on public.practices
  for select to authenticated
  using (true);

create policy "practices: coach insert" on public.practices
  for insert to authenticated
  with check ((select public.is_coach()));

create policy "practices: coach update" on public.practices
  for update to authenticated
  using ((select public.is_coach()))
  with check ((select public.is_coach()));

create policy "practices: coach delete" on public.practices
  for delete to authenticated
  using ((select public.is_coach()));

-- practice_items: same as practices
create policy "practice_items: signed-in read" on public.practice_items
  for select to authenticated
  using (true);

create policy "practice_items: coach insert" on public.practice_items
  for insert to authenticated
  with check ((select public.is_coach()));

create policy "practice_items: coach update" on public.practice_items
  for update to authenticated
  using ((select public.is_coach()))
  with check ((select public.is_coach()));

create policy "practice_items: coach delete" on public.practice_items
  for delete to authenticated
  using ((select public.is_coach()));

-- gym_assignments: player reads own, coach does everything
create policy "gym_assignments: read own or coach" on public.gym_assignments
  for select to authenticated
  using (player_id = (select auth.uid()) or (select public.is_coach()));

create policy "gym_assignments: coach insert" on public.gym_assignments
  for insert to authenticated
  with check ((select public.is_coach()));

create policy "gym_assignments: coach update" on public.gym_assignments
  for update to authenticated
  using ((select public.is_coach()))
  with check ((select public.is_coach()));

create policy "gym_assignments: coach delete" on public.gym_assignments
  for delete to authenticated
  using ((select public.is_coach()));

-- announcements: everyone signed in reads, coach writes
create policy "announcements: signed-in read" on public.announcements
  for select to authenticated
  using (true);

create policy "announcements: coach insert" on public.announcements
  for insert to authenticated
  with check ((select public.is_coach()));

create policy "announcements: coach update" on public.announcements
  for update to authenticated
  using ((select public.is_coach()))
  with check ((select public.is_coach()));

create policy "announcements: coach delete" on public.announcements
  for delete to authenticated
  using ((select public.is_coach()));

-- ---------------------------------------------------------------------------
-- Storage: private bucket player-photos, path {player_id}/avatar.webp
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('player-photos', 'player-photos', false, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Any signed-in user may read (needed to create signed URLs for the court).
create policy "player-photos: signed-in read" on storage.objects
  for select to authenticated
  using (bucket_id = 'player-photos');

-- Players write only inside their own folder; the coach may write anywhere in the bucket.
create policy "player-photos: own folder insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'player-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_coach()))
  );

create policy "player-photos: own folder update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'player-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_coach()))
  )
  with check (
    bucket_id = 'player-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_coach()))
  );

create policy "player-photos: own folder delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'player-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_coach()))
  );
