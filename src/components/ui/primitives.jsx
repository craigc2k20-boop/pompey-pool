// =============================================================
// Shared UI primitives
// =============================================================

export function FormPill({ result }) {
  const base = 'inline-flex items-center justify-center h-5 w-5 rounded text-[10px] font-semibold tabular-nums';
  if (result === 'W') return <span className={`${base} bg-emerald-500 text-white`}>W</span>;
  if (result === 'L') return <span className={`${base} bg-rose-500 text-white`}>L</span>;
  return <span className={`${base} bg-gray-200 text-gray-400`}>–</span>;
}

export function FramePip({ state }) {
  if (state === 'H')    return <div className="h-2 flex-1 rounded-full bg-emerald-500" />;
  if (state === 'A')    return <div className="h-2 flex-1 rounded-full bg-rose-400" />;
  if (state === 'live') return <div className="h-2 flex-1 rounded-full bg-amber-400 animate-pulse" />;
  return <div className="h-2 flex-1 rounded-full bg-gray-200" />;
}

export function CupTag({ cup }) {
  const map = {
    'Super Cup': 'bg-amber-100 text-amber-800 ring-amber-200',
    'Plate':     'bg-sky-100 text-sky-800 ring-sky-200',
    'Shield':    'bg-gray-100 text-gray-700 ring-gray-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset ${map[cup] || map.Shield}`}>
      {cup}
    </span>
  );
}

export function StatCard({ eyebrow, headline, sub, accent }) {
  return (
    <div className={`rounded-2xl border bg-white p-4 ${accent ? 'border-emerald-100 ring-1 ring-emerald-50' : 'border-gray-200'}`}>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{eyebrow}</div>
      <div className={`mt-1.5 font-display text-[28px] leading-none tracking-tight ${accent ? 'text-emerald-700' : 'text-gray-900'}`}>
        {headline}
      </div>
      <div className="mt-1.5 text-xs text-gray-500">{sub}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white/60 p-10 text-center">
      {Icon && <Icon className="mb-3 h-8 w-8 text-gray-300" />}
      <div className="text-[15px] font-semibold text-gray-700">{title}</div>
      {body && <div className="mt-1 max-w-sm text-[13px] text-gray-500">{body}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, right }) {
  return (
    <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="font-display text-[28px] leading-none tracking-tight text-gray-900 lg:text-[34px]">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-[13px] text-gray-500">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function Card({ title, subtitle, right, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white ${className}`}>
      {(title || right) && (
        <div className="flex items-end justify-between gap-3 px-5 pt-4 pb-3">
          <div>
            {title && <h2 className="text-[17px] font-semibold tracking-tight text-gray-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}
