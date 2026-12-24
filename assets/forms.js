import { colored, margin, brand, esc, fees, money, qty, period, date, kv, note } from './views.js';
export function newDraft(s, d) {
  return {
    kind: s.view === 'operations' && s.tab === 'receipt' ? 'receipt' : 'sale',
    occurred_on: s.to,
    product_id: String(s.product || d.products[0]?.id || ''),
    channel_id: String(s.channel || d.channels[0]?.id || ''),
    quantity: '1',
    unit_price_minor: '',
    unit_cost_minor: '',
    feesOpen: false,
    commission: '0',
    logistics: '0',
    advertising: '0',
    pending: false,
    dirty: false,
    key: crypto.randomUUID(),
    preview: null,
  };
}
const errorSlot = (n) => '<span id="err-' + n + '" class="field-error"></span>';
const input = (name, label, value, mode = 'decimal') =>
  '<label>' +
  label +
  '<input autocomplete="off" name="' +
  name +
  '" ' +
  (mode === 'date'
    ? 'type="date" min="0001-01-01" max="9999-12-31"'
    : 'type="text" inputmode="' + mode + '"') +
  ' aria-describedby="err-' +
  name +
  '" value="' +
  esc(value) +
  '">' +
  errorSlot(name) +
  '</label>';
const select = (n, l, opts, v) =>
  '<label>' +
  l +
  '<select name="' +
  n +
  '" aria-describedby="err-' +
  n +
  '">' +
  opts
    .map(
      (x) =>
        '<option value="' +
        esc(x.id) +
        '"' +
        (String(x.id) === String(v) ? ' selected' : '') +
        '>' +
        esc(x.name) +
        (x.sku ? ' · ' + esc(x.sku) : '') +
        '</option>',
    )
    .join('') +
  '</select>' +
  errorSlot(n) +
  '</label>';
export function draftFoot(x) {
  const sale = x.kind === 'sale',
    price = parseMoney(sale ? x.unit_price_minor : x.unit_cost_minor, true);
  const sum =
    price !== null && /^\d+$/.test(x.quantity) && x.quantity > 0 && x.quantity <= 100000
      ? money(price * Number(x.quantity))
      : '—';
  return (sale ? 'Выручка ' : 'Сумма поступления ') + sum;
}
function marketplaceChoices(channels, selected) {
  const options = channels.map(
    ({ id, name, code }) =>
      '<label><input type="radio" name="channel_id" aria-describedby="err-channel_id" value="' +
      esc(id) +
      '"' +
      (String(id) === selected ? ' checked' : '') +
      '>' +
      brand(name, code) +
      '</label>',
  );
  return (
    '<fieldset class="marketplaces"><legend>Площадка</legend><div>' +
    options.join('') +
    '</div>' +
    errorSlot('channel_id') +
    '</fieldset>'
  );
}
/** Display totals only; accounting/validation continue to use payload() and the server preview. */
export function feeSummary(x) {
  const amounts = Object.keys(fees).map((k) => parseMoney(x[k], true));
  if (amounts.includes(null)) return 'Проверьте суммы';
  return money(amounts.reduce((sum, n) => sum + n, 0));
}
function optionalFees(x) {
  const open = x.feesOpen || Object.keys(fees).some((k) => parseMoney(x[k], true) !== 0);
  return (
    '<details class="ui-fees" id="entry-fees"' +
    (open ? ' open' : '') +
    '><summary data-key="entry-fees-toggle">' +
    '<span>Расходы площадки</span><strong id="entry-fees-total">' +
    feeSummary(x) +
    '</strong></summary>' +
    '<fieldset><legend>За всю продажу, ₽</legend><div class="fees">' +
    Object.entries(fees)
      .map(([k, l]) => input(k, l, x[k]))
      .join('') +
    '</div></fieldset></details>'
  );
}
export function entryPanel(x, d) {
  const sale = x.kind === 'sale';
  return {
    title: 'Добавить операцию',
    body:
      '<form id="entry-form" class="form" novalidate><div class="tabs">' +
      ['sale', 'receipt']
        .map(
          (k) =>
            '<button type="button" aria-pressed="' +
            (k === x.kind) +
            '" data-kind="' +
            k +
            '">' +
            (k === 'sale' ? 'Продажа' : 'Поступление товара') +
            '</button>',
        )
        .join('') +
      '</div><div class="fields">' +
      input('occurred_on', 'Дата', x.occurred_on, 'date') +
      select('product_id', 'Товар', d.products, x.product_id) +
      '</div>' +
      (sale ? marketplaceChoices(d.channels, x.channel_id) : '') +
      '<div class="fields">' +
      input('quantity', 'Количество, шт.', x.quantity, 'numeric') +
      (sale
        ? input('unit_price_minor', 'Цена за шт., ₽', x.unit_price_minor)
        : input('unit_cost_minor', 'Закупочная цена за шт., ₽', x.unit_cost_minor)) +
      '</div>' +
      (sale ? optionalFees(x) : '') +
      '<p class="hint">При вводе задним числом будут проверены и последующие продажи.</p></form>',
    foot:
      '<p id="entry-values" class="foot-info">' +
      draftFoot(x) +
      '</p><div id="form-error" class="error" role="alert"></div><button type="submit" form="entry-form" class="primary">Предпросмотр</button>',
  };
}
export function parseMoney(x, zero = false) {
  // Accept our own ru-RU formatting without ever deleting arbitrary internal spaces.
  const text = String(x ?? '')
    .trim()
    .replace(/[ \u00a0\u202f]*₽$/u, '');
  const match = /^(\d+|\d{1,3}([ \u00a0\u202f])\d{3}(?:\2\d{3})?)(?:[.,](\d{1,2}))?$/u.exec(text);
  if (!match) return null;
  const rub = match[1].replace(/[ \u00a0\u202f]/gu, '');
  if (rub.length > 8) return null;
  const minor = Number(rub) * 100 + Number((match[3] || '').padEnd(2, '0'));
  return (zero ? minor >= 0 : minor > 0) && minor <= 9999999900 ? minor : null;
}

