-- LootWatch Admin Authorization & Unified Content Overrides
-- Enforces real server-side Discord/user authorization via Postgres RLS.
-- Apply in Supabase SQL Editor or via `supabase db push`.

-- 1. Authorized Admins Table (managed strictly via SQL Editor / service_role)
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  discord_id text unique,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.app_admins enable row level security;

-- Each signed-in user can only check their own admin row (never exposes full admin list).
drop policy if exists "Users can read own admin status" on public.app_admins;
create policy "Users can read own admin status"
  on public.app_admins
  for select
  to authenticated
  using ( (select auth.uid()) = user_id );

grant select on public.app_admins to authenticated;

-- 2. Unified Content Overrides Table (shared by Windows HUD & LootWatch Android)
create table if not exists public.content_overrides (
  entity_type text not null check (
    entity_type in ('map_pin', 'item', 'walkthrough_step', 'walkthrough_section')
  ),
  entity_id text not null,
  title text,
  description text,
  detail text,
  icon_url text,
  image_url text,
  icon_kind text,
  metadata jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (entity_type, entity_id)
);

create index if not exists content_overrides_type_updated_idx
  on public.content_overrides (entity_type, updated_at desc);

alter table public.content_overrides enable row level security;

-- Everyone can read published live overrides.
drop policy if exists "Anyone can read content overrides" on public.content_overrides;
create policy "Anyone can read content overrides"
  on public.content_overrides
  for select
  to anon, authenticated
  using ( true );

-- Only authorized rows in public.app_admins can INSERT, UPDATE, or DELETE.
drop policy if exists "Admins can insert content overrides" on public.content_overrides;
create policy "Admins can insert content overrides"
  on public.content_overrides
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.app_admins a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can update content overrides" on public.content_overrides;
create policy "Admins can update content overrides"
  on public.content_overrides
  for update
  to authenticated
  using (
    exists (
      select 1 from public.app_admins a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.app_admins a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can delete content overrides" on public.content_overrides;
create policy "Admins can delete content overrides"
  on public.content_overrides
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.app_admins a
      where a.user_id = (select auth.uid())
    )
  );

grant select on public.content_overrides to anon, authenticated;
grant insert, update, delete on public.content_overrides to authenticated;

-- 3. Enable Realtime updates for content_overrides (safe if already added)
do $$
begin
  alter publication supabase_realtime add table public.content_overrides;
exception
  when duplicate_object then null;
end $$;

-- 4. Lock existing map_pin_overrides writes to app_admins too (if table exists)
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'map_pin_overrides'
  ) then
    alter table public.map_pin_overrides enable row level security;

    drop policy if exists "Anyone can read map pin overrides" on public.map_pin_overrides;
    create policy "Anyone can read map pin overrides"
      on public.map_pin_overrides
      for select
      to anon, authenticated
      using ( true );

    drop policy if exists "Admins can insert map pin overrides" on public.map_pin_overrides;
    create policy "Admins can insert map pin overrides"
      on public.map_pin_overrides
      for insert
      to authenticated
      with check (
        exists (
          select 1 from public.app_admins a
          where a.user_id = (select auth.uid())
        )
      );

    drop policy if exists "Admins can update map pin overrides" on public.map_pin_overrides;
    create policy "Admins can update map pin overrides"
      on public.map_pin_overrides
      for update
      to authenticated
      using (
        exists (
          select 1 from public.app_admins a
          where a.user_id = (select auth.uid())
        )
      )
      with check (
        exists (
          select 1 from public.app_admins a
          where a.user_id = (select auth.uid())
        )
      );

    drop policy if exists "Admins can delete map pin overrides" on public.map_pin_overrides;
    create policy "Admins can delete map pin overrides"
      on public.map_pin_overrides
      for delete
      to authenticated
      using (
        exists (
          select 1 from public.app_admins a
          where a.user_id = (select auth.uid())
        )
      );
  end if;
end $$;

-- To grant your Discord account owner access after signing in once, run:
-- insert into public.app_admins (user_id, discord_id, role)
-- select id, raw_user_meta_data->>'provider_id', 'owner'
-- from auth.users
-- where email = 'YOUR_DISCORD_EMAIL'
-- on conflict (user_id) do update set role = 'owner';
