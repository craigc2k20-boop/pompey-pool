import { useState } from 'react';
import { useStandings } from '../../hooks/useStandings';
import { FormPill, CupTag, PageHeader, Card } from '../../components/ui/primitives.jsx';

const DIVS = [
  { id: 'd1', label: 'Division 1' },
  { id: 'd2', label: 'Division 2' },
  { id: 'd3', label: 'Division 3' },
  { id: 'd4', label: 'Division 4' },
  { id: 'd5', label: 'Division 5' },
];

export default function Divisions({ season = 'winter' }) {
  const [division, setDivision] = useState('d1');
  const { rows } = useStandings(season, division);
  const isWinter = season === 'winter';

  return (
    <div className="mx-auto w-full max-w-[1240px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader
        title="Divisions"
        subtitle={`${isWinter ? 'Winter' : 'Summer'} 2025 · Full tier-by-tier standings`}
      />

      <div className="mb-6 flex gap-1 rounded-lg bg-gray-100 p-1 text-sm">
        {DIVS.map(d => (
          <button
            key={d.id}
            onClick={() => setDivision(d.id)}
            className={`flex-1 rounded-md py-2 font-medium transition ${
              division === d.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <Card title={DIVS.find(d => d.id === division)?.label} subtitle={`${rows.length} teams`}>
        <div className="scrollbar-thin overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-y border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="py-2 pl-5 pr-2 text-left">#</th>
                <th className="py-2 pr-4 text-left">Team</th>
                <th className="py-2 pr-2 text-right">P</th>
                <th className="py-2 pr-2 text-right">W</th>
                <th className="py-2 pr-2 text-right">L</th>
                <th className="py-2 pr-2 text-right">FD</th>
                <th className="py-2 pr-4 text-right">Pts</th>
                <th className="py-2 pr-5 text-left">{isWinter ? 'Form' : 'Funnel'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map(row => (
                <tr key={row.rank}>
                  <td className="py-3 pl-5 pr-2">
                    <div className="flex items-center gap-2">
                      {isWinter && row.promo && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                      {isWinter && row.releg && <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />}
                      <span className="tabular text-gray-500">{row.rank}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-medium text-gray-900">{row.team}</td>
                  <td className="py-3 pr-2 text-right tabular text-gray-600">{row.p}</td>
                  <td className="py-3 pr-2 text-right tabular text-gray-600">{row.w}</td>
                  <td className="py-3 pr-2 text-right tabular text-gray-600">{row.l}</td>
                  <td className={`py-3 pr-2 text-right tabular font-medium ${
                    row.fd?.startsWith('+') ? 'text-emerald-700' : row.fd?.startsWith('-') ? 'text-rose-600' : 'text-gray-600'
                  }`}>{row.fd}</td>
                  <td className="py-3 pr-4 text-right tabular font-semibold text-gray-900">{row.pts}</td>
                  <td className="py-3 pr-5">
                    {isWinter
                      ? <div className="flex gap-1">{(row.form || '').split('').map((c, i) => <FormPill key={i} result={c} />)}</div>
                      : <CupTag cup={row.cup} />
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
