// =============================================================
// useStandings — fetches standings_view for current season + division
// Falls back to mock data when Supabase is offline.
// =============================================================

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../lib/supabase';
import { MOCK_STANDINGS } from '../lib/mockData';
import { frameDiffDisplay } from '../lib/formatters';

export function useStandings(seasonType, divisionKey) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);

      if (!isSupabaseConnected) {
        const mock = MOCK_STANDINGS[seasonType]?.[divisionKey] ?? [];
        setRows(mock);
        setLoading(false);
        return;
      }

      // 1. Get the active season of the requested type
      const { data: seasons } = await supabase
        .from('seasons')
        .select('id')
        .eq('type', seasonType)
        .eq('is_active', true)
        .limit(1);

      const seasonId = seasons?.[0]?.id;
      if (!seasonId) { setRows([]); setLoading(false); return; }

      // 2. Find the division
      const tier = parseInt(divisionKey.replace('d', ''), 10);
      const { data: divisions } = await supabase
        .from('divisions')
        .select('id')
        .eq('season_id', seasonId)
        .eq('tier', tier)
        .limit(1);
      const divisionId = divisions?.[0]?.id;
      if (!divisionId) { setRows([]); setLoading(false); return; }

      // 3. Read the standings view
      const { data: standings } = await supabase
        .from('standings_view')
        .select('*')
        .eq('season_id', seasonId)
        .eq('division_id', divisionId);

      if (cancelled) return;

      // 4. Sort: Points DESC, then Frame Diff DESC.
      //    Head-to-Head is blueprint spec but requires a richer query; we hand that off as TODO.
      const sorted = (standings ?? [])
        .sort((a, b) => {
          const pA = seasonType === 'winter' ? a.league_points : a.frame_points;
          const pB = seasonType === 'winter' ? b.league_points : b.frame_points;
          if (pB !== pA) return pB - pA;
          return b.frame_diff - a.frame_diff;
        })
        .map((r, idx) => ({
          rank: idx + 1,
          team: r.team_name,
          p: r.played,
          w: r.won,
          l: r.lost,
          fd: frameDiffDisplay(r.frame_diff),
          pts: seasonType === 'winter' ? r.league_points : r.frame_points,
          form: 'WWWWW',               // TODO: last-5 form needs a separate query
          promo: seasonType === 'winter' && idx < 2,
          releg: seasonType === 'winter' && idx >= (standings.length - 2),
          cup: seasonType === 'summer'
            ? (idx < 2 ? 'Super Cup' : idx < 4 ? 'Plate' : 'Shield')
            : undefined,
        }));

      setRows(sorted);
      setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [seasonType, divisionKey]);

  return { rows, loading };
}
