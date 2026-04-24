// =============================================================
// useLiveMatches — realtime subscription on the frames table
// Rebuilds the live ticker whenever a frame is inserted/updated.
// =============================================================

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../lib/supabase';
import { MOCK_LIVE_MATCHES } from '../lib/mockData';

export function useLiveMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConnected) {
      setMatches(MOCK_LIVE_MATCHES);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchLive() {
      // All matches currently in_progress
      const { data: liveRows } = await supabase
        .from('matches')
        .select(`
          id, status, current_frame,
          home_team:teams!matches_home_team_id_fkey ( name ),
          away_team:teams!matches_away_team_id_fkey ( name ),
          frames ( frame_number, winner_side )
        `)
        .eq('status', 'in_progress')
        .limit(8);

      if (cancelled) return;

      const built = (liveRows ?? []).map(m => {
        const sorted = (m.frames ?? []).sort((a, b) => a.frame_number - b.frame_number);
        const homeScore = sorted.filter(f => f.winner_side === 'home').length;
        const awayScore = sorted.filter(f => f.winner_side === 'away').length;
        const pips = [];
        for (let i = 1; i <= 9; i++) {
          const f = sorted.find(x => x.frame_number === i);
          if (!f) pips.push(null);
          else if (f.winner_side === 'home') pips.push('H');
          else if (f.winner_side === 'away') pips.push('A');
          else pips.push('live');
        }
        return {
          home: m.home_team?.name ?? '?',
          away: m.away_team?.name ?? '?',
          homeScore,
          awayScore,
          frames: pips,
          status: `FRAME ${m.current_frame ?? sorted.length + 1}`,
        };
      });

      setMatches(built);
      setLoading(false);
    }

    fetchLive();

    // Subscribe to any frame change and refetch.
    // (Coarse-grained refetch is simplest and correct; fine-grained diffs can come later.)
    const channel = supabase
      .channel('public:frames')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'frames' }, fetchLive)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, fetchLive)
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  return { matches, loading };
}
