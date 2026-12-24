// Composition of reported revenue and the daily series. No API requests or report mutations.
// Display money in integer minor units; do not allocate rounded percentages to the last row.
const escGroup = (v) => v.replace(/(\d)([\u00a0\u202f ])(?=\d{3})/g, '$1$2<wbr>');
const groupedInt = new Intl.NumberFormat('ru-RU');
const abs = (n) => (n < 0n ? -n : n);
function shareText(amount, revenue) {
  if (revenue === 0n) return '—';
  const bp = (abs(amount) * 20000n + revenue) / (2n * revenue);
  if (!bp && amount !== 0n) return amount < 0n ? '>−0,01%' : '<0,01%';
  return (
    (amount < 0n ? '−' : '') + groupedInt.format(bp / 100n) + ',' + String(bp % 100n).padStart(2, '0') + '%'
  );
}
const emptyBridge = (h) =>
  '<section class="flow-empty"><h2>От выручки к прибыли</h2>' +
  h.empty('За этот период продаж нет', 'Измените период, чтобы увидеть расчёт по продажам.') +
  h.open('period', 'Изменить период', 'link', '', 'period-empty') +
  '</section>';
function renderBridge(totals, hasSales, insight, h) {
  if (!hasSales) return emptyBridge(h);
  const keys = ['revenue_minor', 'cogs_minor', 'expenses_minor', 'profit_minor'];
  const [revenue, cost, fees, profit] = keys.map((k) => BigInt(totals[k]));
  const values = [revenue, cost, fees, profit];
  const names = [
    'Выручка',
    'Себестоимость FIFO',
    'Расходы площадок',
    profit < 0n ? 'Убыток' : profit > 0n ? 'Прибыль' : revenue > 0n ? 'Безубыточно' : 'Результат',
  ];
  const mode = revenue === 0n ? 'no-revenue' : profit < 0n ? 'loss' : 'composition';
  const num = (n) => escGroup(h.money(n));
  const note =
    mode === 'composition'
      ? 'Доли от выручки. Выберите строку, чтобы увидеть продажи.'
      : mode === 'loss'
        ? 'Затраты превысили выручку на ' + h.money(-profit)
        : 'Выручка равна нулю. Доли не определены.';
  const source = (i, body, cls) => {
    // Let the visible text supply the accessible name (important for voice control).
    return h
      .open('m:all:0:' + keys[i], body, 'bridge-source ' + cls, '', 'flow-' + keys[i])
      .replace(
        'type="button"',
        'type="button" aria-description="' +
          (i && revenue > 0n ? 'Доля от выручки. ' : '') +
          'Открыть исходные продажи."',
      );
  };
  const top = source(
    0,
    '<span class="bridge-label">Выручка</span><strong class="br-revenue-amount">' +
      num(revenue) +
      '</strong>',
    'br-revenue',
  );
  // Draw three rectangles from the raw integer components, not rounded percentage labels.
  // Project cumulative boundaries onto a small fixed SVG scale. Huge viewBoxes can collapse in Chromium; tiny/zero parts do not get a minimum width.
  let graphic = '';
  if (mode === 'composition') {
    const unit = 10n ** 20n,
      axis = 100n * unit;
    const coord = (n) => String(n / unit) + '.' + String(n % unit).padStart(20, '0');
    let total = 0n,
      start = 0n;
    const rects = values
      .slice(1)
      .map((v, i) => {
        total += v;
        const end = (axis * total) / revenue;
        const svg =
          '<rect class="br-part br-cat-' +
          i +
          '" x="' +
          coord(start) +
          '" y="0" width="' +
          coord(end - start) +
          '" height="1" data-minor="' +
          v +
          '"/>';
        start = end;
        return svg;
      })
      .join('');
    graphic =
      '<svg class="br-strip" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      rects +
      '</svg>';
  }
  const tone = profit < 0n ? 'negative' : profit > 0n ? 'positive' : 'neutral';
  const rows = [1, 2, 3]
    .map((i) => {
      const share = shareText(values[i], revenue);
      return source(
        i,
        '<span class="br-name"><i aria-hidden="true" class="br-swatch br-cat-' +
          (i - 1) +
          '"></i><span class="bridge-label">' +
          names[i] +
          '</span></span>' +
          '<b class="bridge-amount' +
          (i < 3 && values[i] !== 0n ? ' fin-cost' : '') +
          '">' +
          num(values[i]) +
          '</b>' +
          (revenue > 0n ? '<span class="br-share">' + escGroup(share.replace('<', '&lt;')) + '</span>' : ''),
        'br-item br-row-' + i,
      );
    })
    .join('');
  const term = (n) => '<span>' + escGroup(h.money(n).replace(/\s*₽$/, '')) + '</span>';
  const equation = term(revenue) + ' − ' + term(cost) + ' − ' + term(fees) + ' = <b>' + num(profit) + '</b>';
  const large =
    values.some((v) => h.money(v).length > 14) ||
    (revenue > 0n && [cost, fees, profit].some((v) => shareText(v, revenue).length > 10));
  return (
    '<figure class="bridge-fin bridge-layout br-' +
    mode +
    ' br-' +
    tone +
    (large ? ' br-long' : '') +
    '" aria-labelledby="bridge-title" data-mode="' +
    mode +
    '">' +
    '<figcaption><h2 id="bridge-title">От выручки к прибыли</h2><p>' +
    escGroup(note) +
    '</p></figcaption>' +
    top +
    graphic +
    '<div class="br-ledger">' +
    rows +
    '</div>' +
    '<div class="br-proof"><span class="br-equation">' +
    equation +
    '</span><span class="bridge-balance">После FIFO: ' +
    num(revenue - cost) +
    '</span></div>' +
    insight +
    '</figure>'
  );
}

