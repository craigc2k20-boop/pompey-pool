import { useFixtures } from '../../hooks/useFixtures';
import { PageHeader, Card, EmptyState } from '../../components/ui/primitives.jsx';
import { Calendar } from 'lucide-react';

export default function Fixtures() {
  const { fixtures, postponed, loading } = useFixtures(30);

  return (
    <div className="mx-auto w-full max-w-[1000px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader
        title="Fixtures"
        subtitle="Upcoming matches across all divisions"
      />

      {loading ? (
        <div className="text-sm text-gray-400">Loading…</div>
      ) : fixtures.length === 0 ? (
        <EmptyState icon={Calendar} title="No upcoming fixtures" body="Check back after the next admin scheduling run." />
      ) : (
        <Card>
          <div className="divide-y divide-gray-100">
            {fixtures.map((f, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-gray-50 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{f.day}</div>
                  <div className="font-display text-[22px] leading-none text-gray-900">{f.date}</div>
                  <div className="mt-0.5 text-[10px] text-gray-500">{f.month}</div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-medium text-gray-900">
                    {f.away ? `${f.home} v ${f.away}` : f.home}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      f.tag === 'Comp' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                    }`}>{f.tag}</span>
                    <span>{f.time}</span> <span>·</span> <span>{f.venue}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {postponed && (
        <Card title="Postponed" className="mt-6">
          <div className="p-5">
            <div className="text-sm text-gray-700">{postponed.week} · {postponed.home} v {postponed.away}</div>
          </div>
        </Card>
      )}
    </div>
  );
}
