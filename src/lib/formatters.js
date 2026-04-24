// =============================================================
// Formatters — date, money, frame-diff helpers
// =============================================================

export function initialsFromName(fullName) {
  if (!fullName) return '??';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function frameDiffDisplay(diff) {
  if (diff == null) return '0';
  if (diff > 0) return `+${diff}`;
  return String(diff);
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function formatDayShort(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
}

export function formatPence(pence) {
  if (pence == null) return '—';
  const n = (pence / 100).toFixed(2);
  return `£${n}`;
}

export function shortFormString(resultsArray) {
  // accepts array like ['W','W','L','W','W'] and returns 'WWLWW'
  if (!Array.isArray(resultsArray)) return '-----';
  return resultsArray.slice(-5).map(r => r || '-').join('').padStart(5, '-');
}
