import { PageHeader, Card, EmptyState } from '../../components/ui/primitives.jsx';
import { Archive } from 'lucide-react';

export default function ArchivePage() {
  const archivedSeasons = [
    { year: 2024, type: 'Winter', champion: 'Mermaid B', divisions: 5 },
    { year: 2024, type: 'Summer', champion: 'Kingston Cross', divisions: 5 },
    { year: 2023, type: 'Winter', champion: 'Shepherds Crook', divisions: 4 },
  ];

  return (
    <div className="mx-auto w-full max-w-[1000px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Archive" subtitle="Historical vault · previous seasons" />

      {archivedSeasons.length === 0 ? (
        <EmptyState icon={Archive} title="No archived seasons yet" body="Seasons appear here after Admin runs Season Seal." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {archivedSeasons.map((s, i) => (
            <Card key={i}>
              <div className="p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{s.type} {s.year}</div>
                <div className="mt-1 font-display text-[22px] text-gray-900">🏆 {s.champion}</div>
                <div className="mt-2 text-xs text-gray-500">{s.divisions} divisions</div>
                <button className="mt-4 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200">
                  View season
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
