import { useEffect, useState } from 'react';
import { supabase, isSupabaseConnected } from '../../lib/supabase';
import { PageHeader, Card, EmptyState } from '../../components/ui/primitives.jsx';
import { formatPence } from '../../lib/formatters';
import { CreditCard } from 'lucide-react';

export default function Treasury() {
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    (async () => {
      if (!isSupabaseConnected) {
        setTeams([
          { name: 'Mermaid B',         owed: 0 },
          { name: 'Eastfield Hotel A', owed: 2500 },
          { name: 'Mermaid A',         owed: 0 },
          { name: 'Mother Shipton B',  owed: 7500, locked: true },
          { name: 'Lord Chichester',   owed: 5000, locked: true },
        ]);
        return;
      }
      const { data } = await supabase
        .from('teams')
        .select('id, name, balance_pence, is_locked')
        .order('balance_pence', { ascending: false });
      setTeams((data ?? []).map(t => ({ name: t.name, owed: t.balance_pence, locked: t.is_locked })));
    })();
  }, []);

  const totalOwed = teams.reduce((s, t) => s + (t.owed > 0 ? t.owed : 0), 0);

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader title="Treasury" subtitle="Balances, payments, and fines" />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <div className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Outstanding</div>
            <div className="mt-2 font-display text-[28px] text-rose-600">{formatPence(totalOwed)}</div>
            <div className="mt-1 text-xs text-gray-500">across {teams.filter(t => t.owed > 0).length} teams</div>
          </div>
        </Card>
        <Card>
          <div className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Paid up</div>
            <div className="mt-2 font-display text-[28px] text-emerald-700">{teams.filter(t => t.owed === 0).length}</div>
            <div className="mt-1 text-xs text-gray-500">teams</div>
          </div>
        </Card>
        <Card>
          <div className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Locked</div>
            <div className="mt-2 font-display text-[28px] text-amber-700">{teams.filter(t => t.locked).length}</div>
            <div className="mt-1 text-xs text-gray-500">cannot submit scorecards</div>
          </div>
        </Card>
      </div>

      <Card title="Team balances">
        {teams.length === 0 ? (
          <div className="p-8"><EmptyState icon={CreditCard} title="No teams yet" body="Teams will appear once the season is set up." /></div>
        ) : (
          <div className="divide-y divide-gray-100">
            {teams.map((t, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="font-medium text-gray-900">{t.name}</div>
                  {t.locked && <div className="text-xs text-rose-600">Submission lock active</div>}
                </div>
                <div className={`tabular font-semibold ${t.owed > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {t.owed > 0 ? `${formatPence(t.owed)} owed` : 'Paid up'}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
