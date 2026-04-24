// =============================================================
// usePlayerLeaders — top singles players by win rate, filtered to a division
// =============================================================

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../lib/supabase';
import { MOCK_PLAYER_LEADERS } from '../lib/mockData';
import { initialsFromName } from '../lib/formatters';

export function usePlayerLeaders(divisionKey = 'd1', limit = 8) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isSupabaseConnected) {
        setLeaders(MOCK_PLAYER_LEADERS);
        setLoading(false);
        return;
      }

      const tier = parseInt(divisionKey.replace('d', ''), 10);
      const { data: divisions } = await supabase
        .from('divisions')
        .select('id')
        .eq('tier', tier)
        .limit(1);
      const divisionId = divisions?.[0]?.id;

      if (!divisionId) { setLeaders([]); setLoading(false); return; }

      const { data } = await supabase
        .from('player_leaders_view')
        .select('*')
        .eq('division_id', divisionId)
        .order('win_percent', { ascending: false })
        .order('frames_played', { ascending: false })
        .limit(limit);

      if (cancelled) return;

      setLeaders((data ?? []).map((r, idx) => ({
        rank: idx + 1,
        initials: initialsFromName(r.full_name),
        name: r.full_name,
        team: r.team_name,
        frames: `${r.frames_won}/${r.frames_played}`,
        pct: Number(r.win_percent ?? 0),
      })));
      setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [divisionKey, limit]);

  return { leaders, loading };
}
