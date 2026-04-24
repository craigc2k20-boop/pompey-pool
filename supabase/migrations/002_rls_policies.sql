-- =============================================================
-- Pompey Pool League — Row Level Security
--
-- Policy summary:
--   Public (unauthenticated) → read-only on all reference data
--   Captain (authenticated, role=captain, owns a team) → write own team's match/frame/roster data
--   Admin (role=admin) → bypass all restrictions
--
-- is_admin() and is_captain_of(team_id) are defined in 001_initial_schema.sql
-- =============================================================

-- Enable RLS on everything that contains data
alter table seasons          enable row level security;
alter table divisions        enable row level security;
alter table venues           enable row level security;
alter table teams            enable row level security;
alter table players          enable row level security;
alter table matches          enable row level security;
alter table match_lineups    enable row level security;
alter table frames           enable row level security;
alter table tournaments      enable row level security;
alter table tournament_entries enable row level security;
alter table postponements    enable row level security;
alter table payments         enable row level security;
alter table fines            enable row level security;
alter table notifications    enable row level security;
alter table audit_log        enable row level security;
alter table user_profiles    enable row level security;

-- =============================================================
-- PUBLIC READ (everyone, including anon)
-- =============================================================

create policy "Public can read seasons"
  on seasons for select using (true);

create policy "Public can read divisions"
  on divisions for select using (true);

create policy "Public can read venues"
  on venues for select using (true);

create policy "Public can read teams"
  on teams for select using (true);

create policy "Public can read players"
  on players for select using (true);

create policy "Public can read matches"
  on matches for select using (true);

create policy "Public can read frames"
  on frames for select using (true);

create policy "Public can read tournaments"
  on tournaments for select using (true);

create policy "Public can read tournament entries"
  on tournament_entries for select using (true);

create policy "Public can read notifications"
  on notifications for select using (audience = 'all');

-- =============================================================
-- USER PROFILES — self-read, admin-write
-- =============================================================

create policy "Users can read own profile"
  on user_profiles for select
  using (auth.uid() = id or is_admin());

create policy "Users can update own profile"
  on user_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from user_profiles where id = auth.uid()));
  -- The check clause prevents a user from escalating their own role

create policy "Admins can manage profiles"
  on user_profiles for all
  using (is_admin())
  with check (is_admin());

-- =============================================================
-- CAPTAIN WRITE POLICIES
-- Captains can update rows scoped to their own team
-- =============================================================

-- Matches: captain of either team can move status from scheduled -> in_progress -> disputed
-- Only admin can seal.
create policy "Captains can update own team matches"
  on matches for update
  using (
    is_captain_of(home_team_id) or is_captain_of(away_team_id)
  )
  with check (
    status in ('in_progress', 'disputed')  -- captains cannot seal or reschedule
    and (is_captain_of(home_team_id) or is_captain_of(away_team_id))
  );

-- Frames: captain of either team can insert/update. RLS does NOT enforce the 6+3
-- phased lock — that belongs in a database trigger (TODO, see notes below).
create policy "Captains can insert frames for own matches"
  on frames for insert
  with check (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (is_captain_of(m.home_team_id) or is_captain_of(m.away_team_id))
      and m.status in ('scheduled', 'in_progress', 'disputed')
    )
  );

create policy "Captains can update frames for own matches"
  on frames for update
  using (
    exists (
      select 1 from matches m
      where m.id = frames.match_id
      and (is_captain_of(m.home_team_id) or is_captain_of(m.away_team_id))
      and m.status in ('scheduled', 'in_progress', 'disputed')
    )
  );

