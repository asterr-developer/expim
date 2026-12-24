import { titles } from './views.js';
export const base = {
  view: 'overview',
  tab: 'sale',
  from: '2026-12-01',
  to: '2026-12-07',
  product: '',
  channel: '',
  path: [],
};
export const iso = (x) =>
  /^\d{4}-\d{2}-\d{2}$/.test(x) &&
  Number(x.slice(0, 4)) >= 1 &&
  !Number.isNaN(Date.parse(x + 'T00:00:00Z')) &&
  new Date(x + 'T00:00:00Z').toISOString().slice(0, 10) === x;
export function read() {
  const p = new URLSearchParams(location.hash.slice(1)),
    v = p.get('view'),
    n = {
      ...base,
      view: Object.hasOwn(titles, v) ? v : 'overview',
      tab: p.get('tab') === 'receipt' ? 'receipt' : 'sale',
      path: (p.get('open') || '')
        .split('~')
        .filter((t) => /^[a-z0-9_:]+$/.test(t))
        .slice(0, 16),
    };
  for (const k of ['from', 'to']) if (iso(p.get(k) || '')) n[k] = p.get(k);
  if (n.from > n.to) n.to = n.from;
  for (const k of ['product', 'channel']) if (/^\d{1,10}$/.test(p.get(k) || '')) n[k] = p.get(k);
  return n;
}
export function url(n) {
  let p = new URLSearchParams({ view: n.view, from: n.from, to: n.to });
  if (n.view === 'operations') p.set('tab', n.tab);
  for (let x of ['product', 'channel']) if (n[x]) p.set(x, n[x]);
  if (n.path.length) p.set('open', n.path.join('~'));
  return '#' + p;
}
