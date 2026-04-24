import { Link } from 'react-router-dom';
import { ShieldCheck, Calendar, CreditCard, Archive, Bell, AlertCircle, Users, FileSpreadsheet, ArrowRight, Mail } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/primitives.jsx';

export default function AdminDashboard() {
  const tools = [
    { to: '/admin/invites',  icon: Mail,           title: 'Invites',            body: 'Pre-register captain & vice-captain emails' },
    { to: '/admin/fixtures', icon: Calendar,       title: 'Fixture Generator',  body: 'Round Robin + venue clash detection' },
    { to: '/admin/treasury', icon: CreditCard,     title: 'Treasury',           body: 'Balances, payments, fines' },
    { to: '#',               icon: AlertCircle,    title: 'Conflict Resolver',  body: 'Side-by-side scorecard editor', todo: true },
    { to: '#',               icon: Users,          title: 'Transfers',          body: 'Approve pending player moves', todo: true },
    { to: '#',               icon: Bell,           title: 'Broadcast Messenger',body: 'Send alerts to all captains', todo: true },
    { to: '#',               icon: FileSpreadsheet,title: 'CSV Mass Export',    body: 'Data backup', todo: true },
    { to: '#',               icon: Archive,        title: 'Season Seal',        body: 'Archive current season', todo: true },
  ];

  return (
    <div className="mx-auto w-full max-w-[1200px] overflow-y-auto px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
      <PageHeader
        title="Control Tower"
        subtitle="God mode · admin-only operations"
        right={
          <div className="flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-700 ring-1 ring-inset ring-rose-200">
            <ShieldCheck className="h-3 w-3" /> Admin
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tools.map(t => (
          <Card key={t.title}>
            <Link to={t.to} className="flex items-start gap-3 p-5 hover:bg-gray-50">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-white">
                <t.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="font-display text-[17px] leading-tight text-gray-900">{t.title}</div>
                  {t.todo && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">WIP</span>}
                </div>
                <div className="mt-1 text-xs text-gray-500">{t.body}</div>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 text-gray-400" />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
