// Дополнительные проверки реального ввода. Сервер работает с отдельной временной базой.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtemp, unlink, rmdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const root = fileURLToPath(new URL('../', import.meta.url));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const tmp = await mkdtemp(join(tmpdir(), 'expim-ui-'));
const db = join(tmp, 'test.sqlite');
const listener = createServer().listen(0, '127.0.0.1');
await once(listener, 'listening');
const host = '127.0.0.1:' + listener.address().port;
await new Promise((resolve) => listener.close(resolve));
const server = spawn('php', ['-S', host, '-t', 'public', 'public/router.php'], {
  cwd: root,
  windowsHide: true,
  env: { ...process.env, EXPIM_DB: db },
  stdio: ['ignore', 'ignore', 'pipe'],
});
try {
  const url = 'http://' + host + '/';
  await once(server.stderr, 'data', { signal: AbortSignal.timeout(5000) });
  const p = await browser.newPage();
  const other = await browser.newPage();
  const errors = [];
  for (const page of [p, other]) {
    page.setDefaultTimeout(10000);
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.waitForSelector('.report-figure').catch(async (e) => {
      throw new Error(
        'Initial report unavailable: ' +
          page.url() +
          ' / ' +
          (await page.evaluate(() => document.body?.innerText ?? '')).slice(0, 200) +
          ' / ' +
          errors.join('; '),
      );
    });
  }
  const click = async (page, q) => {
    await page.bringToFront();
    await page.waitForSelector(q, { visible: true });
    await page.click(q);
  };
  const save = async (page, price) => {
    await click(page, '.add');
    await page.waitForSelector('[name=unit_price_minor]');
    await page.type('[name=unit_price_minor]', price);
    await click(page, '#panel-foot .primary');
    await click(page, '[data-action=commit]');
    await page.waitForSelector('.notice');
  };
  // A server-side shortage must return keyboard focus to the invalid field, after it is enabled.
  await click(p, '.add');
  await p.waitForSelector('#entry-form');
  await p.$eval('[name=quantity]', (field) => { field.focus(); field.select(); });
  await p.type('[name=quantity]', '5');
  await p.type('[name=unit_price_minor]', '1500');
  const shortage = p.waitForResponse((response) =>
    new URL(response.url()).pathname === '/api/preview' && response.request().method() === 'POST');
  await click(p, '#panel-foot .primary');
  assert.equal((await shortage).status(), 409);
  await p.waitForFunction(() => {
    const field = document.querySelector('#entry-form [name=quantity]');
    return field && !field.disabled && field === document.activeElement
      && field.getAttribute('aria-invalid') === 'true'
      && document.querySelector('#err-quantity')?.textContent.includes('не хватает');
  });
  assert.equal(await p.$eval('[name=quantity]', (e) => e.value), '5');
  p.once('dialog', (d) => d.accept());
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  // Contract of the guide's two different denominators, including the geometry a person sees.
  await p.waitForSelector('.ov-costs .fin-track');
  const breakdown = await p.$$eval('.ov-costs .barrow', (rows) =>
    rows.map((row) => {
      const track = row.querySelector('.fin-track'),
        fill = track.firstElementChild;
      return [
        row.querySelector('.fin-fee-name').textContent,
        row.querySelector('.fin-share').textContent,
        fill.getBoundingClientRect().width / track.getBoundingClientRect().width,
      ];
    }),
  );
  assert.deepEqual(
    breakdown.map(([name, percent]) => [name, percent]),
    [
      ['Комиссия', '53,49%'],
      ['Реклама', '25,58%'],
      ['Логистика', '20,93%'],
    ],
  );
  for (const [i, amount] of [690, 330, 270].entries())
    assert.ok(Math.abs(breakdown[i][2] - amount / 1290) < 0.001);
  assert.deepEqual(
    await p.$$eval('.channel-brief tbody tr td:last-child', (xs) => xs.map((x) => x.innerText)),
    ['18,33%', '20,00%'],
  );
  // Three KPIs and all four sources of the profit calculation, on a fresh demo database.
  assert.equal(
    await p.$eval('.win-statement .report-figure', (el) => el.textContent.replace(/\s/g, '')),
    '1610₽',
  );
  assert.match(await p.$eval('.summary-strip', (el) => el.innerText), /Товарные запасы/);
  assert.deepEqual(await p.$$eval('.bridge-source', (xs) => xs.map((el) => el.dataset.open)), [
    'm:all:0:revenue_minor',
    'm:all:0:cogs_minor',
    'm:all:0:expenses_minor',
    'm:all:0:profit_minor',
  ]);
  assert.equal(await p.$eval('.bridge-balance', (e) => e.textContent.replace(/\s/g, '')), 'ПослеFIFO:2900₽');
  assert.equal(
    await p.$eval('.br-equation', (e) => e.textContent.replace(/\s/g, '')),
    '6900−4000−1290=1610₽',
  );
  assert.deepEqual(await p.$$eval('.br-share', (nodes) => nodes.map((e) => e.textContent)), [
    '57,97%',
    '18,70%',
    '23,33%',
  ]);
  const portions = await p.$$eval('.br-part', (nodes) =>
    nodes.map((n) => n.getBoundingClientRect().width / n.closest('svg').getBoundingClientRect().width),
  );
  for (const [i, value] of [4000, 1290, 1610].entries())
    assert.ok(Math.abs(portions[i] - value / 6900) < 1e-5);
  for (const key of ['revenue_minor', 'cogs_minor', 'expenses_minor', 'profit_minor']) {
    await p.bringToFront();
    const selector = '.bridge-source[data-key="flow-' + key + '"]';
    await p.focus(selector);
    await p.keyboard.press('Enter');
    await p.waitForSelector('dialog[open] .fee-sale-row');
    assert.ok(await p.$('dialog[open] [data-open^="sale:"]'));
    assert.equal(await p.$eval('#panel .fee-sales h3', (el) => el.textContent), 'Продажи за период');
    assert.deepEqual(await p.$$eval('#panel .fee-sale-row', (xs) => xs.map((el) => el.dataset.open)), [
      'sale:3',
      'sale:2',
      'sale:1',
    ]);
    assert.ok(
      await p.$$eval('#panel .fee-sale-row', (xs) =>
        xs.every(
          (el) =>
            getComputedStyle(el.firstElementChild).textDecorationLine === 'none' &&
            el.firstElementChild.querySelector('.fee-sale-meta time') &&
            el.getBoundingClientRect().height >= 44,
        ),
      ),
    );

    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog', { hidden: true });
    await p.waitForFunction((k) => document.activeElement?.dataset.key === 'flow-' + k, {}, key);
  }
  // Prove these entry points remain connected to their source data.
  await p.setViewport({ width: 1366, height: 900 });

  // The day sheet must not stretch the neighbouring financial calculation card.
  // Read actual rendered boxes, including on narrow screens after moving the sheet.
  const dayToggle = 'details.day-ledger > summary';
  const geometry = () => p.evaluate(() => {
    const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
    const card = rect('.calculation-panel'), sheet = rect('.day-sheet'), chart = rect('.day-card');
    return [card.height, card.top, card.bottom, chart.bottom, sheet.top, sheet.bottom, sheet.width];
  });
  for (const width of [1366, 390]) {
    await p.setViewport({ width, height: 900 });
    const closed = await geometry();
    await p.focus(dayToggle);
    await p.keyboard.press('Enter');
    await p.waitForSelector('.day-sheet', { visible: true });
    const [height, cardTop, cardBottom, chartBottom, sheetTop, sheetBottom, sheetWidth] = await geometry();
    assert.ok(Math.abs(height - closed[0]) <= 1, 'disclosure stretched the calculation at ' + width);
    assert.ok(sheetTop >= chartBottom - 1 && sheetWidth > 0);
    assert.ok(width > 800 ? sheetTop >= cardBottom - 1 : sheetBottom <= cardTop + 1);
    await p.keyboard.press('Enter');
    await p.waitForSelector('.day-sheet', { hidden: true });
  }
  await p.setViewport({ width: 1366, height: 900 });
  const dateAction = '.day-sheet [data-key="day-table-2026-12-05"]';
  await click(p, dayToggle);
  await p.reload();
  await p.waitForSelector(dateAction, { visible: true });
  await click(p, dateAction);
  await p.waitForFunction(() => location.hash.includes('view=operations'));
  await p.goBack();
  await p.waitForSelector(dateAction, { visible: true });
  await p.waitForFunction((q) => document.activeElement === document.querySelector(q), {}, dateAction);
  await click(p, dayToggle);
  await p.reload();
  await p.waitForSelector(dayToggle, { visible: true });
  await p.waitForSelector('.day-sheet', { hidden: true });
  const normalCost = await p.$eval('.br-row-1 .bridge-amount', (n) => getComputedStyle(n).color);
  assert.equal(await p.$eval('.br-row-2 .bridge-amount', (n) => getComputedStyle(n).color), normalCost);
  assert.notEqual(await p.$eval('.br-row-3 .bridge-amount', (n) => getComputedStyle(n).color), normalCost);
  const neutralAndLoss = await p.$eval('.br-row-1 .bridge-amount', (n) => {
    const probe = document.createElement('span');
    n.parentElement.append(probe);
    try {
      probe.style.color = 'var(--ink)';
      const neutral = getComputedStyle(probe).color;
      probe.style.removeProperty('color');
      probe.className = 'fin-outcome minus';
      return { neutral, loss: getComputedStyle(probe).color };
    } finally {
      probe.remove();
    }
  });
  assert.equal(normalCost, neutralAndLoss.neutral, 'ordinary deductions must use the neutral text colour');
  assert.notEqual(normalCost, neutralAndLoss.loss, 'ordinary deductions must differ from actual losses');

  assert.match(await p.$eval('#products tfoot', (e) => e.innerText), /23,33/);
  await click(p, '.top-expense [data-open="fee:all:commission"]');
  await p.waitForSelector('dialog[open] .fee-sale-row');
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  await click(p, '[data-cut=c]');
  assert.equal(await p.$eval('#brief-title', (e) => e.innerText), 'Расходы по площадкам');
  assert.equal(await p.$eval('#channels-title', (e) => e.innerText), 'Финансовый результат по площадкам');
  const row = '#channels .fin-rows .rowlink';
  await p.$eval(row, (e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const y = await p.evaluate(() => scrollY);
  await click(p, row);
  await p.waitForSelector('dialog[open] .channel-sheet');
  assert.ok(await p.$('#channels .fin-rows .group-selected'));
  assert.equal(await p.evaluate(() => scrollY), y);
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  assert.equal(await p.evaluate(() => scrollY), y);
  await click(p, '[data-cut=p]');
  const matrixGeometry = await p.$eval('.fee-grid .matrix', (t) => {
    const headers = [...t.tHead.rows[0].cells].slice(1),
      cells = [...t.tBodies[0].rows[0].cells].slice(1);
    const rect = (n) => n.getBoundingClientRect(),
      center = (r) => (r.left + r.right) / 2;
    return {
      widths: headers.map((h) => rect(h).width),
      drift: headers
        .slice(0, 2)
        .map((h, i) =>
          Math.abs(center(rect(h.querySelector('.brand'))) - center(rect(cells[i].querySelector('button')))),
        ),
    };
  });
  assert.ok(Math.max(...matrixGeometry.widths) - Math.min(...matrixGeometry.widths) < 1);
  assert.ok(matrixGeometry.drift.every((px) => px < 1));
  for (const [fee, label, amount] of [
    ['commission', 'Комиссия', '690₽'],
    ['logistics', 'Логистика', '270₽'],
    ['advertising', 'Реклама', '330₽'],
  ]) {
    const trigger = '#expenses .fee-grid [data-open="fee:all:' + fee + '"]';
    await click(p, trigger);
    await p.waitForFunction(
      (text) => document.querySelector('dialog[open] #panel-title')?.textContent === text,
      {},
      label,
    );
    await p.waitForSelector('dialog[open] .fee-sale-row');
    assert.equal(await p.$eval('#panel-title', (el) => el.textContent), label);
    assert.equal(await p.$eval('#panel .focus-num', (el) => el.textContent.replace(/\s/g, '')), amount);
    assert.deepEqual(await p.$$eval('.fee-sale-row', (xs) => xs.map((el) => el.dataset.open)), [
      'sale:3',
      'sale:2',
      'sale:1',
    ]);
    await p.focus('.fee-sale-row');
    await p.keyboard.press('Enter');
    await p.waitForSelector('.sd-identity');
    await click(p, '#panel-head [data-action=back]');
    await p.waitForSelector('.fee-sale-row');
    assert.equal(await p.evaluate(() => document.activeElement?.dataset.open), 'sale:3');
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog', { hidden: true });
  }
  for (const [id, profit, sales] of [
    [1, '1410₽', ['ПР-003', 'ПР-001']],
    [2, '200₽', ['ПР-002']],
  ]) {
    await click(p, '.channel-brief [data-open="g:c:' + id + '"]');
    await p.waitForSelector('.ch-sales');
    assert.equal(await p.$eval('.ch-result strong', (el) => el.textContent.replace(/\s/g, '')), profit);
    const action = '[data-action="sales-c-' + id + '"]';
    assert.ok(
      await p.$eval(action, (el) => el.tagName === 'BUTTON' && el.getBoundingClientRect().height >= 44),
    );
    await p.focus(action);
    await p.keyboard.press('Enter');
    await p.waitForSelector('#journal');
    assert.deepEqual(
      await p.$$eval('#journal tbody tr td:first-child', (xs) => xs.map((el) => el.innerText.trim())),
      sales,
    );
    await p.goBack();
    await p.waitForSelector('.channel-brief');
    assert.equal(await p.$('dialog[open]'), null);
  }

  // Edge layouts use the actual shared renderer and money formatter. No mutation to the demo DB.
  const cases = await p.evaluate(async () => {
    const { createFinancials } = await import('/assets/financials.js'),
      h = await import('/assets/views.js');
    const parse = (r, c, e, hasSales = true) => {
      const node = document.createElement('div'),
        keys = ['revenue_minor', 'cogs_minor', 'expenses_minor', 'profit_minor'];
      node.innerHTML = createFinancials(h).bridge(
        Object.fromEntries(keys.map((k, i) => [k, [r, c, e, r - c - e][i].toString()])),
        hasSales,
      );
      return [
        node.firstElementChild.dataset.mode ?? 'empty',
        Boolean(node.querySelector('.br-strip')),
        [...node.querySelectorAll('.br-share')].map((e) => e.textContent.replace(/\s/g, '')),
        node.querySelector('.br-equation')?.textContent.replace(/\s/g, '') ?? '',
      ];
    };
    return [
      parse(300n, 100n, 100n),
      parse(600n, 600n, 0n),
      parse(100n, 120n, 30n),
      parse(0n, 120n, 30n),
      parse(0n, 0n, 0n, false),
      parse(7999999920280001n, 7999999920280000n, 0n),
      parse(0n, 0n, 0n),
    ];
  });
  assert.deepEqual(cases, [
    ['composition', true, ['33,33%', '33,33%', '33,33%'], '3−1−1=1₽'],
    ['composition', true, ['100,00%', '0,00%', '0,00%'], '6−6−0=0₽'],
    ['loss', false, ['120,00%', '30,00%', '−50,00%'], '1−1,20−0,30=−0,50₽'],
    ['no-revenue', false, [], '0−1,20−0,30=−1,50₽'],
    ['empty', false, [], ''],
    ['composition', true, ['100,00%', '0,00%', '<0,01%'], '79999999202800,01−79999999202800−0=0,01₽'],
    ['no-revenue', false, [], '0−0−0=0₽'],
  ]);
  // A raw multi-trillion SVG viewBox can collapse at render time even when its DOM attributes are correct.
  const projected = await p.evaluate(async () => {
    const { createFinancials } = await import('/assets/financials.js'),
      h = await import('/assets/views.js');
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;width:268px;visibility:hidden';
    document.body.append(host);
    try {
      host.innerHTML = createFinancials(h).bridge(
        {
          revenue_minor: '7999999919200000',
          cogs_minor: 1,
          expenses_minor: 0,
          profit_minor: '7999999919199999',
        },
        true,
      );
      const width = host.querySelector('svg').getBoundingClientRect().width;
      return [...host.querySelectorAll('rect')].map((e) => e.getBoundingClientRect().width / width);
    } finally {
      host.remove();
    }
  });
  assert.ok(projected[0] < 1e-8 && projected[1] === 0 && projected[2] > 0.99999);
  const exactPercents = await p.evaluate(async () => {
    const { pct } = await import('/assets/views.js');
    return [pct('-17636684142847143'), pct('-9999999899999990000'), pct(0, -1), pct(null)].map((v) =>
      v.replace(/\s/g, ''),
    );
  });
  assert.deepEqual(exactPercents, [
    '−176366841428471,43%',
    '−99999998999999900,00%',
    '>−0,01%',
    'Нетвыручки',
  ]);
  // Required / reversed dates: point at the actual field, preserve the displayed report until a valid submit.
  const formDate = async (name, value) =>
    p.$eval(
      '#period-form [name="' + name + '"]',
      (field, value) => {
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
      },
      value,
    );
  await click(p, '.date-btn');
  await p.waitForSelector('#period-form');
  await formDate('to', '');
  await click(p, '#period-form .primary');
  assert.equal(
    await p.$eval(
      '#period-form [name=to]',
      (e) => e === document.activeElement && e.getAttribute('aria-invalid') === 'true',
    ),
    true,
  );
  assert.match(await p.$eval('#err-to', (e) => e.textContent), /дату окончания/);
  await formDate('from', '');
  await click(p, '#period-form .primary');
  assert.equal(await p.$eval('#period-form [name=from]', (e) => e === document.activeElement), true);
  assert.equal(await p.$$eval('#period-form [aria-invalid=true]', (xs) => xs.length), 2);
  await formDate('from', '2026-12-07');
  await formDate('to', '2026-12-05');
  await click(p, '#period-form .primary');
  assert.match(await p.$eval('#err-to', (e) => e.textContent), /раньше/);
  await formDate('to', '2026-12-07');
  assert.equal(await p.$eval('#err-to', (e) => e.textContent), '');
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  await p.waitForSelector('.report-figure').catch(async (e) => {
    throw new Error(
      'Report did not return after cancel: ' +
        p.url() +
        ' / ' +
        (await p.evaluate(() => document.body?.innerText ?? 'no body')).slice(0, 200),
    );
  });
  assert.equal(await p.$eval('.report-figure', (e) => e.textContent.replace(/\s/g, '')), '1610₽');
  const pasted = await p.evaluate(async () => {
    const { parseMoney } = await import('/assets/forms.js');
    return [
      '1 234,56',
      '1\u00a0234,56',
      '1\u202f234.56 ₽',
      '9 999 999',
      '1 23',
      '1  234',
      '12 34 567',
      '1,234.56',
      '1e3',
      '1 234 USD',
    ].map((s) => parseMoney(s));
  });
  assert.deepEqual(pasted, [123456, 123456, 123456, 999999900, null, null, null, null, null, null]);

  // Inspect the plotted day through real pointer, keyboard and touch events.
  const dayPosition = async (page, day) => {
    await page.$eval('.day-probe', (el) => el.scrollIntoView({ block: 'center' }));
    return page.$eval(
      '.day-probe',
      (plot, day) => {
        const stem = plot.querySelector('[data-day="' + day + '"]'),
          box = plot.getBoundingClientRect();
        return [
          box.x + (box.width * Number(stem.getAttribute('x1'))) / 300,
          box.y + (box.height * Number(stem.getAttribute('y2'))) / 100,
        ];
      },
      day,
    );
  };
  const reading = (page) =>
    page.$eval('.day-probe', (el) => [
      el.dataset.active,
      el.querySelector('.probe-date').innerText,
      el.querySelector('.probe-value strong').textContent.replace(/\s/g, ''),
      el.querySelector('.probe-empty').hidden,
    ]);
  await p.setViewport({ width: 1366, height: 900 });
  await p.bringToFront();
  const right = await dayPosition(p, '2026-12-07');
  await p.mouse.move(...right);
  assert.deepEqual(await reading(p), ['hover', '7 декабря 2026', '760₽', true]);
  const fit = await p.$eval('.day-probe', (el) => {
    const b = el.getBoundingClientRect(),
      t = el.querySelector('.probe-tip').getBoundingClientRect();
    return t.left >= b.left && t.right <= b.right + 1 && t.top >= b.top && t.bottom <= b.bottom + 1;
  });
  assert.ok(fit);
  await p.mouse.move(1, 1);
  assert.ok(await p.$eval('.probe-tip', (x) => x.hidden));
  await p.focus('.day-probe');
  await p.keyboard.press('End');
  await p.keyboard.press('ArrowLeft');
  assert.deepEqual(await reading(p), ['keyboard', '6 декабря 2026', '200₽', true]);
  await p.keyboard.press('Home');
  assert.deepEqual(await reading(p), ['keyboard', '1 декабря 2026', '0₽', false]);
  await p.keyboard.press('Escape');
  assert.ok(await p.$eval('.probe-tip', (x) => x.hidden));
  await click(p, '[data-series=revenue]');
  assert.ok(await p.$eval('.probe-tip', (x) => x.hidden));
  await p.mouse.move(...(await dayPosition(p, '2026-12-05')));
  assert.deepEqual(await reading(p), ['hover', '5 декабря 2026', '3000₽', true]);
  await click(p, '[data-series=profit]');
  const mobile = await browser.newPage();
  await mobile.setViewport({ width: 320, height: 844, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await mobile.goto(url);
  await mobile.waitForSelector('.day-probe');
  // A custom database cannot be reset: do not advertise the action.
  assert.equal(await mobile.$eval('.ui-demo-tools', (menu) => menu.hidden), true);
  const targets = await mobile.$$eval('.summary-strip button', (buttons) =>
    buttons.map((e) => [e.dataset.key, e.getBoundingClientRect().height]),
  );
  assert.ok(targets.length >= 6 && targets.every(([, height]) => height >= 44), JSON.stringify(targets));
  assert.equal(await mobile.$eval('.mobile-expense', (e) => e.innerText.replace(/\s/g, '')), '1290₽');
  await click(mobile, '.mobile-expense');
  await mobile.waitForSelector('dialog[open] .fee-sale-row');
  await mobile.keyboard.press('Escape');
  await mobile.waitForSelector('dialog', { hidden: true });
  for (const width of [320, 390]) {
    await mobile.setViewport({ width, height: 844, hasTouch: true, isMobile: true });
    const result = await mobile.evaluate(async () => {
      const { overview } = await import('/assets/overview.js');
      const s = { from: '2026-12-01', to: '2026-12-07' };
      const data = await (await fetch('/api/report?' + new URLSearchParams(s))).json();
      data.by_product[0].name = 'Зубная щётка с футляром PRO2026EXTRALONGSPECIAL123456789';
      const host = document.createElement('div');
      host.innerHTML = overview(data, s);
      const old = document.querySelector('#products'),
        next = host.querySelector('#products');
      old.replaceWith(next);
      try {
        const buttons = [...next.querySelectorAll('.fin-cols .rowlink')];
        return (
          buttons.length === 2 &&
          buttons.every((b) => {
            const rect = b.getBoundingClientRect(),
              th = b.closest('th').getBoundingClientRect();
            return (
              rect.width > 0 &&
              rect.left >= th.left - 1 &&
              rect.right <= th.right + 1 &&
              rect.right <= innerWidth &&
              b.scrollWidth <= b.clientWidth + 1
            );
          })
        );
      } finally {
        next.replaceWith(old);
      }
    });
    assert.ok(result, 'Long product title at ' + width);
  }
  await mobile.setViewport({ width: 320, height: 844, hasTouch: true, isMobile: true });

  await mobile.$eval('.day-probe', (el) => el.scrollIntoView({ block: 'center' }));
  const xy = await dayPosition(mobile, '2026-12-07');
  await mobile.touchscreen.tap(...xy.map(Math.round));
  assert.deepEqual(await reading(mobile), ['touch', '7 декабря 2026', '760₽', true]);
  await mobile.touchscreen.tap(...xy.map(Math.round));
  assert.ok(await mobile.$eval('.probe-tip', (x) => x.hidden));
  await mobile.close();
  await p.bringToFront();

  for (const w of [1920, 1366, 1024, 801, 800, 720, 660, 390, 320]) {
    await p.setViewport({ width: w, height: 844 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), w);
    assert.ok(await p.$$eval('.bridge-source', (xs) => xs.every((x) => x.getBoundingClientRect().width > 0)));
  }
  await p.setViewport({ width: 1366, height: 768 });
  await click(p, '[data-series=revenue]');
  assert.match(await p.$eval('#daily-title', (el) => el.innerText), /Выручка/);
  await click(p, '[data-series=profit]');
  assert.match(await p.$eval('#daily-title', (el) => el.innerText), /Прибыль/);
  await click(p, '.day-last');
  await p.waitForSelector('#journal');
  assert.equal(await p.$eval('#journal tbody', (el) => el.rows.length), 1);
  await p.goBack();
  await p.waitForSelector('.day-card');

  await click(p, '[data-cut=c]');
  await click(p, '.date-btn');
  await p.waitForSelector('#period-form');
  await p.$eval('[name=from]', (el) => (el.value = '2026-12-06'));
  await click(p, '#period-form .primary');
  await p.waitForFunction(() => document.querySelector('.report-figure')?.innerText.includes('960'));
  assert.equal(await p.$eval('#c', (e) => e.hidden), false);
  await click(p, '.date-btn');
  await click(p, '[data-action=week]');
  await p.waitForFunction(
    () => document.querySelector('.report-figure')?.innerText.replace(/\s/g, '') === '1610₽',
  );
  await click(p, '.report-figure');
  await click(p, 'dialog [data-open="sale:1"]');
  await p.waitForSelector('.formula');
  assert.match(await p.$eval('.formula', (e) => e.innerText), /650/);
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  await save(other, '12345678,90');
  await p.bringToFront();
  await p.waitForFunction(
    () => document.querySelector('.report-figure')?.innerText.replace(/\s/g, '') === '12346288,90₽',
  );
  for (const width of [1440, 1366, 1024, 768, 390, 320]) {
    await p.setViewport({ width, height: 844 });
    const result = await p.evaluate(() => {
      const amount = document.querySelector('.report-figure'),
        part = amount.querySelector('.digit-group');
      return [
        document.documentElement.scrollWidth,
        amount.innerText.includes('\n'),
        getComputedStyle(part).color,
        getComputedStyle(part).fontSize === getComputedStyle(amount).fontSize,
      ];
    });
    assert.deepEqual(result, [width, false, 'rgb(244, 244, 244)', true]);
  }
  await click(p, '[data-nav=stock]');
  await p.waitForSelector('.stock-grid .act-row');
  assert.equal(
    await p.$eval('.stock-grid .small', (e) => getComputedStyle(e).caretColor),
    'rgba(0, 0, 0, 0)',
  );
  await click(p, '.add');
  await p.waitForSelector('#entry-form');
  await click(p, '.marketplaces input[value="2"]');
  await p.type('[name=quantity]', '7');
  assert.notEqual(
    await p.$eval('input[name=quantity]', (e) => getComputedStyle(e).caretColor),
    'rgba(0, 0, 0, 0)',
  );
  await click(other, '.add');
  await click(other, '[data-kind=receipt]');
  await other.waitForSelector('[name=unit_cost_minor]');
  await other.type('[name=unit_cost_minor]', '900');
  await other.$eval('[name=occurred_on]', (el) => {
    el.value = '2026-12-02';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await click(other, '#panel-foot .primary');
  await click(other, '[data-action=commit]');
  await other.waitForFunction(() => document.querySelector('.notice')?.innerText.includes('Поступление'));
  assert.equal(await p.$eval('.marketplaces input:checked', (e) => e.value), '2');
  assert.match(await p.$eval('input[name=quantity]', (e) => e.value), /7/);
  await p.bringToFront();
  p.once('dialog', (d) => d.accept());
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  await click(p, '[data-nav=overview]');
  await click(p, '.report-figure');
  await click(p, 'dialog [data-open="sale:1"]');
  await p.waitForFunction(() => document.querySelector('.formula')?.innerText.includes('750'));
  const response = await fetch(url + 'api/sales', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      occurred_on: '2026-12-08',
      quantity: 1,
      product_id: 2,
      channel_id: 1,
      unit_price_minor: 0,
      expenses: { commission: 100 },
    }),
  });
  assert.equal(response.status, 201);
  await p.goto(url + '?zero#from=2026-12-08&to=2026-12-08');
  await p.waitForSelector('.channel-brief tbody');
  assert.equal(await p.$eval('.channel-brief tbody tr td:last-child', (e) => e.innerText), 'Нет выручки');
  assert.ok(await p.$('.matrix-unavailable'));
  assert.equal(await p.$eval('.win-meta .yield', (el) => el.innerText), 'Маржа не рассчитывается');
  // Управление вкладками и защита версии без уведомления от стороннего клиента.
  await click(p, '.add');
  await p.waitForSelector('[name=unit_price_minor]');
  await p.type('[name=unit_price_minor]', '1500');
  await click(p, '#panel-foot .primary');
  await p.waitForSelector('[data-action=commit]');
  // Delay delivery of real report responses, not navigation or PHP's calculation.
  const gateScript = await other.evaluateOnNewDocument(() => {
    const originalFetch = window.fetch;
    let resume;
    let released = false;
    const gate = new Promise((resolve) => { resume = resolve; });
    window.testReportGate = {
      release() {
        released = true;
        window.fetch = originalFetch;
        document.documentElement.removeAttribute('data-test-report-held');
        resume();
        delete window.testReportGate;
      },
    };
    window.fetch = async (...args) => {
      const response = await originalFetch.apply(window, args);
      if (!released && new URL(response.url).pathname === '/api/report') {
        document.documentElement.setAttribute('data-test-report-held', '');
        await gate;
      }
      return response;
    };
  });
  try {
    await other.goto(url + '?other#from=2026-12-08&to=2026-12-08');
    await other.waitForSelector('[data-test-report-held]');
    assert.equal(await other.$eval('.add', (button) => button.disabled), true,
      'Add must be unavailable until the initial report is ready');
  } finally {
    await other.evaluate(() => window.testReportGate?.release());
    await other.removeScriptToEvaluateOnNewDocument(gateScript.identifier);
  }
  await other.waitForSelector('.report-figure');
  await click(other, '.add:not(:disabled)');
  await other.waitForSelector('dialog[open] #entry-form [name=product_id]', { visible: true });
  await other.select('[name=product_id]', '2');
  await other.type('[name=unit_price_minor]', '500');
  await click(other, '#panel-foot .primary');
  await click(other, '[data-action=commit]');
  await other.waitForSelector('main .notice');
  await p.bringToFront();
  await p.waitForSelector('dialog .notice');
  assert.match(await p.$eval('dialog', (el) => el.innerText), /−201/);
  const apiSale = async (date, product) => {
    const res = await fetch(url + 'api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        occurred_on: date,
        quantity: 1,
        product_id: product,
        channel_id: 2,
        unit_price_minor: 50000,
      }),
    });
    assert.equal(res.status, 201);
  };
  await apiSale('2027-12-07', 2);
  const stale = p.waitForResponse((r) => r.url().endsWith('/api/sales'));
  await click(p, '[data-action=commit]');
  assert.equal((await stale).status(), 409);
  await p.waitForSelector('[data-action=commit]:not(:disabled)');
  await apiSale('2026-12-08', 1);
  await click(p, '[data-action=commit]');
  await p.waitForFunction(() => document.querySelector('#form-error')?.innerText.includes('не хватает'));
  assert.equal(await p.$('[data-action=commit]'), null);
  await click(p, '[data-action=back]');
  await p.waitForSelector('[name=unit_price_minor]');
  assert.equal(await p.$eval('[name=unit_price_minor]', (el) => el.value), '1500');
  p.once('dialog', (d) => d.accept());
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog', { hidden: true });
  await p.goto(url + '?years#view=operations&from=2026-12-01&to=2027-12-07');
  await p.waitForSelector('.channel-filter');
  for (const width of [320, 1366]) {
    await p.setViewport({ width, height: 844 });
    const rows = await p.$eval('#journal', (el) => el.innerText);
    assert.match(rows, /7 декабря 2026/);
    assert.match(rows, /7 декабря 2027/);
    assert.equal(
      await p.$$eval('.channel-filter img', (images) => images.filter((img) => img.naturalWidth > 0).length),
      2,
    );
    if (
      await p.$eval(
        '.ui-filter-toggle',
        (el) => el.getClientRects().length > 0 && el.getAttribute('aria-expanded') === 'false',
      )
    )
      await click(p, '.ui-filter-toggle');
    await click(p, '.channel-filter input[value="2"]');
    await p.waitForFunction(() => !document.querySelector('#journal .oz'));
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    await click(p, '.channel-filter input[value=""]');
    await p.waitForSelector('#journal .oz');
  }

  // Сервер проводит поступление, но браузер не получает первый ответ.
  await p.goto(url + '?retry');
  await click(p, '.add');
  await click(p, '[data-kind=receipt]');
  await p.waitForSelector('[name=unit_cost_minor]');
  await p.type('[name=unit_cost_minor]', '950');
  await click(p, '#panel-foot .primary');
  await p.waitForSelector('[data-action=commit]');
  const countReceipts = async () => (await (await fetch(url + 'api/report')).json()).receipts.length;
  const before = await countReceipts();
  await p.setRequestInterception(true);
  let interrupted = false;
  const submissions = [];
  p.on('request', async (request) => {
    if (request.url() !== url + 'api/receipts' || request.method() !== 'POST') return request.continue();
    submissions.push([request.headers()['idempotency-key'], request.postData()]);
    if (interrupted) return request.continue();
    interrupted = true;
    const saved = await fetch(request.url(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': request.headers()['idempotency-key'],
      },
      body: request.postData(),
    });
    if (saved.status !== 201) errors.push('Unexpected receipt status ' + saved.status);
    await request.abort('failed');
  });
  await click(p, '[data-action=commit]');
  await p.waitForFunction(
    () => document.querySelector('[data-action=commit]')?.innerText === 'Повторить запрос',
  );
  assert.equal(await p.$('dialog [data-action=back]'), null);
  const retryUrl = p.url();
  await p.evaluate(() => {
    window.__pops = 0;
    addEventListener('popstate', () => window.__pops++);
    history.back();
  });
  await p.waitForFunction((path) => window.__pops >= 2 && location.href === path, {}, retryUrl);
  assert.equal(
    await p.$('#entry-form'),
    null,
    'format or payload cannot be modified while status is unknown',
  );
  p.once('dialog', (d) => d.dismiss());
  await click(p, 'dialog [data-action=close]');
  assert.equal(await p.$eval('[data-action=commit]', (el) => el.innerText), 'Повторить запрос');
  await other.bringToFront();
  await p.bringToFront();
  const replay = p.waitForResponse((r) => r.url() === url + 'api/receipts');
  await click(p, '[data-action=commit]');
  assert.equal((await replay).status(), 200);
  await p.waitForSelector('main .notice');
  assert.equal(await countReceipts(), before + 1);
  assert.equal(submissions.length, 2);
  assert.deepEqual(submissions[1], submissions[0], 'retry retains the original payload and key');

  assert.deepEqual(errors, []);
  console.log(
    'PASS: period, FIFO, large amounts, 6 widths, caret, tabs, draft, zero revenue, preview conflict, dates, filters and lost response',
  );
} finally {
  await browser.close();
  if (server.exitCode === null && server.signalCode === null && server.pid) {
    const exit = once(server, 'exit');
    server.kill();
    await exit;
  }
  for (const suffix of ['', '-wal', '-shm', '-journal'])
    await unlink(db + suffix).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
  await rmdir(tmp);
}
