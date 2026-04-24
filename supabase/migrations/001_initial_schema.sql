-- =============================================================
-- Pompey Pool League — Initial Schema
-- Covers the full data model from the V14/V15 Master Blueprint:
-- seasons, divisions, venues, teams, players, matches, frames,
-- lineups, tournaments, payments, fines, audit, notifications.
-- =============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- =============================================================
-- ENUMS
-- =============================================================

create type season_type      as enum ('winter', 'summer');
create type match_status     as enum ('scheduled', 'in_progress', 'disputed', 'sealed', 'postponed');
create type user_role        as enum ('public', 'captain', 'admin');
create type payment_status   as enum ('pending', 'paid', 'failed', 'refunded');
create type tournament_type  as enum ('cup', 'plate', 'shield', 'super_cup', 'singles', 'doubles', 'ladies');
create type side             as enum ('home', 'away');

-- =============================================================
-- CORE REFERENCE TABLES
-- =============================================================

create table seasons (
  id              uuid primary key default uuid_generate_v4(),
  type            season_type not null,
  year            int not null,
  label           text not null,                         -- e.g. "Winter 2025"
  is_active       boolean not null default false,
  started_at      date,
  ended_at        date,
  created_at      timestamptz not null default now()
);

-- Only one active season at a time
create unique index one_active_season on seasons (is_active) where is_active = true;

create table divisions (
  id              uuid primary key default uuid_generate_v4(),
  season_id       uuid not null references seasons(id) on delete cascade,
  tier            int not null,                          -- 1..5 for D1..D5 or group stage 1..n
  name            text not null,                         -- 'D1' or 'Group A'
  unique (season_id, tier)
);

create table venues (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null unique,
  address         text,
  table_count     int not null default 1 check (table_count > 0),
  notes           text,
  created_at      timestamptz not null default now()
);

-- =============================================================
-- AUTH & PROFILES
-- user_profiles extends Supabase's auth.users with role + team link
-- =============================================================

create table user_profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           text not null unique,
  full_name       text,
  role            user_role not null default 'public',
  team_id         uuid,                                  -- set if captain
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- =============================================================
-- TEAMS & PLAYERS
-- =============================================================

create table teams (
  id              uuid primary key default uuid_generate_v4(),
  season_id       uuid not null references seasons(id) on delete cascade,
  division_id     uuid references divisions(id) on delete set null,
  name            text not null,
  home_venue_id   uuid references venues(id),
  captain_user_id uuid references user_profiles(id),
  vice_user_id    uuid references user_profiles(id),
  balance_pence   bigint not null default 0,             -- positive = team owes money
  is_locked       boolean not null default false,        -- admin can freeze submissions
  created_at      timestamptz not null default now(),
  unique (season_id, name)
);

-- Link user_profiles.team_id back to teams now that teams exists
alter table user_profiles
  add constraint user_profiles_team_fk foreign key (team_id) references teams(id) on delete set null;

create table players (
  id              uuid primary key default uuid_generate_v4(),
  team_id         uuid not null references teams(id) on delete cascade,
  user_id         uuid references user_profiles(id) on delete set null,
  full_name       text not null,
  is_lady         boolean not null default false,
  is_active       boolean not null default true,
  is_blacklisted  boolean not null default false,
  registered_at   timestamptz not null default now(),    -- used for 48h roster lock
  eligibility     jsonb not null default '{"singles": true, "doubles": true}'::jsonb,
  created_at      timestamptz not null default now()
);

create index players_team_idx on players(team_id);
create index players_user_idx on players(user_id) where user_id is not null;

-- =============================================================
-- MATCHES & FRAMES
-- =============================================================

create table matches (
  id                uuid primary key default uuid_generate_v4(),
  season_id         uuid not null references seasons(id) on delete cascade,
  division_id       uuid not null references divisions(id) on delete cascade,
  week_number       int not null,
  scheduled_date    date not null,
  home_team_id      uuid not null references teams(id),
  away_team_id      uuid not null references teams(id),
  venue_id          uuid not null references venues(id),
  table_number      int not null default 1,
  status            match_status not null default 'scheduled',
  current_frame     int,                                 -- used by live ticker
  sealed_at         timestamptz,
  sealed_by         uuid references user_profiles(id),
  created_at        timestamptz not null default now(),
  check (home_team_id <> away_team_id)
);