export function createFinancials(h) {
  const { money, qty, date, open, act, empty } = h;
  const outcomeTone = (v) => (v < 0n ? ' fin-loss' : v > 0n ? ' fin-gain' : ' fin-zero');
  const shortDay = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    dayMillis = 86400000;
  function daily(d, s, series = 'profit', includeLedger = true) {
    const income = series === 'revenue',
      metric = income ? 'r' : 'p',
      name = income ? 'Выручка' : 'Прибыль';
    const from = Date.parse(s.from + 'T00:00:00Z'),
      to = Date.parse(s.to + 'T00:00:00Z'),
      span = 1 + (to - from) / dayMillis,
      map = new Map();
    for (const sale of d.sales) {
      const key = sale.occurred_on;
      let v = map.get(key);
      if (!v) {
        v = { day: key, p: 0n, r: 0n, count: 0 };
        map.set(key, v);
      }
      v.p += BigInt(sale.profit_minor);
      v.r += BigInt(sale.revenue_minor);
      v.count++;
    }
    const crossYear = s.from.slice(0, 4) !== s.to.slice(0, 4);
    const shortRange = span >= 1 && span <= 31,
      items = shortRange
        ? Array.from({ length: span }, (_, i) => {
            const day = new Date(from + i * dayMillis).toISOString().slice(0, 10);
            return map.get(day) || { day, p: 0n, r: 0n, count: 0 };
          })
        : [...map.values()].sort((a, b) => a.day.localeCompare(b.day));
    if (!items.length || !d.sales.length)
      return (
        '<section class="day-card day-empty" aria-labelledby="daily-title"><div class="chart-heading"><h2 id="daily-title">Продажи по дням</h2></div>' +
        empty('За этот период продаж нет', 'Измените период, чтобы увидеть зарегистрированные продажи.') +
        '</section>'
      );
    // The count is sale documents, not units. A zero-profit sale is not an empty day.
    const dayName = (x, scope = 'table') =>
      x.count
        ? act('day:' + x.day, date(x.day, crossYear), 'rowlink', 'day-' + scope + '-' + x.day)
        : date(x.day, crossYear);
    const wide = items.some((x) => x.r >= 1000000000n || x.p >= 1000000000n || x.p <= -1000000000n);
    const blocks = wide
      ? '<div class="day-records">' +
        items
          .map(
            (x) =>
              '<section><h3>' +
              dayName(x, 'record') +
              '</h3><dl><div><dt>Продаж</dt><dd>' +
              qty(x.count) +
              '</dd></div><div><dt>Выручка</dt><dd>' +
              money(x.r) +
              '</dd></div><div><dt>Прибыль</dt><dd class="' +
              outcomeTone(x.p) +
              '">' +
              money(x.p) +
              '</dd></div></dl></section>',
          )
          .join('') +
        '</div>'
      : '';
    // Native disclosure stays in the chart; its labelled ledger occupies a separate grid row.
    const disclosure =
      '<details class="day-ledger" data-expand="daily"><summary id="daily-disclosure" aria-controls="daily-rows">Данные по дням</summary></details>';
    const table = !includeLedger ? '' :
      '<section id="daily-rows" class="day-sheet day-ledger' +
      (wide ? ' daily-wide' : '') +
      '" aria-labelledby="daily-disclosure"><h3>Детализация по дням</h3><table aria-label="Продажи, выручка и прибыль по датам"><thead><tr><th scope="col">Дата</th><th scope="col">Продаж</th><th scope="col">Выручка</th><th scope="col">Прибыль</th></tr></thead><tbody>' +
      items
        .map(
          (x) =>
            '<tr data-day="' +
            x.day +
            '"><th scope="row">' +
            dayName(x) +
            '</th><td>' +
            qty(x.count) +
            '</td><td>' +
            money(x.r) +
            '</td><td class="' +
            outcomeTone(x.p) +
            '">' +
            money(x.p) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table>' +
      blocks +
      '<p class="hint">«Продаж» — число документов. Дата с продажами открывает журнал за этот день.</p></section>';
    const switcher =
      '<div class="series-switch" role="group" aria-label="Показатель графика">' +
      [
        ['profit', 'Прибыль'],
        ['revenue', 'Выручка'],
      ]
        .map(
          ([key, l]) =>
            '<button data-series="' +
            key +
            '" data-key="series-' +
            key +
            '" aria-pressed="' +
            (series === key) +
            '">' +
            l +
            '</button>',
        )
        .join('') +
      '</div>';
    const heading =
      '<div class="chart-heading"><div><h2 id="daily-title">' +
      name +
      ' по дням</h2><p>' +
      (shortRange
        ? 'По продажам, ₽ · <span class="probe-hover-hint">Наведите на график</span><span class="probe-touch-hint">Коснитесь графика</span>'
        : 'По зарегистрированным продажам, ₽') +
      '</p></div>' +
      (shortRange ? switcher : '') +
      '</div>';
    if (!shortRange)
      return (
        '<section class="day-card" aria-labelledby="daily-title">' +
        heading +
        '<p class="long-range">График доступен для периода до 31 дня. В таблице показаны даты с продажами.</p>' +
        disclosure +
        '</section>' +
        table
      );
    const latest = items.filter((x) => x.count).at(-1),
      badge =
        '<button type="button" class="day-last' +
        (income ? '' : outcomeTone(latest.p)) +
        '" data-action="day:' +
        latest.day +
        '" data-key="day-last"><span>' +
        shortDay.format(new Date(latest.day + 'T00:00:00Z')).replace(/\.$/, '') +
        ' ·</span> <b>' +
        money(latest[metric]) +
        '</b><span class="sr-only">. Открыть продажи за этот день.</span></button>';
    const chartHead = heading;
    // Compute four or five legible, evenly spaced RUB grid lines, including zero.
    // Normalization alone uses Number. Decimals and signed results remain in minor units.
    const vals = items.map((x) => x[metric]),
      rawHi = vals.reduce((x, v) => (v > x ? v : x), 0n),
      rawLo = vals.reduce((x, v) => (v < x ? v : x), 0n),
      range = rawHi - rawLo;
    const rough = range ? (range + 3n) / 4n : 1n,
      base = 10n ** BigInt(rough.toString().length - 1),
      step = ([1n, 2n, 5n, 10n].find((k) => base * k >= rough) || 10n) * base;
    const hi = rawHi ? ((rawHi + step - 1n) / step) * step : 0n,
      lo = rawLo ? -(((-rawLo + step - 1n) / step) * step) : 0n,
      padded = hi - lo || 1n,
      y = (v) => (hi === lo ? 53 : 5 + (89 * Number(((hi - v) * 1000000000n) / padded)) / 1000000000),
      x = (i) => (items.length === 1 ? 150 : 4 + (292 * i) / (items.length - 1));
    const pts = vals.map((v, i) => [x(i), y(v)]),
      coord = pts.map(([xx, yy]) => xx.toFixed(2) + ',' + yy.toFixed(2)).join(' ');
    const dayTick = (i) => shortDay.format(new Date(items[i].day + 'T00:00:00Z')).replace(/\.$/, '');
    const ticks =
      items.length <= 7
        ? items.map((_, i) => i)
        : [0, 1, 2, 3, 4].map((t) => Math.round((t * (items.length - 1)) / 4));
    const ds = ticks
      .map(
        (i, j) =>
          '<span class="tick' +
          (j === 0 ? ' first' : j === ticks.length - 1 ? ' last' : '') +
          (ticks.length > 5 && j % 2 ? ' minor' : '') +
          '" style="left:' +
          x(i) / 3 +
          '%">' +
          dayTick(i) +
          '</span>',
      )
      .join('');
    const axisLabels = [];
    for (let v = lo; v <= hi; v += step) axisLabels.push([v, y(v)]);
    const formatAxis = (v) => {
      const a = v < 0n ? -v : v;
      for (const [scale, end] of [
        [100000000000000n, ' трлн'],
        [100000000000n, ' млрд'],
        [100000000n, ' млн'],
        [100000n, ' тыс.'],
      ])
        if (a >= scale) {
          const rounded = (a * 10n + scale / 2n) / scale;
          return (
            ((a * 10n) % scale ? '≈' : '') +
            (v < 0n ? '−' : '') +
            String(rounded / 10n) +
            (rounded % 10n ? ',' + (rounded % 10n) : '') +
            end
          );
        }
      return money(v).replace(/\s*₽$/, '');
    };
    const scale = axisLabels
      .map(([v, yy]) => '<span style="top:' + yy + '%">' + formatAxis(v) + '</span>')
      .join('');
    const guides = axisLabels
      .map(
        ([v, yy]) =>
          '<line x1="0" x2="300" y1="' +
          yy +
          '" y2="' +
          yy +
          '" class="' +
          (v === 0n ? 'zero' : 'guide') +
          '"/>',
      )
      .join('');
    const stems = pts
      .map(
        ([xx, yy], i) =>
          '<line class="day-column" data-day="' +
          items[i].day +
          '" data-date="' +
          date(items[i].day, true) +
          '" data-count="' +
          items[i].count +
          '" data-amount="' +
          money(vals[i]) +
          '" x1="' +
          xx +
          '" x2="' +
          xx +
          '" y1="' +
          y(0n) +
          '" y2="' +
          yy +
          '"/>',
      )
      .join('');
    const points =
      vals.length <= 15
        ? pts
            .map(
              ([xx, yy], i) =>
                '<line class="point" x1="' +
                xx +
                '" x2="' +
                (xx + 0.001) +
                '" y1="' +
                yy +
                '" y2="' +
                yy +
                '"/>',
            )
            .join('')
        : '';
    const area =
      pts.length < 2 || rawHi === rawLo
        ? ''
        : '<defs><linearGradient id="daily-ink" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="var(--series)" stop-opacity=".12"/><stop offset="100%" stop-color="var(--series)" stop-opacity=".015"/></linearGradient></defs><polygon fill="url(#daily-ink)" points="' +
          pts[0][0] +
          ',' +
          y(0n) +
          ' ' +
          coord +
          ' ' +
          pts.at(-1)[0] +
          ',' +
          y(0n) +
          '"/>';
    const first = items[0],
      accessible = (row) =>
        date(row.day, true) +
        '. ' +
        name +
        ': ' +
        money(row[metric]) +
        (row.count === 0 ? '. Продаж не было.' : '.');
    const plot =
      '<div class="trend-plot" data-series-chart="' +
      series +
      '"><div class="trend-scale" aria-hidden="true">' +
      scale +
      '</div><div class="trend-canvas">' +
      '<div class="day-probe" role="slider" tabindex="0" aria-label="День на графике: ' +
      name +
      '" aria-describedby="day-probe-help" aria-orientation="horizontal" aria-valuemin="1" aria-valuemax="' +
      items.length +
      '" aria-valuenow="1" aria-valuetext="' +
      accessible(first) +
      '" data-metric="' +
      name +
      '">' +
      '<svg viewBox="0 0 300 100" preserveAspectRatio="none" focusable="false" aria-hidden="true">' +
      area +
      guides +
      stems +
      (pts.length > 1 ? '<polyline points="' + coord + '"/>' : '') +
      points +
      '</svg>' +
      '<span class="probe-guide" hidden aria-hidden="true"></span><span class="probe-marker" hidden aria-hidden="true"></span>' +
      '<div class="probe-tip" hidden aria-hidden="true"><div class="probe-date"></div><div class="probe-value"><span></span><strong></strong></div><div class="probe-empty" hidden>Продаж не было</div></div></div>' +
      '<div class="trend-ticks" aria-hidden="true">' +
      ds +
      '</div></div></div><span class="sr-only" id="day-probe-help">Стрелки выбирают соседний день, Home и End — границы периода. Escape скрывает подсказку. Продажи можно открыть в данных по дням.</span>';
    return (
      '<section class="day-card" aria-labelledby="daily-title">' +
      chartHead +
      plot +
      '<div class="day-foot">' +
      badge +
      disclosure +
      '</div></section>' +
      table
    );
  }

  return { daily, bridge: (a, on, insight = '') => renderBridge(a, on, insight, h) };
}
