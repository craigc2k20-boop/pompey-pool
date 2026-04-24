// =============================================================
// Overview — public home screen.
// Mirrors the screenshot layout exactly, using Supabase-backed hooks
// with mock-data fallback when Supabase isn't configured.
// =============================================================

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Sparkles } from 'lucide-react';
import { useStandings } from '../../hooks/useStandings';
import { useFixtures } from '../../hooks/useFixtures';
import { usePlayerLeaders } from '../../hooks/usePlayerLeaders';
import { useLiveMatches } from '../../hooks/useLiveMatches';
import { useAuth } from '../../hooks/useAuth';
import { FormPill, FramePip, CupTag, StatCard } from '../../components/ui/primitives.jsx';

const DIVISIONS_WINTER = [
  { id: 'd1', label: 'D1' }, { id: 'd2', label: 'D2' },
  { id: 'd3', label: 'D3' }, { id: 'd4', label: 'D4' }, { id: 'd5', label: 'D5' },
];
const DIVISIONS_SUMMER = [
  { id: 'd1', label: 'Group A' }, { id: 'd2', label: 'Group B' },
  { id: 'd3', label: 'Group C' }, { id: 'd4', label: 'Group D' }, { id: 'd5', label: 'Group E' },
];

export default function Overview({ season = 'winter' }) {
  const isWinter = season === 'winter';
  const divisions = isWinter ? DIVISIONS_WINTER : DIVISIONS_SUMMER;
  const [division, setDivision] = useState('d1');
  const { isAuthed } = useAuth();

  const { rows: standings } = useStandings(season, division);
  const { fixtures, postponed } = useFixtures();
  const { leaders } = usePlayerLeaders(division);
  const { matches: liveMatches } = useLiveMatches();

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col px-4 pb-28 pt-5 sm:px-6 lg:min-h-0 lg:flex-1 lg:gap-4 lg:overflow-hidden lg:px-8 lg:pb-6 lg:pt-6">

      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 lg:mb-0 lg:shrink-0 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div>
          <h1 className="font-display text-[30px] leading-none tracking-tight text-gray-900 lg:text-[34px]">Overview</h1>
          <p className="mt-2 text-[13px] text-gray-500">
            {isWinter ? 'Winter 2025' : 'Summer 2025'} · Week 9 · Synced Wed 22 Apr, 21:47
          </p>
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search teams, players..."
              className="h-10 w-72 rounded-xl border border-gray-200 bg-white pl-9 pr-14 text-sm placeholder:text-gray-400 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">⌘K</kbd>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:mb-0 lg:shrink-0 lg:gap-4">
        <StatCard eyebrow="Next match night" headline="Wed 29" sub="Game 19 · 12 fixtures" />
        <StatCard eyebrow="Golden cues" headline="12" sub="clearances this season" accent />
        <StatCard eyebrow="Finals this month" headline="4" sub="Ladies, Doubles, Cup, Shield" />
      </div>

      {/* Content grid */}
      <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2.1fr)_minmax(0,2fr)] lg:grid-rows-2 lg:gap-4">

        <div className="order-1 lg:order-none lg:col-start-2 lg:row-start-1 lg:min-h-0">
          <LiveResultsCard matches={liveMatches} />
        </div>

        <div className="order-2 lg:order-none lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:min-h-0">
          <StandingsCard
            standings={standings}
            divisions={divisions}
            division={division}
            setDivision={setDivision}
            isWinter={isWinter}
          />
        </div>

        <div className="order-3 lg:order-none lg:col-start-2 lg:row-start-2 lg:min-h-0">
          <FixturesCard fixtures={fixtures} postponed={postponed} />
        </div>

        <div className="order-4 lg:order-none lg:col-start-3 lg:row-start-1 lg:row-span-2 lg:min-h-0">
          <PlayerLeadersCard leaders={leaders} isWinter={isWinter} />
        </div>
      </div>

      {/* Mobile sticky Report button */}
      {isAuthed && (
        <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 p-3 backdrop-blur lg:hidden">
          <Link
            to="/captain/scorecard"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-[15px] font-semibold text-white shadow-sm"
          >
            Report results
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

function StandingsCard({ standings, divisions, division, setDivision, isWinter }) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex shrink-0 items-end justify-between gap-3 px-5 pt-4 pb-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-gray-900">Standings</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            {divisions.find(d => d.id === division)?.label} · {isWinter ? 'after Game 8' : 'Group stage'}
          </p>
        </div>
        <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-medium">
          {divisions.map(d => (
            <button
              key={d.id}
              onClick={() => setDivision(d.id)}
              className={`rounded-md px-2.5 py-1 transition ${
                division === d.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 z-10 bg-white">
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
            {standings.map(row => (
              <tr key={row.rank} className={`hover:bg-gray-50 ${row.mine ? 'bg-emerald-50/40' : ''}`}>
                <td className="py-2.5 pl-5 pr-2">
                  <div className="flex items-center gap-2">
                    {isWinter && row.promo && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                    {isWinter && row.releg && <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />}
                    <span className="tabular font-medium text-gray-500">{row.rank}</span>
                  </div>
                </td>
                <td className="py-2.5 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{row.team}</span>
                    {row.mine && <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">YOU</span>}
                  </div>
                </td>
                <td className="py-2.5 pr-2 text-right tabular text-gray-600">{row.p}</td>
                <td className="py-2.5 pr-2 text-right tabular text-gray-600">{row.w}</td>
                <td className="py-2.5 pr-2 text-right tabular text-gray-600">{row.l}</td>
                <td className={`py-2.5 pr-2 text-right tabular font-medium ${
                  row.fd?.startsWith('+') ? 'text-emerald-700' : row.fd?.startsWith('-') ? 'text-rose-600' : 'text-gray-600'
                }`}>{row.fd}</td>
                <td className="py-2.5 pr-4 text-right tabular font-semibold text-gray-900">{row.pts}</td>
                <td className="py-2.5 pr-5">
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
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-gray-50/60 px-5 py-2.5 text-xs">
        {isWinter ? (
          <div className="flex gap-4">
            <span className="inline-flex items-center gap-1.5 text-gray-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Promotion</span>
            <span className="inline-flex items-center gap-1.5 text-gray-600"><span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> Relegation</span>
          </div>
        ) : (
          <div className="flex gap-2 text-gray-600"><CupTag cup="Super Cup" /> <CupTag cup="Plate" /> <CupTag cup="Shield" /></div>
        )}
        <span className="text-gray-400">Tie-break: H2H · Frame diff</span>
      </div>
    </div>
  );
}

function FixturesCard({ fixtures, postponed }) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex shrink-0 items-end justify-between px-5 pt-4 pb-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-gray-900">Next fixtures</h2>
          <p className="mt-0.5 text-xs text-gray-500">Week commencing 27 April</p>
        </div>
        <Link to="/fixtures" className="inline-flex items-center gap-0.5 text-[13px] font-medium text-emerald-700">
          Full fixtures <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="divide-y divide-gray-100">
          {fixtures.map((f, i) => (
            <div key={i} className="flex items-start gap-4 px-5 py-3">
              <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-gray-50 py-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{f.day}</div>
                <div className="font-display text-[22px] leading-none text-gray-900">{f.date}</div>
                <div className="mt-0.5 text-[10px] text-gray-500">{f.month}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium text-gray-900">
                  {f.away ? `${f.home} v ${f.away}` : f.home}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    f.tag === 'Comp' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                  }`}>{f.tag}</span>
                  <span>{f.time}</span> <span>·</span> <span className="truncate">{f.venue}</span>
                </div>
              </div>
            </div>
          ))}
          {postponed && (
            <div className="p-3">
              <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/60 p-3">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Postponed</div>
                <div className="text-[13px] text-gray-700">{postponed.week} · {postponed.home} v {postponed.away}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PlayerLeadersCard({ leaders, isWinter }) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex shrink-0 items-end justify-between px-5 pt-4 pb-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-gray-900">Player leaders</h2>
          <p className="mt-0.5 text-xs text-gray-500">Singles · {isWinter ? 'Division 1' : 'Group A'} · this season</p>
        </div>
        <Link to="/players" className="inline-flex items-center gap-0.5 text-[13px] font-medium text-emerald-700">
          All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="divide-y divide-gray-100">
          {leaders.map(p => (
            <div key={p.rank} className="flex items-center gap-3 px-5 py-2.5">
              <div className="w-4 tabular text-sm text-gray-400">{p.rank}</div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-[11px] font-semibold text-gray-700">{p.initials}</div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium text-gray-900">{p.name}</div>
                <div className="truncate text-xs text-gray-500">{p.team} · {p.frames} frames</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-gray-100 xl:block">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${p.pct}%` }} />
                </div>
                <div className="tabular text-sm font-semibold text-gray-900">{p.pct}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LiveResultsCard({ matches }) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex shrink-0 items-end justify-between px-5 pt-4 pb-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-600 ring-1 ring-inset ring-rose-200">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
              </span>
              Live
            </span>
            <h2 className="text-[17px] font-semibold tracking-tight text-gray-900">Results</h2>
          </div>
          <p className="text-xs text-gray-500">{matches.length} matches in play · frame-by-frame</p>
        </div>
        <Link to="/results" className="inline-flex items-center gap-0.5 text-[13px] font-medium text-emerald-700">
          All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="divide-y divide-gray-100">
          {matches.map((m, i) => (
            <div key={i} className="px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1 text-right text-[14px] font-medium text-gray-900">
                  <div className="truncate">{m.home}</div>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-gray-900 px-2 py-1 font-display text-white">
                  <span className="tabular text-sm">{m.homeScore}</span>
                  <span className="text-gray-500">·</span>
                  <span className="tabular text-sm">{m.awayScore}</span>
                </div>
                <div className="min-w-0 flex-1 text-[14px] font-medium text-gray-900">
                  <div className="truncate">{m.away}</div>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5">
                {Array.from({ length: 9 }).map((_, idx) => <FramePip key={idx} state={m.frames?.[idx]} />)}
              </div>
              <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                {m.status?.includes('BLACK') && <Sparkles className="h-3 w-3 text-amber-500" />}
                {m.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
