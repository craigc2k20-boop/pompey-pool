-- =============================================================
-- Pompey Pool League — Seed Data
-- Creates a realistic Winter 2025 season with:
--   5 divisions · 10 venues · 24 teams · ~120 players
--   ~45 matches (3 weeks sealed, some in-progress, some scheduled)
--   ~400 frames with simulated results
-- The standings_view will auto-compute from this data.
-- =============================================================

-- 1. ACTIVE SEASON
insert into seasons (id, type, year, label, is_active, started_at)
values ('00000000-0000-0000-0000-000000000001', 'winter', 2025, 'Winter 2025', true, '2024-09-01')
on conflict do nothing;

-- 2. DIVISIONS
insert into divisions (season_id, tier, name) values
  ('00000000-0000-0000-0000-000000000001', 1, 'D1'),
  ('00000000-0000-0000-0000-000000000001', 2, 'D2'),
  ('00000000-0000-0000-0000-000000000001', 3, 'D3'),
  ('00000000-0000-0000-0000-000000000001', 4, 'D4'),
  ('00000000-0000-0000-0000-000000000001', 5, 'D5')
on conflict do nothing;

-- 3. VENUES
insert into venues (name, address, table_count) values
  ('Mermaid',          'Southsea',        2),
  ('Eastfield Hotel',  'Eastney',         1),
  ('Mother Shipton',   'North End',       2),
  ('Three Marines',    'Gosport',         1),
  ('Admiral Drake',    'Copnor',          1),
  ('Lord Chichester',  'Fratton',         1),
  ('Harvest Home',     'Landport',        2),
  ('Waverley B.C.',    'Southsea',        1),
  ('Shepherds Crook',  'Cosham',          1),
  ('The Electric Arms','Milton',          1)
on conflict (name) do nothing;

-- 4. TEAMS — D1 hand-crafted to match UI mock data, D2-D5 generated
do $$
declare
  s_id uuid := '00000000-0000-0000-0000-000000000001';
  d1 uuid; d2 uuid; d3 uuid; d4 uuid; d5 uuid;
  v_mermaid uuid; v_eastfield uuid; v_shipton uuid; v_marines uuid;
  v_drake uuid; v_chichester uuid; v_harvest uuid; v_waverley uuid;
  v_crook uuid; v_electric uuid;
  all_venues uuid[];
  tier int;
  i int;
  team_name text;
begin
  select id into d1 from divisions where season_id = s_id and tier = 1;
  select id into d2 from divisions where season_id = s_id and tier = 2;
  select id into d3 from divisions where season_id = s_id and tier = 3;
  select id into d4 from divisions where season_id = s_id and tier = 4;
  select id into d5 from divisions where season_id = s_id and tier = 5;

  select id into v_mermaid    from venues where name = 'Mermaid';
  select id into v_eastfield  from venues where name = 'Eastfield Hotel';
  select id into v_shipton    from venues where name = 'Mother Shipton';
  select id into v_marines    from venues where name = 'Three Marines';
  select id into v_drake      from venues where name = 'Admiral Drake';
  select id into v_chichester from venues where name = 'Lord Chichester';
  select id into v_harvest    from venues where name = 'Harvest Home';
  select id into v_waverley   from venues where name = 'Waverley B.C.';
  select id into v_crook      from venues where name = 'Shepherds Crook';
  select id into v_electric   from venues where name = 'The Electric Arms';

  -- D1 teams (matches UI mock data)
  insert into teams (season_id, division_id, name, home_venue_id) values
    (s_id, d1, 'Mermaid B',         v_mermaid),
    (s_id, d1, 'Eastfield Hotel A', v_eastfield),
    (s_id, d1, 'Mermaid A',         v_mermaid),
    (s_id, d1, 'Mother Shipton B',  v_shipton),
    (s_id, d1, 'Three Marines C',   v_marines),
    (s_id, d1, 'Admiral Drake A',   v_drake),
    (s_id, d1, 'Lord Chichester',   v_chichester),
    (s_id, d1, 'Harvest Home B',    v_harvest)
  on conflict do nothing;

  -- D2-D5: generate 6 teams each, cycling through venues
  all_venues := array[v_mermaid, v_eastfield, v_shipton, v_marines, v_drake,
                      v_chichester, v_harvest, v_waverley, v_crook, v_electric];
  for tier in 2..5 loop
    for i in 1..6 loop
      team_name := format('D%s Team %s', tier, chr(64 + i));  -- "D2 Team A" etc.
      insert into teams (season_id, division_id, name, home_venue_id)
      values (
        s_id,
        case tier when 2 then d2 when 3 then d3 when 4 then d4 when 5 then d5 end,
        team_name,
        all_venues[1 + ((tier * 6 + i) % array_length(all_venues, 1))]
      ) on conflict do nothing;
    end loop;
  end loop;
end $$;

-- 5. PLAYERS — 5 per team
do $$
declare
  t record;
  first_names text[] := array['Dave','Sam','Mike','Lee','Jim','Pete','Mark','Phil','Tom','John',
                               'Chris','Paul','Rob','Gary','Neil','Ian','Dan','Steve','Andy','Matt'];
  last_names text[] := array['Whitcombe','Kerrigan','Albright','Parfitt','Fenning','Barnett','Crowley',
                              'Barker','Hall','Ford','Wells','Hughes','Lloyd','Bennett','Doyle',
                              'Harper','Stone','Ward','Price','Nash'];
  i int;
