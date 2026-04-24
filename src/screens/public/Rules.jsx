import { PageHeader, Card } from '../../components/ui/primitives.jsx';

export default function Rules() {
  return (
    <div className="mx-auto w-full max-w-[800px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Rules & Constitution" subtitle="Pompey Pool League · Official handbook" />

      <Card title="Match Format">
        <div className="space-y-3 px-5 pb-5 text-sm text-gray-700">
          <p>Each match consists of <b>9 frames</b>: 6 singles (frames 1–6) followed by 3 doubles (frames 7–9).</p>
          <p><b>5-player rule:</b> A team with only 5 available players may nominate an anchor to play again in frame 6.</p>
          <p><b>6+3 phased reporting:</b> All 6 singles must be saved before doubles can be entered on the scorecard.</p>
        </div>
      </Card>

      <Card title="Scoring" className="mt-5">
        <div className="space-y-3 px-5 pb-5 text-sm text-gray-700">
          <p><b>Winter league:</b> 2 points for a win, 1 for a draw, 0 for a loss.</p>
          <p><b>Summer groups:</b> Points equal the number of frames won in each match.</p>
          <p><b>Tie-break hierarchy:</b> Head-to-head first, frame difference second.</p>
        </div>
      </Card>

      <Card title="Roster & Transfers" className="mt-5">
        <div className="space-y-3 px-5 pb-5 text-sm text-gray-700">
          <p><b>48-hour lock:</b> New player registrations are not eligible to play in matches scheduled within 48 hours.</p>
          <p><b>Transfers:</b> Require admin approval. Players may not represent more than one team per season.</p>
        </div>
      </Card>

      <Card title="Conduct & Finance" className="mt-5">
        <div className="space-y-3 px-5 pb-5 text-sm text-gray-700">
          <p>Match fees are settled through the platform via Stripe. Teams with outstanding balances are locked from submitting results.</p>
          <p>Blacklisted players cannot be registered by any team until the ban is lifted by the committee.</p>
        </div>
      </Card>
    </div>
  );
}