-- Match lineups: captain can insert/update their own team's lineup
-- The BLIND LINEUP rule (other captain can't see yours until both are locked) is
-- enforced by the SELECT policy below.
create policy "Captains can manage own lineup"
  on match_lineups for all
  using (is_captain_of(team_id))
  with check (is_captain_of(team_id));

create policy "Captains see own lineup always, opponent lineup only when both locked"
  on match_lineups for select
  using (
    is_captain_of(team_id)                                     -- always see your own
    or is_admin()
    or exists (                                                -- see opponent only after both locked
      select 1 from match_lineups mine
      where mine.match_id = match_lineups.match_id
      and is_captain_of(mine.team_id)
      and mine.is_locked = true
      and match_lineups.is_locked = true
    )
  );

-- Players: captains manage their team's roster (subject to 48h lock, see trigger below)
create policy "Captains can manage own team players"
  on players for all
  using (is_captain_of(team_id))
  with check (is_captain_of(team_id));

-- Postponements: captains can request for their own team's matches
create policy "Captains can request postponements"
  on postponements for insert
  with check (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (is_captain_of(m.home_team_id) or is_captain_of(m.away_team_id))
    )
  );

create policy "Captains can see postponement requests for own matches"
  on postponements for select
  using (
    is_admin()
    or exists (
      select 1 from matches m
      where m.id = match_id
      and (is_captain_of(m.home_team_id) or is_captain_of(m.away_team_id))
    )
  );

-- Payments/fines: captains can VIEW their own team's financial records (read-only)
create policy "Captains can read own team payments"
  on payments for select
  using (is_captain_of(team_id) or is_admin());

create policy "Captains can read own team fines"
  on fines for select
  using (is_captain_of(team_id) or is_admin());

-- =============================================================
-- ADMIN-ONLY POLICIES (full control)
-- =============================================================

create policy "Admins manage seasons"        on seasons          for all using (is_admin()) with check (is_admin());
create policy "Admins manage divisions"      on divisions        for all using (is_admin()) with check (is_admin());
create policy "Admins manage venues"         on venues           for all using (is_admin()) with check (is_admin());
create policy "Admins manage teams"          on teams            for all using (is_admin()) with check (is_admin());
create policy "Admins manage players"        on players          for all using (is_admin()) with check (is_admin());
create policy "Admins manage matches"        on matches          for all using (is_admin()) with check (is_admin());
create policy "Admins manage frames"         on frames           for all using (is_admin()) with check (is_admin());
create policy "Admins manage tournaments"    on tournaments      for all using (is_admin()) with check (is_admin());
create policy "Admins manage entries"        on tournament_entries for all using (is_admin()) with check (is_admin());
create policy "Admins manage postponements"  on postponements    for all using (is_admin()) with check (is_admin());
create policy "Admins manage payments"       on payments         for all using (is_admin()) with check (is_admin());
create policy "Admins manage fines"          on fines            for all using (is_admin()) with check (is_admin());
create policy "Admins manage notifications"  on notifications    for all using (is_admin()) with check (is_admin());

create policy "Admins read audit log"
  on audit_log for select
  using (is_admin());

-- =============================================================
-- TRIGGER: Auto-create user_profile when a new auth user signs up
-- =============================================================

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.user_profiles (id, email, role)
  values (new.id, new.email, 'public');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =============================================================
-- NOTES ON DEFERRED SERVER-SIDE LOGIC (TODO)
-- =============================================================
-- These rules from the V14/V15 blueprint SHOULD become database triggers
-- or constraints to avoid clients bypassing them. Stubbed here as comments:
--
-- 1. 6+3 PHASED GATE — prevent inserting frame 7/8/9 before all frames 1-6
--    have winner_side set. Add a BEFORE INSERT/UPDATE trigger on `frames`.
--
-- 2. 48-HOUR ROSTER LOCK — block `players` INSERT/UPDATE if the player's
--    registered_at is less than 48 hours before the next match for their team.
--    Add a BEFORE INSERT/UPDATE trigger on `players`.
--
-- 3. FINANCIAL LOCK — block `frames` INSERT when the relevant team's
--    team_balance_view.net_owed_pence > 0. Add a BEFORE INSERT trigger on
--    `frames`, or check in the Edge Function that submits scorecards.
--
-- 4. VENUE CLASH CHECK — prevent inserting two matches at the same venue/date
--    when home_matches > venue.table_count. Better handled in the
--    generate-fixtures edge function; a constraint here is awkward.
-- =============================================================