begin
  for t in select id from teams loop
    for i in 1..5 loop
      insert into players (team_id, full_name, registered_at)
      values (
        t.id,
        format('%s %s',
          first_names[1 + (abs(hashtext(t.id::text || i::text)) % array_length(first_names, 1))],
          last_names[1 + (abs(hashtext(t.id::text || (i + 100)::text)) % array_length(last_names, 1))]
        ),
        now() - interval '30 days'   -- outside 48h lock window
      );
    end loop;
  end loop;
end $$;

-- 6. MATCHES — round robin per division, 8 weeks scheduled
do $$
declare
  s_id uuid := '00000000-0000-0000-0000-000000000001';
  d record;
  team_ids uuid[];
  n int;
  home_idx int;
  away_idx int;
  week int;
  pair_idx int;
  today date := current_date;
  season_start date := current_date - interval '60 days';
  match_date date;
begin
  for d in select id, tier from divisions where season_id = s_id order by tier loop
    select array_agg(id order by name) into team_ids from teams where division_id = d.id;
    n := array_length(team_ids, 1);
    if n is null or n < 2 then continue; end if;

    -- Simple scheduling: each pair plays once, spread across weeks
    pair_idx := 0;
    for home_idx in 1..n loop
      for away_idx in 1..n loop
        if home_idx <> away_idx then
          week := 1 + (pair_idx / (n / 2));
          match_date := season_start + (week * 7);

          -- Only seed matches that have actually happened (weeks 1-8 of ~10-week season)
          if week <= 9 then
            insert into matches (
              season_id, division_id, week_number, scheduled_date,
              home_team_id, away_team_id, venue_id, table_number, status
            ) values (
              s_id, d.id, week, match_date,
              team_ids[home_idx], team_ids[away_idx],
              (select home_venue_id from teams where id = team_ids[home_idx]),
              1,
              case
                when week <= 7 then 'sealed'::match_status      -- Weeks 1-7: completed
                when week = 8 and d.tier = 1 then 'in_progress'::match_status  -- D1 week 8: live!
                else 'scheduled'::match_status                    -- Future
              end
            );
            pair_idx := pair_idx + 1;
          end if;
        end if;
      end loop;
    end loop;
  end loop;
end $$;

-- 7. FRAMES — simulate results for all sealed and in-progress matches
do $$
declare
  m record;
  frame_num int;
  winner side;
  home_plist uuid[];
  away_plist uuid[];
  frame_count int;                                   -- how many frames to insert
begin
  for m in select * from matches where status in ('sealed', 'in_progress') loop
    -- Get player rosters (top 5 of each team)
    select array_agg(id order by created_at) into home_plist from players where team_id = m.home_team_id limit 5;
    select array_agg(id order by created_at) into away_plist from players where team_id = m.away_team_id limit 5;

    -- Sealed matches get all 9 frames, in_progress gets partial (3-6 frames)
    frame_count := case
      when m.status = 'sealed' then 9
      else 3 + (abs(hashtext(m.id::text)) % 4)      -- 3-6 frames so far
    end;

    for frame_num in 1..frame_count loop
      winner := case when (abs(hashtext(m.id::text || frame_num::text)) % 100) < 55 then 'home'::side else 'away'::side end;
      insert into frames (
        match_id, frame_number,
        home_players, away_players,
        winner_side, confirmed,
        finished_at,
        clearance
      ) values (
        m.id, frame_num,
        array[home_plist[1 + ((frame_num - 1) % 5)]],    -- singles: 1 player per side
        array[away_plist[1 + ((frame_num - 1) % 5)]],
        winner,
        m.status = 'sealed',
        case when m.status = 'sealed' then m.scheduled_date + interval '2 hours' else null end,
        (abs(hashtext(m.id::text || frame_num::text || 'clear')) % 100) < 8  -- ~8% clearances
      );
    end loop;

    -- Set current frame for live matches
    if m.status = 'in_progress' then
      update matches set current_frame = frame_count + 1 where id = m.id;
    end if;
  end loop;
end $$;

-- 8. A SAMPLE TOURNAMENT
insert into tournaments (season_id, name, type, status) values
  ('00000000-0000-0000-0000-000000000001', 'Ladies Singles Cup', 'ladies', 'in_progress'),
  ('00000000-0000-0000-0000-000000000001', 'Team Cup',            'cup',    'open'),
  ('00000000-0000-0000-0000-000000000001', 'Doubles Championship','doubles','open');

-- 9. SAMPLE NOTIFICATIONS
insert into notifications (title, body, priority, audience) values
  ('Welcome to Winter 2025', 'Season kicks off Wednesday 4th September. Check the fixtures page for your week 1 match.', 'normal', 'all'),
  ('Ladies Singles Final', 'Monday 27th April, 7:30pm — neutral venue TBC.', 'normal', 'all');

-- =============================================================
-- Done. After running, you should see populated standings at:
--   select * from standings_view where division_id = (select id from divisions where tier = 1);
-- =============================================================
