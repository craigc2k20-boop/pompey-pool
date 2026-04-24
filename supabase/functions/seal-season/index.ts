// =============================================================
// seal-season — Edge Function
//
// Moves the current active season's data into an `archive` schema
// (teams/players/matches/frames) so production tables stay lean,
// then sets is_active = false.
//
// Status: STUB. Shows the intended flow; requires service role.
// =============================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

    // TODO in a real migration:
    //   1. CREATE SCHEMA IF NOT EXISTS archive;
    //   2. Snapshot: CREATE TABLE archive.matches_<year> AS SELECT * FROM matches WHERE season_id = ...
    //   3. Same for frames, teams, players, tournaments, tournament_entries
    //   4. Record the archive in a `season_archives` table so the Historical Vault can find it
    //   5. UPDATE seasons SET is_active = false, ended_at = current_date WHERE id = season_id

    // Sketch of step 5 only:
    const { error } = await supabase
      .from('seasons')
      .update({ is_active: false, ended_at: new Date().toISOString().slice(0, 10) })
      .eq('id', season_id);

    if (error) throw error;

    return new Response(
      JSON.stringify({
        sealed: season_id,
        note: 'Archive snapshot not yet implemented. Season marked inactive.',
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
