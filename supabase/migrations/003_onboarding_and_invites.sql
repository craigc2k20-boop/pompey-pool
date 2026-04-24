-- =============================================================
-- Pompey Pool League — Onboarding & Google Auth
-- Migration 003
--
-- Adds:
--   • vice_captain role (gets same write permissions as captain)
--   • pending_invites table (admin pre-invites by email)
--   • player mobile + age columns
--   • player_competitions junction table (Singles/Doubles/Ladies entries)
--   • onboarded_at flag on user_profiles
--   • auto-promote trigger: matches Google sign-up email against pending_invites
-- =============================================================

-- 1. Extend the user_role enum
alter type user_role add value if not exists 'vice_captain';

-- 2. Track whether a user has completed onboarding
alter table user_profiles
  add column if not exists onboarded_at timestamptz;

-- 3. Player personal details (mobile/age)
alter table players
  add column if not exists mobile text,
  add column if not exists age int;

-- 4. Player competition entries (one row per player per competition)
create table if not exists player_competitions (
  id            uuid primary key default uuid_generate_v4(),
  player_id     uuid not null references players(id) on delete cascade,
  tournament_id uuid not null references tournaments(id) on delete cascade,
  created_at    timestamptz not null default now(),
  unique (player_id, tournament_id)
);

alter table player_competitions enable row level security;

create policy "Public can read player competitions"
  on player_competitions for select using (true);

create policy "Captains manage own team player competitions"
  on player_competitions for all
  using (
    exists (
      select 1 from players p
      where p.id = player_id and is_captain_of(p.team_id)
    )
  )
  with check (
    exists (
      select 1 from players p
      where p.id = player_id and is_captain_of(p.team_id)
    )
  );

create policy "Admins manage player competitions"
  on player_competitions for all
  using (is_admin()) with check (is_admin());

-- 5. Pending invites — admin pre-registers emails, role auto-applied on sign-up
create table if not exists pending_invites (
  id            uuid primary key default uuid_generate_v4(),
  email         text not null,
  team_id       uuid not null references teams(id) on delete cascade,
  role          user_role not null check (role in ('captain', 'vice_captain')),
  invited_by    uuid references user_profiles(id),
  used_at       timestamptz,
  used_by       uuid references user_profiles(id),
  created_at    timestamptz not null default now(),
  unique (email, team_id, role)
);

-- Case-insensitive email lookups
create unique index if not exists pending_invites_email_lower
  on pending_invites (lower(email), team_id, role);

alter table pending_invites enable row level security;

create policy "Admins manage invites"
  on pending_invites for all
  using (is_admin()) with check (is_admin());

-- Captains can see & create invites for their own team (used for vice-captain invite in onboarding)
create policy "Captains manage invites for own team"
  on pending_invites for all
  using (is_captain_of(team_id))
  with check (is_captain_of(team_id) and role = 'vice_captain');

-- 6. Updated sign-up trigger: check pending_invites and auto-promote
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  v_invite record;
begin
  -- Look for a matching invite (case-insensitive on email)
  select * into v_invite
  from pending_invites
  where lower(email) = lower(new.email)
    and used_at is null
  order by created_at asc
  limit 1;

  if v_invite.id is not null then
    -- Invited: create profile with the invited role + team
    insert into public.user_profiles (id, email, role, team_id)
    values (new.id, new.email, v_invite.role, v_invite.team_id);

    -- Mark invite as used
    update pending_invites
    set used_at = now(), used_by = new.id
    where id = v_invite.id;
  else
    -- Not invited: plain public user
    insert into public.user_profiles (id, email, role)
    values (new.id, new.email, 'public');
  end if;

  return new;
end;
$$;

-- 7. Helper function: is_captain_like(team_id)
-- Captain OR vice-captain of a team has the same permissions.
-- We update the existing is_captain_of() to include vice_captain.
create or replace function is_captain_of(t_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from user_profiles
    where id = auth.uid()
      and team_id = t_id
      and role in ('captain', 'vice_captain')
  );
$$;

-- =============================================================
-- Done. Existing RLS policies that call is_captain_of() now
-- automatically apply to vice-captains too.
-- =============================================================
