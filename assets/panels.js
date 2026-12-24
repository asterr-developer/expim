import {
  esc,
  qty,
  money,
  pct,
  date,
  reportDate,
  period,
  fees,
  metrics,
  neg,
  open,
  act,
  kv,
  item,
  note,
  empty,
  small,
  brand,
  tone,
  colored,
  margin,
} from './views.js';
function channelPanel(g, s) {
  const token = 'm:c:' + g.id + ':';
  const result =
    g.sale_count === 0
      ? 'Финансовый результат'
      : g.profit_minor < 0
        ? 'Убыток'
        : g.profit_minor === 0
          ? 'Результат'
          : 'Прибыль';
  const row = (metric, label, detail = '') =>
    open(
      token + metric,
      '<span class="ch-row-label">' +
        label +
        (detail ? '<small>' + detail + '</small>' : '') +
        '</span>' +
        '<span class="ch-amount">' +
        colored(g[metric], metric === 'revenue_minor' ? 0 : -1) +
        '</span>',
      'ch-row',
    );
  return {
    title: g.name,
    channel: g,
    body:
      '<div class="channel-sheet' +
      (money(g.profit_minor).length > 14 || String(g.margin_bp).length > 7 ? ' long-figures' : '') +
      '"><p class="period-kicker">' +
      period(s.from, s.to) +
      '</p>' +
      '<div class="ch-hero">' +
      open(
        token + 'profit_minor',
        '<span class="ch-stat-label">' + result + '</span><strong>' + colored(g.profit_minor) + '</strong>',
        'ch-result',
      ) +
      '<div class="ch-margin"><span class="ch-stat-label">Маржа</span><strong>' +
      margin(g) +
      '</strong></div></div>' +
      '<h3>Расчёт результата</h3><div class="ch-ledger">' +
      row('revenue_minor', 'Выручка', 'Продано ' + qty(g.sold_quantity) + ' шт.') +
      row('cogs_minor', 'Себестоимость FIFO') +
      row(
        'expenses_minor',
        'Расходы площадки',
        g.share_bp == null ? 'Нет выручки за период' : pct(g.share_bp, g.expenses_minor) + ' от выручки',
      ) +
      '</div><div class="ch-actions">' +
      act('sales-c-' + g.id, 'Открыть продажи', 'primary ch-sales') +
      '</div></div>',
  };
}
export function groupPanel(d, s, k, id) {
  let p = k === 'p',
    g = d[p ? 'by_product' : 'by_channel'].find((a) => a.id == id);
  if (!g) return null;
  if (!p) return channelPanel(g, s);
  return {
    title: g.name,

    body:
      '<p class="period-kicker">' +
      period(s.from, s.to) +
      '</p>' +
      '<div class="summary-strip"><div><span class="sd-label">Финансовый результат</span>' +
      open(
        'm:' + k + ':' + id + ':profit_minor',
        colored(g.profit_minor),
        'summary-outcome',
        'Финансовый результат: ' + money(g.profit_minor),
      ) +
      '</div><div><span class="sd-label">Маржа</span><strong>' +
      margin(g) +
      '</strong></div></div>' +
      kv('Продано', qty(g.sold_quantity) + ' шт.') +
      Object.entries(metrics)
        .filter(([m]) => m !== 'profit_minor')
        .map(([m, l]) =>
          item(
            'm:' + k + ':' + id + ':' + m,
            l,
            colored(g[m], m === 'profit_minor' ? 1 : m === 'revenue_minor' ? 0 : -1),
          ),
        )
        .join('') +
      kv('Доля расходов в выручке', pct(g.share_bp, g.expenses_minor)) +
      act('sales-' + k + '-' + id, 'Открыть продажи'),
  };
}
// A single sale-row drill-down for every financial metric and expense article.
function salesBreakdown(rows, s, title, renderValue) {
  return rows.length
    ? '<section class="fee-sales"><h3>' +
        title +
        '</h3>' +
        rows
          .map((r) =>
            open(
              'sale:' + r.id,
              '<span class="fee-sale-info"><span class="fee-sale-title"><b>' +
                esc(r.document_no) +
                '</b>' +
                ' · ' +
                esc(r.product_name) +
                '</span><span class="fee-sale-meta"><time datetime="' +
                esc(r.occurred_on) +
                '">' +
                reportDate(r.occurred_on, s) +
                '</time>' +
                brand(r.channel_name, r.channel_code) +
                '</span></span>' +
                '<strong class="fee-sale-value">' +
                renderValue(r) +
                '</strong>' +
                '<svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 16 16" fill="none">' +
                '<path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
              'fee-sale-row',
            ),
          )
          .join('') +
        '</section>'
    : empty('Нет продаж за период', 'Выберите другие даты или добавьте продажу.');
}
export function metricPanel(d, s, k, id, m) {
  if (!(m in metrics)) return null;
  const p = k === 'p',
    g = k === 'all' ? d.summary : d[p ? 'by_product' : 'by_channel'].find((a) => a.id == id);
  if (!g) return null;
  const rows = d.sales.filter((a) => k === 'all' || a[p ? 'product_id' : 'channel_id'] == id),
    l =
      m === 'profit_minor'
        ? g.sale_count === 0
          ? 'Финансовый результат'
          : g.profit_minor < 0
            ? 'Убыток'
            : g.profit_minor === 0
              ? 'Безубыточно'
              : metrics[m]
        : metrics[m];
  return {
    title: l + (k === 'all' ? '' : ' / ' + g.name),
    body:
      '<p class="period-kicker">' +
      period(s.from, s.to) +
      '</p>' +
      '<p class="focus-num' +
      neg(g[m]) +
      '">' +
      colored(g[m], m === 'profit_minor' ? 1 : m === 'revenue_minor' ? 0 : -1) +
      '</p>' +
      (m === 'profit_minor' ? note('Выручка − себестоимость − расходы площадок') : '') +
      salesBreakdown(rows, s, 'Продажи за период', (r) =>
        colored(r[m], m === 'profit_minor' ? 1 : m === 'revenue_minor' ? 0 : -1),
      ),
  };
}
export function feePanel(d, s, id, m) {
  const labels = { ...fees, expenses_minor: 'Расходы площадок', share_bp: 'Доля расходов' },
    all = id === 'all',
    g = all ? d.expenses_total : d.expenses_by_channel.find((a) => a.id == id);
  if (!g || !(m in labels)) return null;
  const rows = d.sales.filter((a) => all || a.channel_id == id);
  return {
    title: labels[m] + (all ? '' : ' / ' + g.name),
    body:
      '<p class="period-kicker">' +
      period(s.from, s.to) +
      '</p>' +
      '<div class="focus-num">' +
      (m === 'share_bp'
        ? pct(g[m], g.expenses_minor)
        : colored(g[m], m === 'profit_minor' ? 1 : m === 'revenue_minor' ? 0 : -1)) +
      '</div>' +
      (m === 'share_bp'
        ? note(
            'Расходы ' +
              money(g.expenses_minor) +
              ' / выручка ' +
              money(g.revenue_minor) +
              '. В списке ниже — расходы по продажам.',
          )
        : '') +
      salesBreakdown(rows, s, 'Расходы по продажам', (r) =>
        colored(m in fees ? r.expenses[m] : r.expenses_minor, -1),
      ),
  };
}
/** Sale source document. Values and allocated lot costs come from the API, not the view. */
function saleDocument(r) {
  const h = esc,
    m = (n) => '<span class="sd-money">' + money(n) + '</span>',
    outcome = r.profit_minor < 0 ? 'Убыток' : r.profit_minor === 0 ? 'Безубыточно' : 'Прибыль';
  const dateText = date(r.occurred_on, true);
  const identity =
    '<div class="sd-identity"><div><span class="sd-label">Товар</span><strong>' +
    h(r.product_name) +
    '</strong></div><div><span class="sd-label">Площадка</span><strong>' +
    brand(r.channel_name, r.channel_code) +
    '</strong></div></div>' +
    '<p class="sd-document-meta"><span>Артикул: ' +
    h(r.sku) +
    '</span><span>Дата продажи: <time datetime="' +
    h(r.occurred_on) +
    '">' +
    dateText +
    '</time></span></p>';
  const source =
    '<section class="sd-unit sd-revenue"><div class="sd-section-head"><h3>Выручка</h3>' +
    '<strong>' +
    m(r.revenue_minor) +
    '</strong></div><p class="sd-secondary">' +
    qty(r.quantity) +
    ' шт. × ' +
    m(r.unit_price_minor) +
    '</p></section>';
  const lots = r.allocations
    .map((a) =>
      open(
        'receipt:' + a.receipt_id,
        '<span class="sd-lot-info"><span class="sd-lot-link">Партия ' +
          h(a.document_no) +
          '</span>' +
          '<span class="sd-secondary">' +
          date(a.occurred_on, true) +
          ' · ' +
          qty(a.quantity) +
          ' шт. × ' +
          m(a.unit_cost_minor) +
          '</span></span><strong>' +
          m(a.value_minor) +
          '</strong>',
        'sd-lot',
      ),
    )
    .join('');
  const fifo =
    '<section class="sd-unit"><div class="sd-section-head"><h3>Себестоимость по FIFO</h3><strong>' +
    m(r.cogs_minor) +
    '</strong></div>' +
    lots +
    '<details class="sd-help"><summary>Как списываются партии</summary><p>Сначала списываются самые ранние партии общего склада. В один день поступления учитываются до продаж, затем документы одного типа идут в порядке ввода.</p></details></section>';
  const costs =
    '<section class="sd-unit"><div class="sd-section-head"><h3>Расходы площадки</h3><strong>' +
    m(r.expenses_minor) +
    '</strong></div><p class="sd-secondary">За всю продажу</p><dl class="sd-costs">' +
    Object.entries(fees)
      .map(([k, label]) => '<div><dt>' + label + '</dt><dd>' + m(r.expenses[k]) + '</dd></div>')
      .join('') +
    '</dl></section>';
  const precision = [r.revenue_minor, r.cogs_minor, r.expenses_minor, r.profit_minor].some(
    (v) => money(v).length > 15,
  );
  const equation =
    '<p class="sd-equation"><span class="sr">Расчёт прибыли: </span>' +
    [m(r.revenue_minor), '− ' + m(r.cogs_minor), '− ' + m(r.expenses_minor), '= ' + m(r.profit_minor)]
      .map((term) => '<span>' + term + '</span>')
      .join(' ') +
    '</p>';
  const result =
    '<section class="sd-summary formula"><div class="sd-answer"><div><h3>' +
    outcome +
    '</h3><p class="sd-outcome ' +
    tone(r.profit_minor) +
    '">' +
    m(r.profit_minor) +
    '</p></div>' +
    '<div class="sd-margin"><span class="sd-label">Маржа</span><strong>' +
    (r.margin_bp == null ? 'Нет выручки' : pct(r.margin_bp, r.profit_minor)) +
    '</strong></div></div>' +
    equation +
    '</section>';
  return {
    title: 'Продажа ' + r.document_no,
    body:
      '<article class="sale-detail' +
      (precision ? ' sd-wide' : '') +
      '">' +
      identity +
      result +
      source +
      fifo +
      costs +
      '</article>',
  };
}

