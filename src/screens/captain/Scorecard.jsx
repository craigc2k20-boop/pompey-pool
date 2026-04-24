import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/primitives.jsx';

// NOTE ON IMPLEMENTATION STATUS:
// This screen renders the full 6+3 phased UI from the V14/V15 blueprint with
// local state only. The submit path to Supabase is stubbed with a TODO.
// To complete:
//   1. Load the match + lineup via matchId
//   2. On each frame save, INSERT/UPDATE a row in the `frames` table
//   3. Use Supabase Realtime to pull the opponent's reported side for conflict detection
//   4. The 6+3 lock should be enforced server-side via a trigger (see 002_rls_policies.sql notes)

export default function Scorecard() {
  const { matchId } = useParams();
  const [frames, setFrames] = useState(() =>
    Array.from({ length: 9 }, (_, i) => ({
      number: i + 1,
      isDoubles: i >= 6,
      winner: null,    // 'home' | 'away' | null
      saved: false,
      conflict: false, // would be true if opponent's report disagrees
    }))
  );

  const singlesSaved = frames.slice(0, 6).every(f => f.saved);
  const doublesUnlocked = singlesSaved;
  const allDone = frames.every(f => f.saved);
  const homeScore = frames.filter(f => f.winner === 'home').length;
  const awayScore = frames.filter(f => f.winner === 'away').length;

  const setWinner = (idx, winner) => {
    setFrames(prev => prev.map((f, i) => i === idx ? { ...f, winner } : f));
  };
  const saveFrame = (idx) => {
    setFrames(prev => prev.map((f, i) => i === idx ? { ...f, saved: true } : f));
    // TODO: insert into supabase frames table
  };

  return (
    <div className="mx-auto w-full max-w-[900px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader
        title="Scorecard"
        subtitle={matchId ? `Match #${matchId.slice(0, 8)}` : 'Mermaid B vs Eastfield Hotel A · D1'}
        right={
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-900 px-3 py-1.5 font-display text-white">
              <span className="tabular text-lg">{homeScore}</span>
              <span className="mx-1 text-gray-500">·</span>
              <span className="tabular text-lg">{awayScore}</span>
            </div>
            <Link to="/captain" className="text-sm text-emerald-700 hover:underline">← Back</Link>
          </div>
        }
      />

      <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
          <div>
            <div className="font-semibold text-emerald-900">6 + 3 phased scorecard</div>
            <div className="mt-0.5 text-emerald-800">
              Singles (frames 1–6) lock first. Doubles (7–9) unlock once all six singles are saved.
            </div>
          </div>
        </div>
      </div>

      {/* SINGLES */}
      <Card title="Singles · Frames 1–6" subtitle={`${frames.slice(0,6).filter(f => f.saved).length} of 6 saved`}>
        <div className="divide-y divide-gray-100">
          {frames.slice(0, 6).map((f, idx) => (
            <FrameRow
              key={f.number}
              frame={f}
              onWinner={(w) => setWinner(idx, w)}
              onSave={() => saveFrame(idx)}
            />
          ))}
        </div>
      </Card>

      {/* DOUBLES */}
      <Card
        title="Doubles · Frames 7–9"
        subtitle={doublesUnlocked ? `${frames.slice(6,9).filter(f => f.saved).length} of 3 saved` : 'Locked until all singles are saved'}
        className="mt-5"
      >
        {!doublesUnlocked ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-gray-400">
            <Lock className="h-4 w-4" />
            Save all singles first
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {frames.slice(6, 9).map((f, i) => {
              const idx = i + 6;
              return (
                <FrameRow
                  key={f.number}
                  frame={f}
                  onWinner={(w) => setWinner(idx, w)}
                  onSave={() => saveFrame(idx)}
                />
              );
            })}
          </div>
        )}
      </Card>

      {/* SUBMIT */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-gray-500">
          Blind lineup is sealed server-side. Conflicts with the opponent's report flag in real time.
        </div>
        <button
          disabled={!allDone}
          className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {allDone ? 'Seal scorecard' : 'Finish all frames to seal'}
        </button>
      </div>
    </div>
  );
}

function FrameRow({ frame, onWinner, onSave }) {
  return (
    <div className="relative flex items-center gap-3 px-5 py-3">
      <div className="w-16 shrink-0">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          Frame {frame.number}
        </div>
        <div className="text-xs text-gray-400">{frame.isDoubles ? 'Doubles' : 'Singles'}</div>
      </div>

      <div className="flex flex-1 gap-2">
        <button
          onClick={() => onWinner('home')}
          disabled={frame.saved}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
            frame.winner === 'home'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
          } disabled:opacity-60`}
        >
          Home won
        </button>
        <button
          onClick={() => onWinner('away')}
          disabled={frame.saved}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
            frame.winner === 'away'
              ? 'border-rose-500 bg-rose-500 text-white'
              : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
          } disabled:opacity-60`}
        >
          Away won
        </button>
      </div>

      {frame.saved ? (
        <div className="flex w-20 items-center justify-end gap-1 text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span className="text-xs font-semibold">Saved</span>
        </div>
      ) : (
        <button
          onClick={onSave}
          disabled={!frame.winner}
          className="w-20 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
        >
          Save
        </button>
      )}

      {frame.conflict && (
        <div className="absolute right-0 top-0 flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] text-rose-700">
          <AlertCircle className="h-3 w-3" /> Conflict
        </div>
      )}
    </div>
  );
}
