import {
  esc,
  qty,
  money,
  date,
  reportDate,
  open,
  act,
  item,
  empty,
  sect,
  table,
  mobileHead,
  small,
  brand,
  tone,
} from './views.js';
const options = (v, arr, label) =>
  '<option value="">' +
  label +
  '</option>' +
  arr
    .map(
      (o) =>
        '<option value="' +
        o.id +
        '"' +
        (String(v) === String(o.id) ? ' selected' : '') +
        '>' +
        esc(o.name) +
        '</option>',
    )
    .join('');
const filter = (s, d, channel) => {
  const product = d.products.find((p) => String(p.id) === s.product);
  const market = channel && d.channels.find((c) => String(c.id) === s.channel);
  const selected = [
    s.product && ['product', 'Товар', product?.name || 'Не найден'],
    channel && s.channel && ['channel', 'Площадка', market?.name || 'Не найдена'],
  ].filter(Boolean);
  return (
    '<div class="ui-filterbar"><div class="ui-filter-top"><button type="button" class="ui-filter-toggle" ' +
    'data-action="toggle-filters" data-key="toggle-filters" aria-controls="journal-filter-fields" aria-expanded="false">' +
    'Фильтры<span class="ui-filter-count" aria-hidden="true">' +
    selected.length +
    '</span></button>' +
    (selected.length
      ? '<div class="ui-filter-active" aria-label="Применённые фильтры">' +
        selected
          .map(
            ([key, label, value]) =>
              '<button type="button" class="ui-filter-chip" data-action="remove-' +
              key +
              '" data-key="remove-' +
              key +
              '" aria-label="' +
              esc('Убрать фильтр: ' + label + ' — ' + value) +
              '">' +
              '<span class="ui-chip-name">' +
              esc(label + ': ' + value) +
              '</span><span aria-hidden="true">×</span></button>',
          )
          .join('') +
        act('clear-filter', 'Очистить фильтры', 'ui-clear-filters') +
        '</div>'
      : '') +
    '</div>' +
    '<div class="filters ui-filter-fields" id="journal-filter-fields"><label>Товар<select data-filter="product" data-key="filter-product">' +
    options(s.product, d.products, 'Все товары') +
    '</select></label>' +
    (channel
      ? '<fieldset class="channel-filter"><legend>Площадка</legend><div>' +
        [{ id: '', name: 'Все' }, ...d.channels]
          .map(
            (c) =>
              '<label><input type="radio" name="journal-channel" data-filter="channel" ' +
              'data-key="filter-channel-' +
              esc(c.id || 'all') +
              '" value="' +
              esc(c.id) +
              '" ' +
              (String(c.id) === s.channel ? 'checked' : '') +
              '><span>' +
              (c.id ? brand(c.name, c.code) : 'Все') +
              '</span></label>',
          )
          .join('') +
        '</div></fieldset>'
      : '') +
    '</div></div>'
  );
};
export function journal(d, s) {
  let sale = s.tab !== 'receipt',
    key = sale ? 'sale' : 'receipt',
    label = sale ? 'Продажи' : 'Поступления',
    rows = d[sale ? 'sales' : 'receipts'].filter(
      (r) => (!s.product || r.product_id == s.product) && (!sale || !s.channel || r.channel_id == s.channel),
    ),
    cols = [
      ['Документ', 'j-doc'],
      ['Дата', 'j-date'],
      ['Товар', 'j-product'],
      ...(sale ? [['Площадка', 'j-market']] : []),
      ['Шт.', 'j-qty'],
      ['Цена за шт.', 'j-unit'],
      [sale ? 'Выручка' : 'Стоимость', sale ? 'j-revenue' : 'j-cost'],
      ...(sale ? [['Прибыль', 'j-profit']] : []),
    ],
    desk = [],
    mob = [],
    needsMoreSpace = false;
  for (let r of rows) {
    let num = esc(r.document_no),
      doc = open(key + ':' + r.id, num, 'rowlink'),
      val = money(r[sale ? 'revenue_minor' : 'value_minor']),
      unit = money(r[sale ? 'unit_price_minor' : 'unit_cost_minor']),
      result = sale
        ? '<strong class="j-result ' + tone(r.profit_minor) + '">' + money(r.profit_minor) + '</strong>'
        : '';
    desk.push({
      cells: [
        doc,
        reportDate(r.occurred_on, s),
        esc(r.product_name),
        ...(sale ? [brand(r.channel_name, r.channel_code)] : []),
        qty(r.quantity),
        unit,
        val,
        ...(sale ? [result] : []),
      ],
    });
    // Narrow layouts keep all eight sales fields, with the result on its own keyline.
    const extra = sale ? small('Выручка ' + val) : '';
    const longAmount = Math.max(unit.length, val.length, sale ? money(r.profit_minor).length : 0) > 15;
    needsMoreSpace ||= longAmount || r.product_name.length > 36 || (sale && r.channel_name.length > 22);
    mob.push(
      '<div class="mrow j-mobile' +
        (longAmount ? ' j-wide-amount' : '') +
        '"><div class="left">' +
        doc +
        small(esc(r.product_name)) +
        small(reportDate(r.occurred_on, s)) +
        (sale ? small(brand(r.channel_name, r.channel_code)) : '') +
        '</div><div class="right">' +
        (longAmount ? '<span class="j-mobile-label">' + (sale ? 'Прибыль' : 'Стоимость') + '</span>' : '') +
        (sale ? result : '<strong class="j-total">' + val + '</strong>') +
        extra +
        small(qty(r.quantity) + ' шт. × ' + unit) +
        '</div></div>',
    );
  }
  return (
    '<div class="tabs">' +
    ['sale', 'receipt']
      .map(
        (x) =>
          '<button data-tab="' +
          x +
          '" aria-pressed="' +
          (s.tab === x) +
          '">' +
          (x === 'sale' ? 'Продажи' : 'Поступления') +
          '</button>',
      )
      .join('') +
    '</div>' +
    filter(s, d, sale) +
    sect(
      'journal',
      label + ' <span class="j-count">' + qty(rows.length) + '</span>',
      rows.length
        ? table(
            label,
            cols,
            desk,
            (sale ? 'journal-sales' : 'journal-receipts') + (needsMoreSpace ? ' j-dense-data' : ''),
          ) +
            '<div class="mrows">' +
            mobileHead('Документ', sale ? 'Прибыль' : 'Стоимость') +
            mob.join('') +
            '</div>'
        : empty(
            'Нет операций в выборке',
            'Проверьте период' + (s.product || s.channel ? ' и фильтры' : '') + '.',
          ),
    )
  );
}
export function stocks(d, s) {
  const groups = d.stock.filter((r) => !s.product || r.product_id == s.product),
    g = groups[0],
    n = s.product ? g?.value_minor || 0 : d.summary.stock_value_minor,
    q = s.product ? g?.quantity || 0 : d.summary.stock_quantity;
  return (
    '<div class="inventory-banner"><div><span class="sd-label">Стоимость остатков</span><h2>' +
    money(n) +
    '</h2><p>' +
    qty(q) +
    ' шт. на конец дня ' +
    date(s.to, true) +
    '</p></div></div>' +
    filter(s, d, false) +
    (groups.length
      ? '<div class="stock-grid">' +
        groups
          .map((g) =>
            sect(
              'stock-' + g.product_id,
              esc(g.product_name),
              '<div class="lot-summary"><span>Артикул: ' +
                esc(g.sku) +
                '</span><b>' +
                qty(g.quantity) +
                ' шт. / ' +
                money(g.value_minor) +
                '</b></div>' +
                g.lots
                  .map((l) =>
                    item(
                      'receipt:' + l.receipt_id,
                      '<span class="doc-ref">' +
                        esc(l.document_no) +
                        '</span>' +
                        small(date(l.occurred_on, true)) +
                        small('Поступило ' + qty(l.received) + ' · списано ' + qty(l.issued)),
                      money(l.value_minor) + small(qty(l.quantity) + ' шт. × ' + money(l.unit_cost_minor)),
                    ),
                  )
                  .join(''),
            ),
          )
          .join('') +
        '</div>'
      : empty(
          '0 шт. на 0 ₽',
          'На выбранную дату нет непроданных единиц. Поступления и списания доступны в журнале.',
        ) + act('receipts', 'К поступлениям'))
  );
}
