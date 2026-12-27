-- BRAND_NAME MVP schema
-- Apply in the Supabase SQL editor or with the Supabase CLI.

create extension if not exists pgcrypto;

create schema if not exists private;
revoke all on schema private from public;

-- Profiles (1:1 with auth.users)
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.users (id) on delete cascade,
  slug text not null unique,
  title text not null,
  status text not null default 'waiting'
    check (status in ('waiting', 'live', 'ended')),
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  constraint rooms_slug_format check (slug ~ '^[a-z0-9-]{8,64}$')
);

create table public.room_participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid references public.users (id) on delete set null,
  identity text not null,
  display_name text not null,
  speak_lang text not null,
  hear_lang text not null,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  unique (room_id, identity)
);

create table public.transcript_segments (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  speaker_identity text not null,
  speaker_name text not null,
  source_lang text,
  original_text text not null,
  translations_json jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  is_final boolean not null default true
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan_id text not null default 'free',
  status text not null default 'inactive',
  current_period_end timestamptz,
  promo_code text,
  updated_at timestamptz not null default now()
);

create table public.usage_minutes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  room_id uuid references public.rooms (id) on delete set null,
  minutes numeric(10, 2) not null default 0,
  period_start date not null,
  created_at timestamptz not null default now()
);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now(),
  constraint waitlist_email_format check (email ~* '^[^@]+@[^@]+\.[^@]+$')
);

create index rooms_host_id_idx on public.rooms (host_id);
create index rooms_status_idx on public.rooms (status);
create index room_participants_room_id_idx on public.room_participants (room_id);
create index transcript_segments_room_id_started_at_idx
  on public.transcript_segments (room_id, started_at);
create index usage_minutes_user_id_period_idx
  on public.usage_minutes (user_id, period_start);

-- New auth users get a profile + free subscription row
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  );
  insert into public.subscriptions (user_id, plan_id, status)
  values (new.id, 'free', 'active');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure private.handle_new_user();

-- Grants (tables are not automatically exposed on newer projects)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.users to authenticated;
grant select, insert, update on public.rooms to authenticated;
grant select, insert, update on public.room_participants to authenticated;
grant select on public.transcript_segments to authenticated;
grant select on public.subscriptions to authenticated;
grant select on public.usage_minutes to authenticated;
grant insert on public.waitlist to anon, authenticated;

alter table public.users enable row level security;
alter table public.rooms enable row level security;
alter table public.room_participants enable row level security;
alter table public.transcript_segments enable row level security;
alter table public.subscriptions enable row level security;
alter table public.usage_minutes enable row level security;
alter table public.waitlist enable row level security;

create policy users_select_own on public.users
  for select to authenticated
  using ((select auth.uid()) = id);

create policy users_update_own on public.users
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy rooms_select_own on public.rooms
  for select to authenticated
  using ((select auth.uid()) = host_id);

create policy rooms_insert_own on public.rooms
  for insert to authenticated
  with check ((select auth.uid()) = host_id);

create policy rooms_update_own on public.rooms
  for update to authenticated
  using ((select auth.uid()) = host_id)
  with check ((select auth.uid()) = host_id);

create policy participants_select_host on public.room_participants
  for select to authenticated
  using (
    exists (
      select 1 from public.rooms r
      where r.id = room_id and r.host_id = (select auth.uid())
    )
    or user_id = (select auth.uid())
  );

create policy participants_insert_self on public.room_participants
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy transcripts_select_host on public.transcript_segments
  for select to authenticated
  using (
    exists (
      select 1 from public.rooms r
      where r.id = room_id and r.host_id = (select auth.uid())
    )
  );

create policy subscriptions_select_own on public.subscriptions
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy usage_select_own on public.usage_minutes
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy waitlist_insert_anyone on public.waitlist
  for insert to anon, authenticated
  with check (true);
