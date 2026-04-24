import { Trophy } from 'lucide-react';
import { MOCK_COMPETITIONS } from '../../lib/mockData';
import { PageHeader, Card, CupTag } from '../../components/ui/primitives.jsx';

export default function Competitions() {
  return (
    <div className="mx-auto w-full max-w-[1000px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Competitions" subtitle="Cups, Plate, Shield and individual events" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {MOCK_COMPETITIONS.map((c, i) => (
          <Card key={i}>
            <div className="flex items-start gap-3 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[18px] leading-tight text-gray-900">{c.name}</div>
                <div className="mt-0.5 text-xs text-gray-500">{c.type} · {c.entrants} entrants</div>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <CupTag cup={c.stage === 'Final' ? 'Super Cup' : c.stage === 'Open' ? 'Shield' : 'Plate'} />
                  <span className="text-gray-500">· {c.date}</span>
                  <span className="text-gray-500">· {c.venue}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