create index matches_season_idx on matches(season_id);
create index matches_date_idx on matches(scheduled_date);
create index matches_status_idx on matches(status);
create index matches_home_idx on matches(home_team_id);
create index matches_away_idx on matches(away_team_id);

-- Blind lineups: stored but not visible until both sides lock
create table match_lineups (
  id                uuid primary key default uuid_generate_v4(),
  match_id          uuid not null references matches(id) on delete cascade,
  team_id           uuid not null references teams(id),
  singles_order     uuid[] not null default '{}',        -- player_ids in frame order 1-6
  doubles_pairs     jsonb not null default '[]'::jsonb,  -- [{frame:7, players:[id,id]}, ...]
  is_locked         boolean not null default false,
  locked_at         timestamptz,
  locked_by         uuid references user_profiles(id),
  created_at        timestamptz not null default now(),
  unique (match_id, team_id)
);

-- Frames: 9 per match. 1-6 singles, 7-9 doubles.
create table frames (
  id                uuid primary key default uuid_generate_v4(),
  match_id          uuid not null references matches(id) on delete cascade,
  frame_number      int not null check (frame_number between 1 and 9),
  is_doubles        boolean not null generated always as (frame_number >= 7) stored,
  home_players      uuid[] not null default '{}',        -- length 1 for singles, 2 for doubles
  away_players      uuid[] not null default '{}',
  winner_side       side,
  clearance         boolean not null default false,      -- Golden Cue marker
  reported_by_home  uuid references user_profiles(id),
  reported_by_away  uuid references user_profiles(id),
  confirmed         boolean not null default false,
  started_at        timestamptz,
  finished_at       timestamptz,
  created_at        timestamptz not null default now(),
  unique (match_id, frame_number)
);

create index frames_match_idx on frames(match_id);
create index frames_winner_idx on frames(winner_side) where winner_side is not null;

-- =============================================================
-- TOURNAMENTS (Cups, Plate, Shield, Individuals)
-- =============================================================

create table tournaments (
  id              uuid primary key default uuid_generate_v4(),
  season_id       uuid not null references seasons(id) on delete cascade,
  name            text not null,
  type            tournament_type not null,
  status          text not null default 'open',          -- open / in_progress / complete
  created_at      timestamptz not null default now()
);

create table tournament_entries (
  id              uuid primary key default uuid_generate_v4(),
  tournament_id   uuid not null references tournaments(id) on delete cascade,
  team_id         uuid references teams(id) on delete cascade,
  player_id       uuid references players(id) on delete cascade,
  stage           text,                                  -- 'group' / 'qf' / 'sf' / 'final' / 'winner'
  eliminated      boolean not null default false,
  created_at      timestamptz not null default now()
);

-- =============================================================
-- OPS: POSTPONEMENTS, PAYMENTS, FINES, NOTIFICATIONS, AUDIT
-- =============================================================

create table postponements (
  id              uuid primary key default uuid_generate_v4(),
  match_id        uuid not null references matches(id) on delete cascade,
  requested_by    uuid not null references user_profiles(id),
  reason          text,
  new_date        date,
  status          text not null default 'pending',       -- pending / approved / rejected
  decided_by      uuid references user_profiles(id),
  decided_at      timestamptz,
  created_at      timestamptz not null default now()
);

create table payments (
  id                  uuid primary key default uuid_generate_v4(),
  team_id             uuid not null references teams(id) on delete cascade,
  amount_pence        bigint not null,                   -- in pence to avoid float rounding
  method              text not null default 'stripe',
  status              payment_status not null default 'pending',
  stripe_session_id   text,
  description         text,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz
);

create table fines (
  id              uuid primary key default uuid_generate_v4(),
  team_id         uuid not null references teams(id) on delete cascade,
  amount_pence    bigint not null,
  reason          text not null,
  issued_by       uuid not null references user_profiles(id),
  paid            boolean not null default false,
  created_at      timestamptz not null default now()
);

create table notifications (
  id              uuid primary key default uuid_generate_v4(),
  title           text not null,
  body            text,
  priority        text not null default 'normal',        -- low / normal / high
  audience        text not null default 'all',           -- all / captains / admin
  created_at      timestamptz not null default now()
);