export function payload(x) {
  const sale = x.kind === 'sale',
    price = sale ? 'unit_price_minor' : 'unit_cost_minor',
    fields = {},
    b = {
      occurred_on: x.occurred_on,
      product_id: Number(x.product_id),
      quantity: Number(x.quantity),
      [price]: parseMoney(x[price], true),
    };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.occurred_on)) fields.occurred_on = 'Введите дату.';
  if (!b.product_id) fields.product_id = 'Выберите товар.';
  if (!/^\d{1,6}$/.test(x.quantity) || b.quantity < 1 || b.quantity > 100000)
    fields.quantity = 'Введите целое число от 1 до 100 000.';
  if (b[price] == null)
    fields[price] = 'Введите цену от 0 до 99 999 999 ₽, не более двух знаков после запятой.';
  if (sale) {
    b.channel_id = Number(x.channel_id);
    if (!b.channel_id) fields.channel_id = 'Выберите площадку.';
    b.expenses = {};
    for (const k of Object.keys(fees)) {
      b.expenses[k] = parseMoney(x[k], true);
      if (b.expenses[k] == null)
        fields[k] = 'Введите от 0 до 99 999 999 ₽, не более двух знаков после запятой.';
    }
  }
  return { b, fields };
}
export function previewPanel(x, s) {
  if (x.pending)
    return {
      title: 'Нет подтверждения от сервера',
      body:
        '<p role="alert">Операция могла сохраниться. Нажмите «Повторить запрос». Будут отправлены те же данные. Если запись уже есть, сервер вернёт её без дубликата. Чтобы ввести другую операцию, сначала проверьте эту или закройте форму и сверьтесь с журналом.</p>' +
        kv(x.kind === 'sale' ? 'Продажа' : 'Поступление', date(x.occurred_on, true)) +
        kv(esc(x.preview.operation.product_name), draftFoot(x)),
      foot: '<div id="form-error" class="error" role="alert"></div><button type="button" class="primary" data-action="commit">Повторить запрос</button>',
    };
  const { operation: r, summary: a } = x.preview,
    sale = x.kind === 'sale';
  return {
    title: 'Проверка операции',
    body:
      note('Запись ещё не сохранена.') +
      kv(sale ? 'Продажа' : 'Поступление', date(r.occurred_on, true)) +
      kv(
        esc(r.product_name),
        qty(r.quantity) + ' шт. × ' + money(sale ? r.unit_price_minor : r.unit_cost_minor),
      ) +
      (sale
        ? kv('Площадка', brand(r.channel_name, r.channel_code)) +
          kv('Выручка', money(r.revenue_minor)) +
          kv('Себестоимость по FIFO', money(r.cogs_minor)) +
          Object.entries(fees)
            .map(([k, l]) => kv(l, money(r.expenses[k])))
            .join('') +
          kv('Расходы площадки', money(r.expenses_minor)) +
          (r.expenses_minor > r.revenue_minor
            ? '<p class="ui-fin-warning">Расходы превышают выручку. Проверьте сумму перед сохранением.</p>'
            : '') +
          '<div class="formula' +
          (r.profit_minor < 0 ? ' loss' : '') +
          '">' +
          (r.profit_minor < 0
            ? 'Убыток по продаже'
            : r.profit_minor === 0
              ? 'Безубыточно'
              : 'Прибыль по продаже') +
          ': ' +
          colored(r.profit_minor) +
          '</div>' +
          kv('Маржа', margin(r))
        : kv('Стоимость поступления', money(r.value_minor))) +
      kv('Прибыль за ' + period(s.from, s.to) + ' после пересчёта', colored(a.profit_minor)) +
      kv('Запасы на ' + date(s.to) + ' после пересчёта', money(a.stock_value_minor)) +
      (r.occurred_on < s.from || r.occurred_on > s.to
        ? note('Запись вне выбранного периода. После сохранения период останется прежним.')
        : ''),
    foot:
      '<div id="form-error" class="error" role="alert"></div><button type="button" class="primary" data-action="commit">' +
      (sale ? 'Добавить продажу' : 'Добавить поступление') +
      '</button>',
  };
}
export function periodPanel(s) {
  return {
    title: 'Период отчёта',
    body:
      '<form id="period-form" class="form" novalidate><div class="fields">' +
      input('from', 'С', s.from, 'date') +
      input('to', 'По', s.to, 'date') +
      '</div><div id="period-error" class="sr-only" role="alert"></div><button class="primary">Применить</button></form><button type="button" class="link" data-action="week">Исходная неделя, 1–7 декабря 2026</button>',
  };
}