/** Receipt: distinguish the original purchase from value still on hand as of the reporting date. */
export function documentPanel(r, kind, s) {
  if (kind === 'sale') return saleDocument(r);
  const links = r.allocations
    .map((a) =>
      open(
        'sale:' + a.sale_id,
        '<span class="sd-lot-info"><span class="sd-lot-link">' +
          esc(a.document_no) +
          '</span>' +
          '<span class="sd-secondary">' +
          date(a.occurred_on, true) +
          ' · ' +
          brand(a.channel_name, a.channel_code) +
          '</span></span><strong>' +
          money(a.value_minor) +
          small(qty(a.quantity) + ' шт.') +
          '</strong>',
        'sd-lot',
      ),
    )
    .join('');
  return {
    title: 'Поступление ' + r.document_no,
    body:
      '<article class="receipt-detail sale-detail"><div class="sd-identity"><div><span class="sd-label">Товар</span><strong>' +
      esc(r.product_name) +
      '</strong></div><div><span class="sd-label">Дата поступления</span><strong>' +
      date(r.occurred_on, true) +
      '</strong></div></div><p class="sd-document-meta">Артикул: ' +
      esc(r.sku) +
      '</p>' +
      (r.occurred_on < s.from ? note('Поступление до начала отчётного периода.') : '') +
      '<section class="sd-summary receipt-summary"><h3>Остаток партии на ' +
      date(s.to, true) +
      '</h3><div class="receipt-balance"><strong>' +
      money(r.remaining_value_minor) +
      '</strong><span>' +
      qty(r.remaining_quantity) +
      ' шт.</span></div></section><section class="sd-unit"><div class="sd-section-head">' +
      '<h3>Стоимость при поступлении</h3><strong>' +
      money(r.value_minor) +
      '</strong></div><p class="sd-secondary">' +
      qty(r.quantity) +
      ' шт. × ' +
      money(r.unit_cost_minor) +
      ' за шт.</p></section><section class="sd-unit"><h3>Списания из партии</h3>' +
      (links || note('К концу выбранного периода списаний не было.')) +
      '</section></article>',
  };
}
