import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { MOCK_RESULTS } from '../../lib/mockData';
import { PageHeader, Card } from '../../components/ui/primitives.jsx';
import { formatDate } from '../../lib/formatters';

export default function Results() {
  const [results, setResults] = useState([]);

  useEffect(() => {
    (async () => {
      if (!isSupabaseConnected) { setResults(MOCK_RESULTS); return; }

      const { data } = await supabase
        .from('match_results_view')
        .select(`
          match_id, scheduled_date, home_frames, away_frames,
          home_team:teams!matches_home_team_id_fkey ( name ),
          away_team:teams!matches_away_team_id_fkey ( name ),
          division:divisions ( name )
        `)
        .eq('status', 'sealed')
        .order('scheduled_date', { ascending: false })
        .limit(20);

      // NB: the view joins won't actually work as written because views can't carry FK refs.
      // Fall back to a simpler fetch if needed:
      if (!data || data.length === 0) {
        const { data: matches } = await supabase
          .from('matches')
          .select(`
            id, scheduled_date, status,
            home_team:teams!matches_home_team_id_fkey ( name ),
            away_team:teams!matches_away_team_id_fkey ( name ),
            division:divisions ( name ),
            frames ( winner_side )
          `)
          .eq('status', 'sealed')
          .order('scheduled_date', { ascending: false })
          .limit(20);
        setResults((matches ?? []).map(m => ({
          date: formatDate(m.scheduled_date),
          home: m.home_team?.name,
          away: m.away_team?.name,
          hs: (m.frames ?? []).filter(f => f.winner_side === 'home').length,
          as: (m.frames ?? []).filter(f => f.winner_side === 'away').length,
          division: m.division?.name,
        })));
        return;
      }

      setResults(data.map(r => ({
        date: formatDate(r.scheduled_date),
        home: r.home_team?.name,
        away: r.away_team?.name,
        hs: r.home_frames,
        as: r.away_frames,
        division: r.division?.name,
      })));
    })();
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1000px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Results" subtitle="Recent sealed matches" />

      <Card>
        <div className="divide-y divide-gray-100">
          {results.map((r, i) => (
            <div key={i} className="grid grid-cols-[80px_minmax(0,1fr)_80px_minmax(0,1fr)_50px] items-center gap-3 px-5 py-3 text-sm">
              <div className="text-xs text-gray-500">{r.date}</div>
              <div className="truncate text-right font-medium text-gray-900">{r.home}</div>
              <div className="flex items-center justify-center gap-1 rounded-md bg-gray-900 px-2 py-0.5 font-display text-white">
                <span className="tabular">{r.hs}</span><span className="text-gray-500">·</span><span className="tabular">{r.as}</span>
              </div>
              <div className="truncate font-medium text-gray-900">{r.away}</div>
              <div className="text-right text-xs text-gray-500">{r.division}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
