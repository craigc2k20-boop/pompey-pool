// =============================================================
// generate-fixtures — Edge Function
//
// Given a season_id, builds a round-robin schedule across all divisions,
// checking that no venue hosts more home matches on a single night than
// its table_count.
//
// Status: STUB. The Round Robin algorithm works; venue clash detection is
// sketched; the match insertion path is TODO and needs admin-level auth.
//
// Deploy with:  supabase functions deploy generate-fixtures
// Invoke with:  supabase.functions.invoke('generate-fixtures', { body: { season_id } })
// =============================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type TeamRow = { id: string; name: string; home_venue_id: string; division_id: string };

// Standard Round Robin rotation — returns list of rounds, each round is a list of [home, away] pairs.
function roundRobin(teams: TeamRow[]): Array<Array<[TeamRow, TeamRow]>> {
  const list = [...teams];
  if (list.length % 2 !== 0) list.push({ id: 'BYE', name: 'BYE', home_venue_id: '', division_id: '' });
  const n = list.length;
  const rounds: Array<Array<[TeamRow, TeamRow]>> = [];

  for (let round = 0; round < n - 1; round++) {
    const pairs: Array<[TeamRow, TeamRow]> = [];
    for (let i = 0; i < n / 2; i++) {
      const home = list[i];
      const away = list[n - 1 - i];
      if (home.id !== 'BYE' && away.id !== 'BYE') {
        // Alternate home/away so same team isn't always home
        if (round % 2 === 0) pairs.push([home, away]);
        else pairs.push([away, home]);
      }
    }
    rounds.push(pairs);
    // Rotate all but the first element
    list.splice(1, 0, list.pop()!);
  }
  return rounds;
}

// Flag any round where a venue would host more home games than its table_count.
function detectVenueClashes(
  pairs: Array<[TeamRow, TeamRow]>,
  venueCapacity: Map<string, number>
): string[] {
  const load = new Map<string, number>();
  for (const [home] of pairs) {
    load.set(home.home_venue_id, (load.get(home.home_venue_id) ?? 0) + 1);
  }
  const clashes: string[] = [];
  for (const [venue, count] of load) {
    if (count > (venueCapacity.get(venue) ?? 1)) {
      clashes.push(`Venue ${venue}: ${count} home matches vs ${venueCapacity.get(venue)} tables`);
    }
  }
  return clashes;
}

Deno.serve(async (req) => {
  try {
    const { season_id } = await req.json();
    if (!season_id) {
      return new Response(JSON.stringify({ error: 'season_id required' }), { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Load teams + venue capacity
    const { data: teams } = await supabase
      .from('teams')
      .select('id, name, home_venue_id, division_id')
      .eq('season_id', season_id);

    const { data: venues } = await supabase
      .from('venues')
      .select('id, table_count');

    if (!teams || !venues) {
      return new Response(JSON.stringify({ error: 'failed to load teams or venues' }), { status: 500 });
    }

    const venueCapacity = new Map(venues.map(v => [v.id, v.table_count]));

    // Group teams by division, run round robin per division
    const byDivision = new Map<string, TeamRow[]>();
    for (const t of teams) {
      const list = byDivision.get(t.division_id) ?? [];
      list.push(t);
      byDivision.set(t.division_id, list);
    }

    const schedule: any[] = [];
    const clashReport: string[] = [];

    for (const [divisionId, divTeams] of byDivision) {
      const rounds = roundRobin(divTeams);
      rounds.forEach((pairs, idx) => {
        const clashes = detectVenueClashes(pairs, venueCapacity);
        clashReport.push(...clashes.map(c => `D${divisionId} W${idx + 1}: ${c}`));
        for (const [home, away] of pairs) {
          schedule.push({
            season_id,
            division_id: divisionId,
            week_number: idx + 1,
            home_team_id: home.id,
            away_team_id: away.id,
            venue_id: home.home_venue_id,
            // scheduled_date: TODO — derive from season start + week offset, skipping blackout dates
          });
        }
      });
    }

    // TODO: insert into matches table. Requires service role key and admin check.
    // const { error } = await supabase.from('matches').insert(schedule);
    // if (error) throw error;

    return new Response(
      JSON.stringify({
        generated: schedule.length,
        clashes: clashReport,
        preview: schedule.slice(0, 10),
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
