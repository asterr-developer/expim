import {
  esc,
  qty,
  money,
  pct,
  date,
  reportDate,
  fees,
  neg,
  open,
  act,
  kv,
  note,
  empty,
  sect,
  table,
  small,
  brand,
  tone,
  colored,
  margin,
} from './views.js';
function comparisonNote(rows, pro) {
  if (rows.length < 2) return '';
  if (rows.length > 2) {
    const leader = (k) => {
      const available = rows
        .filter((r) => r[k] != null)
        .sort((x, y) => (BigInt(x[k]) > BigInt(y[k]) ? -1 : BigInt(x[k]) < BigInt(y[k]) ? 1 : 0));
      return available.length > 1 && available[0][k] !== available[1][k] ? esc(available[0].name) : '';
    };
    const a = leader(pro ? 'profit_minor' : 'expenses_minor'),
      b = leader(pro ? 'margin_bp' : 'share_bp');
    const message = [
      a ? (pro ? 'Наибольший финансовый результат: ' : 'Больше расходов в рублях: ') + a : '',
      b ? (pro ? 'Выше маржа: ' : 'Выше доля расходов в выручке: ') + b : '',
    ]
      .filter(Boolean)
      .join('. ');
    return message ? '<p class="comparison-note">' + message + '.</p>' : '';
  }
  const [first, second] = [...rows].sort((a, b) =>
    a.profit_minor > b.profit_minor ? -1 : a.profit_minor < b.profit_minor ? 1 : 0,
  );
  const delta = BigInt(first.profit_minor) - BigInt(second.profit_minor);
  const notes = [];
  if (pro) {
    notes.push(
      !delta
        ? 'Одинаковый результат по обоим товарам.'
        : second.profit_minor < 0
          ? 'У ' + esc(first.name).replace('Товар ', 'товара ') + ' результат на ' + money(delta) + ' лучше.'
          : esc(first.name) + ' приносит на ' + money(delta) + ' больше прибыли.',
    );
  } else if (first.expenses_minor !== second.expenses_minor)
    notes.push(
      'Больше расходов у ' +
        esc(first.expenses_minor > second.expenses_minor ? first.name : second.name) +
        '.',
    );
  const key = pro ? 'margin_bp' : 'share_bp';
  if (first[key] != null && second[key] != null && first[key] !== second[key]) {
    const leader = BigInt(first[key]) > BigInt(second[key]) ? first : second;
    notes.push(
      (pro ? 'Маржа' : 'Доля расходов в выручке') +
        ' выше у ' +
        esc(leader.name).replace('Товар ', 'товара ') +
        '.',
    );
  }
  return notes.length ? '<p class="comparison-note">' + notes.join(' ') + '</p>' : '';
}
function expenseFraction(val, total) {
  if (!total) return null;
  const n = BigInt(val),
    d = BigInt(total);
  const bp = Number((n * 20000n + d) / (2n * d)); // round half up, integer basis points
  const label = bp === 10000 && n < d ? '>99,99%' : pct(bp, val);
  return { label, width: 100 * (val / total) }; // rendering only; amount and label remain exact
}
function groups(d, k) {
  const product = k === 'p',
    entries = d[product ? 'by_product' : 'by_channel'],
    id = product ? 'products' : 'channels',
    title = product ? 'Прибыль по товарам' : 'Финансовый результат по площадкам',
    lead = product ? 'profit_minor' : 'expenses_minor';
  const labels = {
    sold_quantity: 'Продано, шт.',
    revenue_minor: 'Выручка',
    cogs_minor: 'Себестоимость FIFO',
    expenses_minor: 'Расходы',
    profit_minor: 'Прибыль',
    margin_bp: 'Маржа',
    share_bp: '% выручки площадки',
  };
  const standard = [
      'sold_quantity',
      'revenue_minor',
      'cogs_minor',
      'expenses_minor',
      ...(product ? [] : ['share_bp']),
      'profit_minor',
      'margin_bp',
    ],
    stack = product
      ? ['profit_minor', 'margin_bp', 'revenue_minor', 'cogs_minor', 'expenses_minor', 'sold_quantity']
      : [
          'expenses_minor',
          'share_bp',
          'revenue_minor',
          'cogs_minor',
          'profit_minor',
          'margin_bp',
          'sold_quantity',
        ];
  const name = (a) =>
    open(
      'g:' + k + ':' + a.id,
      product ? esc(a.name) : brand(a.name, a.code),
      'rowlink',
      'Показатели: ' + a.name,
    );
  const value = (a, m) =>
    m === 'sold_quantity'
      ? qty(a[m])
      : m === 'margin_bp'
        ? margin(a)
        : m === 'share_bp'
          ? pct(a[m], a.expenses_minor)
          : open(
              'm:' + k + ':' + a.id + ':' + m,
              money(a[m]),
              'cell ' +
                (m === 'profit_minor'
                  ? tone(a[m])
                  : m === 'revenue_minor' || !Number(a[m])
                    ? 'fin-observation'
                    : 'fin-deduction') +
                (m === lead ? ' lead-cell' : ''),
              labels[m] + ', ' + a.name + ', ' + money(a[m]),
            );
  const total = (m) =>
    m === 'sold_quantity'
      ? qty(d.summary[m])
      : m === 'margin_bp'
        ? margin(d.summary)
        : m === 'share_bp'
          ? pct(d.summary[m], d.summary.expenses_minor)
          : colored(d.summary[m], m === 'profit_minor' ? 1 : m === 'revenue_minor' ? 0 : -1);
  const footer =
    '<tfoot><tr><th scope="row">Итого</th>' +
    standard.map((m) => '<td>' + total(m) + '</td>').join('') +
    '</tr></tfoot>';
  const full =
    '<table class="fin-rows" aria-label="' +
    title +
    '"><thead><tr><th scope="col">' +
    (product ? 'Товар' : 'Площадка') +
    '</th>' +
    standard.map((m) => '<th scope="col">' + labels[m] + '</th>').join('') +
    '</tr></thead><tbody>' +
    entries
      .map(
        (a) =>
          '<tr><th scope="row">' +
          name(a) +
          (product ? small(esc(a.sku)) : '') +
          '</th>' +
          standard.map((m) => '<td>' + value(a, m) + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody>' +
    footer +
    '</table>';
  const transpose = entries.length <= 2 && entries.every((a) => a.name.length <= 16),
    wide = entries.some((a) =>
      ['revenue_minor', 'cogs_minor', 'expenses_minor', 'profit_minor'].some(
        (m) => Math.abs(a[m]) >= 1000000000,
      ),
    );
  const grids = transpose && !wide ? [entries] : entries.map((a) => [a]);
  const summary =
    '<details class="compact-total" data-expand="totals-' +
    k +
    '"><summary>Итого · прибыль <b>' +
    total('profit_minor') +
    '</b></summary>' +
    stack.map((m) => kv(labels[m], total(m))).join('') +
    '</details>';
  const compact = grids
    .map(
      (sub) =>
        '<table class="fin-cols" aria-label="' +
        title +
        ': ' +
        sub.map((a) => esc(a.name)).join(', ') +
        '"><thead><tr><th scope="col">Показатель</th>' +
        sub.map((a) => '<th scope="col">' + name(a) + '</th>').join('') +
        '</tr></thead><tbody>' +
        stack
          .map(
            (m) =>
              '<tr><th scope="row">' +
              labels[m] +
              '</th>' +
              sub.map((a) => '<td>' + value(a, m) + '</td>').join('') +
              '</tr>',
          )
          .join('') +
        '</tbody></table>',
    )
    .join('');
  return (
    '<section id="' +
    id +
    '" class="section comp-sheet' +
    (wide ? ' wide-values' : '') +
    '" aria-labelledby="' +
    id +
    '-title"><div class="sect-head"><h2 tabindex="-1" id="' +
    id +
    '-title">' +
    title +
    '</h2></div>' +
    comparisonNote(entries, product) +
    '<div class="full-finance">' +
    full +
    '</div><div class="mobile-finance">' +
    compact +
    summary +
    '</div></section>'
  );
}
function matrix(d) {
  const cols = [
    ...d.channels.map((c) => ({
      id: c.id,
      name: c.name,
      code: c.code,
      data: d.expenses_by_channel.find((a) => a.id === c.id),
    })),
    { id: 'all', name: 'Всего', data: d.expenses_total },
  ];
  const rows = [...Object.entries(fees), ['expenses_minor', 'Всего расходов'], ['share_bp', '% выручки']];
  const label = (c, k) => {
    const n = c.data?.[k];
    return n == null ? '—' : k === 'share_bp' ? pct(n, c.data.expenses_minor) : money(n);
  };
  // The header centres on the same numeric rail in each marketplace column.
  const rail = Math.max(...cols.flatMap((c) => rows.map(([k]) => label(c, k).length))) + 0.5;
  const value = (c, k, l) => {
    const v = label(c, k);
    if (v === '—')
      return c.data
        ? '<span class="matrix-unavailable">Нет выручки</span>'
        : '<span class="matrix-missing">—</span>';
    return open(
      'fee:' + c.id + ':' + k,
      esc(v).replace(/\u00a0(?=\d{3})/g, ' <wbr>'),
      k !== 'share_bp' && c.data[k] ? 'cell fin-deduction' : 'cell',
      l + ', ' + c.name + ', ' + v,
    );
  };
  const compact =
    cols.length > 3 || cols.some((c) => rows.some(([k]) => Math.abs(c.data?.[k] || 0) >= 100000000));
  const rowClass = (k) => (k === 'expenses_minor' ? 'total' : k === 'share_bp' ? 'dim' : '');
  const header = (c) => (c.id === 'all' ? esc(c.name) : brand(c.name, c.code));
  const body = rows
    .map(
      ([k, l]) =>
        '<tr class="' +
        rowClass(k) +
        '"><th scope="row">' +
        l +
        '</th>' +
        cols.map((c) => '<td>' + value(c, k, l) + '</td>').join('') +
        '</tr>',
    )
    .join('');
  const table =
    '<div class="desktop table-wrap fee-grid' +
    (compact ? ' wide-values' : '') +
    '"><table class="matrix" style="--fee-rail:' +
    rail +
    'ch" aria-label="Состав расходов"><thead><tr><th scope="col">Статья</th>' +
    cols.map((c) => '<th scope="col">' + header(c) + '</th>').join('') +
    '</tr></thead><tbody>' +
    body +
    '</tbody></table></div>';
  const grouped = compact
    ? '<div class="fee-long">' +
      cols
        .map(
          (c) =>
            '<table class="matrix" style="--fee-rail:' +
            rail +
            'ch" aria-label="' +
            esc(c.name) +
            ', состав расходов"><thead><tr><th scope="col">Статья</th><th scope="col">' +
            header(c) +
            '</th></tr></thead><tbody>' +
            rows
              .map(
                ([k, l]) =>
                  '<tr class="' +
                  rowClass(k) +
                  '"><th scope="row">' +
                  l +
                  '</th><td>' +
                  value(c, k, l) +
                  '</td></tr>',
              )
              .join('') +
            '</tbody></table>',
        )
        .join('') +
      '</div>'
    : '';
  return sect(
    'expenses',
    'Состав расходов',
    table +
      grouped +
      note(
        'Процент рассчитан от выручки площадки, а в колонке «Всего» от общей выручки.' +
          (cols.some((c) => !c.data) ? ' Прочерк: продаж на площадке не было.' : ''),
      ),
  );
}
const resultLink = (a, on) =>
  on ? open('m:all:0:profit_minor', 'Из каких продаж', 'statement-link', '', 'profit-source') : '';
function inventory(a, s) {
  return (
    '<section class="stock-statement"><div><h2>Товарные запасы</h2><p>На ' +
    date(s.to, true) +
    '</p></div><div>' +
    act('stock', money(a.stock_value_minor), 'inventory-amount', 'stock-value') +
    '<p><b>' +
    qty(a.stock_quantity) +
    ' шт.</b> <span class="valuation-full">по закупочной стоимости</span><span class="valuation-short">по закупке</span></p></div>' +
    act('stock', 'К партиям', 'statement-link stock-jump') +
    '</section>'
  );
}
function primary(a, on) {
  const loss = a.profit_minor < 0,
    value = money(a.profit_minor);
  return (
    '<section class="win-statement"><h2>' +
    (on ? (loss ? 'Убыток' : a.profit_minor === 0 ? 'Безубыточный результат' : 'Прибыль') : 'Результат') +
    ' за период</h2>' +
    (on
      ? open(
          'm:all:0:profit_minor',
          value,
          'report-figure ' + tone(a.profit_minor),
          'Расчёт ' + (loss ? 'убытка' : 'прибыли') + ' ' + value,
          'figure',
        )
      : '<b class="report-figure">' + value + '</b>') +
    '<div class="win-meta"><p class="yield">' +
    (on
      ? a.margin_bp == null
        ? 'Маржа не рассчитывается'
        : 'Маржа <b>' + pct(a.margin_bp, a.profit_minor) + '</b>'
      : 'Нет продаж за период') +
    '</p>' +
    resultLink(a, on) +
    '</div><p class="footnote">Без налогов и общехозяйственных расходов.' +
    '</p></section>'
  );
}
function turnover(d, on) {
  const a = d.summary;
  return (
    '<section class="turn-statement"><h2>Выручка</h2>' +
    (on
      ? open(
          'm:all:0:revenue_minor',
          money(a.revenue_minor),
          'turn-amount',
          'Выручка ' + money(a.revenue_minor),
          'revenue-kpi',
        )
      : '<b class="turn-amount">' + money(a.revenue_minor) + '</b>') +
    '<p><b>' +
    qty(a.sold_quantity) +
    ' шт.</b> · ' +
    (on
      ? act(
          'sales',
          qty(d.sales.length) +
            ' ' +
            { one: 'продажа', few: 'продажи', many: 'продаж', other: 'продажи' }[
              new Intl.PluralRules('ru').select(d.sales.length)
            ],
          'statement-link',
          'overview-sales-count',
        )
      : '0 продаж') +
    '</p></section>'
  );
}
function topExpense(d) {
  const max = Math.max(...Object.keys(fees).map((key) => d.expenses_total[key]));
  if (!max) return '<p class="top-expense">Расходов площадок нет</p>';
  const keys = Object.keys(fees).filter((key) => d.expenses_total[key] === max);
  return (
    '<div class="top-expense"><span>' +
    (keys.length === 1 ? 'Крупнейшая статья' : 'Одинаковые максимальные расходы') +
    '</span>' +
    keys
      .map((key) => open('fee:all:' + key, fees[key] + ' · ' + money(max), 'expense-link', '', 'top-' + key))
      .join('') +
    '</div>'
  );
}
function channelNote(d) {
  const available = d.expenses_by_channel.filter((r) => r.expenses_minor > 0);
  if (!available.length) return '';
  const sorted = available
      .slice()
      .sort((x, y) => y.expenses_minor - x.expenses_minor || x.name.localeCompare(y.name, 'ru')),
    shown = sorted.slice(0, 3);
  const rows = shown
    .map(
      (r) =>
        '<tr><th scope="row">' +
        open(
          'g:c:' + r.id,
          brand(r.name, r.code),
          'rowlink',
          'Показатели: ' + r.name,
          'summary-channel-' + r.id,
        ) +
        '</th><td>' +
        open(
          'm:c:' + r.id + ':expenses_minor',
          money(r.expenses_minor),
          r.expenses_minor ? 'cell fin-deduction' : 'cell',
          'Расходы ' + r.name + ', ' + money(r.expenses_minor),
          'summary-fee-' + r.id,
        ) +
        '</td><td>' +
        pct(r.share_bp, r.expenses_minor) +
        '</td></tr>',
    )
    .join('');
  return (
    '<section class="channel-brief" aria-label="Кратко: расходы по площадкам"><div class="brief-head"><h3 id="brief-title">' +
    (sorted.length > 3 ? 'Три площадки с наибольшими расходами' : 'Расходы по площадкам') +
    '</h3>' +
    act('jump-channels', 'Подробнее', 'link insight-link', 'channels-insight') +
    '</div><table aria-label="Расходы и доля от выручки каждой площадки"><thead><tr><th scope="col">Площадка</th><th scope="col">Расходы</th><th scope="col">Расходы / выручка<span class="sr-only"> этой площадки</span></th></tr></thead><tbody>' +
    rows +
    '</tbody></table></section>'
  );
}
import { createFinancials } from './financials.js';
const { daily, bridge } = createFinancials({ money, date, qty, act, open, empty, neg });
export { daily };
function categoryShares(d) {
  const expenses = Object.keys(fees).sort((x, y) => d.expenses_total[y] - d.expenses_total[x]);
  const expenseSum = d.expenses_total.expenses_minor;
  const bars = expenses
    .map((key) => {
      const val = d.expenses_total[key],
        f = expenseFraction(val, expenseSum);
      const percentage = f ? esc(f.label) : '—';
      return open(
        'fee:all:' + key,
        '<span class="fin-fee-name">' +
          fees[key] +
          '</span>' +
          '<span class="fin-fee-metrics"><b class="' +
          (val ? 'fin-deduction' : '') +
          '">' +
          money(val) +
          '</b>' +
          '<span class="fin-share">' +
          percentage +
          '</span></span>' +
          (f ? '<i class="fin-track" aria-hidden="true"><u style="width:' + f.width + '%"></u></i>' : ''),
        'barrow',
      );
    })
    .join('');
  return (
    '<section class="ov-costs section"><div class="sect-head"><h2>Доля статей расходов</h2></div><p class="cost-caption">' +
    (expenseSum ? 'В общих расходах за период' : 'Расходов нет. Доля не рассчитывается.') +
    '</p><div class="category-grid">' +
    bars +
    '</div></section>'
  );
}
function lastSales(d, s) {
  const sales = d.sales
    .slice(0, 3)
    .map((r) =>
      open(
        'sale:' + r.id,
        '<span class="recent-document"><span class="doc-ref">' +
          esc(r.document_no) +
          '</span>' +
          small(reportDate(r.occurred_on, s)) +
          '</span>' +
          brand(r.channel_name, r.channel_code) +
          '<span>' +
          esc(r.product_name) +
          '</span><b class="' +
          tone(r.profit_minor) +
          '"><span class="sr">Прибыль: </span>' +
          money(r.profit_minor) +
          '</b>',
        'recent',
      ),
    )
    .join('');
  const recent = sales
    ? '<section class="ov-recent"><div class="switch"><h2>Последние продажи</h2>' +
      act('sales', 'Все продажи') +
      '</div><p class="recent-column-title" aria-hidden="true">Прибыль</p>' +
      sales +
      '</section>'
    : '';
  return recent;
}
export function overview(d, s, cut = 'p', series = 'profit') {
  const a = d.summary,
    on = !!d.sales.length;
  const summary =
    '<section class="summary-strip" aria-label="Основные показатели">' +
    primary(a, on) +
    turnover(d, on) +
    inventory(a, s) +
    (on
      ? '<div class="mobile-cost"><span>Расходы площадок</span>' +
        open(
          'm:all:0:expenses_minor',
          money(a.expenses_minor),
          a.expenses_minor ? 'mobile-expense fin-deduction' : 'mobile-expense',
          'Расходы площадок ' + money(a.expenses_minor),
          'mobile-expenses',
        ) +
        '</div>'
      : '') +
    '</section>';
  const switcher =
    '<div class="compare-switch" role="group" aria-label="Сравнить показатели">' +
    [
      ['p', 'По товарам'],
      ['c', 'По площадкам'],
    ]
      .map(
        ([key, l]) =>
          '<button type="button" data-cut="' +
          key +
          '" data-key="cut-' +
          key +
          '" aria-pressed="' +
          (cut === key) +
          '">' +
          l +
          '</button>',
      )
      .join('') +
    '</div>';
  const comparison =
    '<div class="finance-stack ov-compare"><div class="compare-control">' +
    switcher +
    '</div>' +
    ['p', 'c']
      .map((k) => '<div id="' + k + '" ' + (k === cut ? '' : 'hidden') + '>' + groups(d, k) + '</div>')
      .join('') +
    '</div>';
  return (
    '<div class="ledger obs-deck' +
    (on ? '' : ' is-empty') +
    '">' +
    summary +
    (on ? daily(d, s, series) : '') +
    '<div class="calculation-panel">' +
    bridge(a, on) +
    (on ? topExpense(d) + channelNote(d) : '') +
    '</div></div>' +
    (on ? comparison + matrix(d) + categoryShares(d) + lastSales(d, s) : '')
  );
}
