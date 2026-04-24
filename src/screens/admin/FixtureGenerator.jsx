import { useState } from 'react';
import { Calendar, AlertTriangle, PlayCircle } from 'lucide-react';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { PageHeader, Card } from '../../components/ui/primitives.jsx';

export default function FixtureGenerator() {
  const [running, setRunning] = useState(false);
  const [preview, setPreview] = useState(null);
  const [clashes, setClashes] = useState([]);
  const [error, setError] = useState(null);

  async function run() {
    setRunning(true);
    setError(null);

    if (!isSupabaseConnected) {
      // Static preview so you can see the flow without a DB
      setTimeout(() => {
        setPreview([
          { week: 1, home: 'Mermaid B',        away: 'Eastfield Hotel A', venue: 'Mermaid' },
          { week: 1, home: 'Mermaid A',        away: 'Mother Shipton B',  venue: 'Mermaid' },
          { week: 1, home: 'Harvest Home B',   away: 'Admiral Drake A',   venue: 'Harvest Home' },
        ]);
        setClashes(['D1 W1: Venue Mermaid: 2 home matches vs 2 tables (OK, at capacity)']);
        setRunning(false);
      }, 600);
      return;
    }

    try {
      const { data: session } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-fixtures`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.session?.access_token}`,
        },
        body: JSON.stringify({ season_id: 'current' }), // backend resolves 'current' -> active season
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setPreview(json.preview || []);
      setClashes(json.clashes || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Fixture Generator" subtitle="Round Robin with venue clash detection" />

      <Card className="mb-6">
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="font-display text-[18px] text-gray-900">Generate season fixtures</div>
              <p className="mt-1 text-sm text-gray-600">
                Builds a Round Robin schedule across all divisions in the active season, checking that no venue hosts
                more home matches in a single week than its table capacity.
              </p>
            </div>
            <button
              onClick={run}
              disabled={running}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:bg-gray-300"
            >
              <PlayCircle className="h-4 w-4" />
              {running ? 'Running…' : 'Run generator'}
            </button>
          </div>
        </div>
      </Card>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {clashes.length > 0 && (
        <Card title="Clash report" className="mb-5">
          <div className="space-y-2 p-5">
            {clashes.map((c, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                {c}
              </div>
            ))}
          </div>
        </Card>
      )}

      {preview && (
        <Card title="Preview" subtitle={`${preview.length} fixtures generated (showing first 10)`}>
          <div className="scrollbar-thin overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-y border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="py-2 pl-5 pr-4 text-left">Week</th>
                  <th className="py-2 pr-4 text-left">Home</th>
                  <th className="py-2 pr-4 text-left">Away</th>
                  <th className="py-2 pr-5 text-left">Venue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {preview.slice(0, 10).map((f, i) => (
                  <tr key={i}>
                    <td className="py-2.5 pl-5 pr-4 tabular text-gray-600">{f.week}</td>
                    <td className="py-2.5 pr-4 font-medium text-gray-900">{f.home}</td>
                    <td className="py-2.5 pr-4 text-gray-700">{f.away}</td>
                    <td className="py-2.5 pr-5 text-gray-500">{f.venue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-gray-100 p-5">
            <button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800">
              Commit to database
            </button>
            <p className="mt-2 text-xs text-gray-500">
              Commit path not yet wired. See <code>supabase/functions/generate-fixtures/index.ts</code>.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
