import { useState } from 'react';
import { Search } from 'lucide-react';
import { usePlayerLeaders } from '../../hooks/usePlayerLeaders';
import { PageHeader, Card } from '../../components/ui/primitives.jsx';

const DIVS = ['d1','d2','d3','d4','d5'];

export default function Players() {
  const [division, setDivision] = useState('d1');
  const [query, setQuery] = useState('');
  const { leaders } = usePlayerLeaders(division, 20);

  const filtered = query
    ? leaders.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.team.toLowerCase().includes(query.toLowerCase()))
    : leaders;

  return (
    <div className="mx-auto w-full max-w-[1000px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Players" subtitle="Career hub · singles win rate" />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by name or team"
            className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </div>
        <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs">
          {DIVS.map(d => (
            <button
              key={d}
              onClick={() => setDivision(d)}
              className={`rounded-md px-3 py-1.5 font-medium ${division === d ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
            >
              {d.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <div className="divide-y divide-gray-100">
          {filtered.map(p => (
            <div key={p.rank} className="flex items-center gap-3 px-5 py-3">
              <div className="w-5 tabular text-sm text-gray-400">{p.rank}</div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-700">{p.initials}</div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-gray-900">{p.name}</div>
                <div className="truncate text-xs text-gray-500">{p.team} · {p.frames} frames</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${p.pct}%` }} />
                </div>
                <div className="w-10 text-right tabular text-sm font-semibold text-gray-900">{p.pct}%</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
