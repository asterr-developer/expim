// Presentation only: monetary totals, margins and FIFO are supplied by the API in minor units.
export const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const nf = new Intl.NumberFormat('ru-RU');
export const qty = (x) => nf.format(x);
export function money(x, force = false) {
  if (x == null) return '—';
  const v = BigInt(x),
    abs = v < 0n ? -v : v,
    c = abs % 100n;
  return (
    (v < 0n ? '−' : '') + nf.format(abs / 100n) + (c || force ? ',' + String(c).padStart(2, '0') : '') + ' ₽'
  );
}
export function pct(x, raw = 0) {
  if (x == null) return 'Нет выручки';
  const bp = BigInt(x),
    abs = bp < 0n ? -bp : bp;
  if (bp === 0n && BigInt(raw) !== 0n) return BigInt(raw) < 0n ? '>−0,01%' : '<0,01%';
  return (bp < 0n ? '−' : '') + nf.format(abs / 100n) + ',' + String(abs % 100n).padStart(2, '0') + '%';
}

const df = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
  ds = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
export function date(x, full = false) {
  return (full ? df : ds).format(new Date(x + 'T00:00:00Z')).replace(/\s*г\.$/, '');
}
export function reportDate(value, s) {
  return date(value, s.from.slice(0, 4) !== s.to.slice(0, 4) || value.slice(0, 4) !== s.to.slice(0, 4));
}
export function period(from, to) {
  return from === to
    ? date(to, true)
    : from.slice(0, 7) === to.slice(0, 7)
      ? Number(from.slice(8)) + '–' + date(to, true)
      : date(from, true) + ' — ' + date(to, true);
}
export const fees = { commission: 'Комиссия', logistics: 'Логистика', advertising: 'Реклама' };
export const metrics = {
  revenue_minor: 'Выручка',
  cogs_minor: 'Себестоимость',
  expenses_minor: 'Расходы',
  profit_minor: 'Прибыль',
};
export const neg = (x) => (x < 0 ? ' neg' : '');
export const open = (token, content, cl = '', label = '', key = '') =>
  '<button type="button" class="' +
  cl +
  '" data-open="' +
  esc(token) +
  '" data-key="' +
  esc(key || token) +
  '"' +
  (label ? ' aria-label="' + esc(label) + '"' : '') +
  '>' +
  content +
  '</button>';
export const act = (name, content, cl = 'link', key = name) =>
  '<button type="button" class="' +
  cl +
  '" data-action="' +
  name +
  '" data-key="' +
  esc(key) +
  '">' +
  content +
  '</button>';
export const kv = (k, v) => '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>';
export const item = (token, label, value, key = '') =>
  open(token, '<span>' + label + '</span><span>' + value + '</span>', 'act-row', '', key);
export const note = (s) => '<p class="hint">' + s + '</p>';
export const empty = (title, body) => '<div class="empty"><h3>' + title + '</h3><p>' + body + '</p></div>';
export const titles = { overview: 'Финансовая ведомость', operations: 'Операции', stock: 'Остатки' };
export function heading(s) {
  const p = period(s.from, s.to),
    overview = s.view === 'overview',
    title = overview
      ? esc(p).replace(/ (\d{4})$/, ' <span class="period-year">$1</span>')
      : esc(titles[s.view]),
    label = overview ? 'Изменить период' : esc(p);
  return (
    '<div class="page-path">' +
    (overview ? 'Финансовая ведомость' : 'Управленческий учёт') +
    '</div><div class="title"><h1 tabindex="-1">' +
    title +
    '</h1><div class="period-frame">' +
    open(
      'period',
      '<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg><span>' +
        (overview
          ? '<span class="period-wide">Изменить период</span><span class="period-short">Период</span>'
          : label) +
        '</span>',
      'secondary date-btn',
      'Изменить период · ' + p,
    ) +
    '</div></div>'
  );
}
export function sect(id, title, content, trailing = '') {
  return (
    '<section id="' +
    id +
    '" class="section" aria-labelledby="' +
    id +
    '-title"><div class="sect-head"><h2 tabindex="-1" id="' +
    id +
    '-title">' +
    title +
    '</h2>' +
    trailing +
    '</div>' +
    content +
    '</section>'
  );
}
export function table(label, cols, rows, cl = '') {
  return (
    '<div class="desktop table-wrap"><table aria-label="' +
    esc(label) +
    '" class="' +
    cl +
    '"><thead><tr>' +
    cols.map(([x, c]) => '<th scope="col" class="' + (c || '') + '">' + x + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows
      .map(
        (r) =>
          '<tr' +
          (r.cl ? ' class="' + r.cl + '"' : '') +
          '>' +
          r.cells.map((c, i) => '<td class="' + (cols[i][1] || '') + '">' + c + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table></div>'
  );
}
export const mobileHead = (l, r) => '<div class="mhead"><span>' + l + '</span><span>' + r + '</span></div>';
export const small = (s) => '<span class="small">' + s + '</span>';
export function brand(name, code) {
  const key = code ?? { Ozon: 'ozon', Wildberries: 'wb' }[name];
  if (key !== 'ozon' && key !== 'wb') return esc(name);
  const oz = key === 'ozon';
  return (
    '<span class="brand ' +
    (oz ? 'oz' : 'wb') +
    '"><img alt="" src="./assets/' +
    (oz ? 'ozon.png' : 'wb.ico') +
    '">' +
    esc(name) +
    '</span>'
  );
}
// Amounts are canonical, unsigned observations except for the actual financial outcome.
export const tone = (n) => 'fin-outcome ' + (n < 0 ? 'minus' : n > 0 ? 'plus' : 'fin-zero');
export function colored(value, role = 1) {
  const cl = role < 0 && Number(value) !== 0 ? 'fin-deduction' : role === 0 ? 'fin-observation' : tone(value);
  return '<span class="' + cl + '">' + money(value) + '</span>';
}
export function margin(a) {
  return a.margin_bp == null
    ? '<span class="neutral">Нет выручки</span>'
    : '<span class="' + tone(a.profit_minor) + '">' + pct(a.margin_bp, a.profit_minor) + '</span>';
}
