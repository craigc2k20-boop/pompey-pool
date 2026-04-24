import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { MOCK_VENUES } from '../../lib/mockData';
import { PageHeader, Card } from '../../components/ui/primitives.jsx';

export default function Venues() {
  const [venues, setVenues] = useState([]);

  useEffect(() => {
    (async () => {
      if (!isSupabaseConnected) { setVenues(MOCK_VENUES); return; }
      const { data } = await supabase
        .from('venues')
        .select(`id, name, address, table_count, teams ( name )`);
      setVenues((data ?? []).map(v => ({
        name: v.name,
        address: v.address,
        tables: v.table_count,
        teams: (v.teams ?? []).map(t => t.name),
      })));
    })();
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Venues" subtitle="Host pubs and their table capacity" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {venues.map((v, i) => (
          <Card key={i}>
            <div className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[18px] leading-tight text-gray-900">{v.name}</div>
                  <div className="mt-0.5 text-xs text-gray-500">{v.address}</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-gray-500">
                {v.tables} {v.tables === 1 ? 'table' : 'tables'} · {v.teams?.length || 0} resident teams
              </div>
              {v.teams?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {v.teams.map((t, j) => (
                    <span key={j} className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">{t}</span>
                  ))}
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