create table audit_log (
  id              bigserial primary key,
  actor_id        uuid references user_profiles(id),
  action          text not null,                         -- 'insert' / 'update' / 'delete' / 'seal' / 'override'
  table_name      text not null,
  record_id       uuid,
  details         jsonb,
  created_at      timestamptz not null default now()
);

create index audit_log_created_idx on audit_log(created_at desc);

-- =============================================================
-- HELPER FUNCTIONS (used by RLS + views)
-- =============================================================

create or replace function is_admin()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from user_profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function is_captain_of(t_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from user_profiles
    where id = auth.uid() and team_id = t_id and role = 'captain'
  );
$$;

-- =============================================================
-- VIEWS (aggregates for public reads)
-- =============================================================

-- Match-level summary with home/away frame counts
create or replace view match_results_view as
select
  m.id as match_id,
  m.season_id,
  m.division_id,
  m.week_number,
  m.scheduled_date,
  m.home_team_id,
  m.away_team_id,
  m.status,
  count(*) filter (where f.winner_side = 'home') as home_frames,
  count(*) filter (where f.winner_side = 'away') as away_frames,
  count(*) filter (where f.winner_side is not null) as frames_played
from matches m
left join frames f on f.match_id = m.id
group by m.id;

-- Standings: per-team aggregates for a season, with Winter league points
-- (2 win / 1 draw / 0 loss) and a Summer "frames won" points total.
create or replace view standings_view as
with results as (
  select
    m.season_id,
    m.division_id,
    t.id as team_id,
    t.name as team_name,
    case when t.id = m.home_team_id then mr.home_frames else mr.away_frames end as frames_for,
    case when t.id = m.home_team_id then mr.away_frames else mr.home_frames end as frames_against,
    m.status
  from matches m
  join match_results_view mr on mr.match_id = m.id
  join teams t on t.id in (m.home_team_id, m.away_team_id)
  where m.status = 'sealed'
)
select
  r.season_id,
  r.division_id,
  r.team_id,
  r.team_name,
  count(*) as played,
  count(*) filter (where r.frames_for > r.frames_against) as won,
  count(*) filter (where r.frames_for < r.frames_against) as lost,
  count(*) filter (where r.frames_for = r.frames_against) as drawn,
  coalesce(sum(r.frames_for), 0) as frames_for,
  coalesce(sum(r.frames_against), 0) as frames_against,
  coalesce(sum(r.frames_for - r.frames_against), 0) as frame_diff,
  -- Winter: 2 for win, 1 for draw
  (count(*) filter (where r.frames_for > r.frames_against) * 2)
    + count(*) filter (where r.frames_for = r.frames_against) as league_points,
  -- Summer: total frames won
  coalesce(sum(r.frames_for), 0) as frame_points
from results r
group by r.season_id, r.division_id, r.team_id, r.team_name;

-- Player singles win rate (frames 1-6 only)
create or replace view player_leaders_view as
with singles as (
  select
    f.match_id,
    unnest(f.home_players) as player_id,
    (f.winner_side = 'home') as won
  from frames f where not f.is_doubles and f.winner_side is not null
  union all
  select
    f.match_id,
    unnest(f.away_players) as player_id,
    (f.winner_side = 'away') as won
  from frames f where not f.is_doubles and f.winner_side is not null
)
select
  p.id as player_id,
  p.full_name,
  p.team_id,
  t.name as team_name,
  t.season_id,
  t.division_id,
  count(*) as frames_played,
  count(*) filter (where s.won) as frames_won,
  round(100.0 * count(*) filter (where s.won) / nullif(count(*), 0), 0) as win_percent
from singles s
join players p on p.id = s.player_id
join teams t on t.id = p.team_id
group by p.id, p.full_name, p.team_id, t.name, t.season_id, t.division_id;

-- Team balance: fees outstanding + fines - payments
create or replace view team_balance_view as
select
  t.id as team_id,
  t.balance_pence
    + coalesce((select sum(amount_pence) from fines where team_id = t.id and not paid), 0)
    - coalesce((select sum(amount_pence) from payments where team_id = t.id and status = 'paid'), 0)
    as net_owed_pence
from teams t;
