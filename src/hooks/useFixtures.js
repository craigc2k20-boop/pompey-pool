// =============================================================
// useFixtures — upcoming matches in the next N days
// =============================================================

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../lib/supabase';
import { MOCK_FIXTURES, MOCK_POSTPONED } from '../lib/mockData';
import { formatDayShort } from '../lib/formatters';

export function useFixtures(days = 14) {
  const [fixtures, setFixtures] = useState([]);
  const [postponed, setPostponed] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isSupabaseConnected) {
        setFixtures(MOCK_FIXTURES);
        setPostponed(MOCK_POSTPONED);
        setLoading(false);
        return;
      }

      const today = new Date().toISOString().slice(0, 10);
      const horizon = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

      const { data } = await supabase
        .from('matches')
        .select(`
          id, scheduled_date, status,
          division:divisions ( name ),
          home_team:teams!matches_home_team_id_fkey ( name ),
          away_team:teams!matches_away_team_id_fkey ( name ),
          venue:venues ( name )
        `)
        .gte('scheduled_date', today)
        .lte('scheduled_date', horizon)
        .eq('status', 'scheduled')
        .order('scheduled_date', { ascending: true })
        .limit(10);

      if (cancelled) return;

      const built = (data ?? []).map(m => {
        const d = new Date(m.scheduled_date);
        return {
          day: formatDayShort(m.scheduled_date),
          date: String(d.getDate()).padStart(2, '0'),
          month: d.toLocaleDateString('en-GB', { month: 'short' }),
          home: m.home_team?.name ?? '?',
          away: m.away_team?.name ?? '?',
          tag: m.division?.name ?? '?',
          time: '19:30',
          venue: m.venue?.name ?? 'home venue',
        };
      });

      setFixtures(built);
      setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [days]);

  return { fixtures, postponed, loading };
}
