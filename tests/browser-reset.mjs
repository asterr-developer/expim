// Real two-tab reset, including commits whose request OR response is lost.
// Always copy the server into a private temporary directory: reset tests never use the user's database.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const project = fileURLToPath(new URL('../', import.meta.url));
const temp = await mkdtemp(join(tmpdir(), 'expim-reset-ui-'));
let server, browser;
try {
  for (const dir of ['src', 'database', 'public']) await cp(join(project, dir), join(temp, dir), {recursive: true});
  await mkdir(join(temp, 'var'));
  const sock = createServer().listen(0, '127.0.0.1');
  await once(sock, 'listening');
  const host = '127.0.0.1:' + sock.address().port, url = 'http://' + host;
  await new Promise(resolve => sock.close(resolve));
  const env = {...process.env};
  delete env.EXPIM_DB;
  server = spawn('php', ['-S', host, '-t', 'public', 'public/router.php'], {
    cwd: temp, env, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'],
  });
  await once(server.stderr, 'data', {signal: AbortSignal.timeout(5000)});
  server.stderr.resume();
  browser = await puppeteer.launch({executablePath: process.env.CHROME_PATH, headless: true});
  const first = await browser.newPage(), second = await browser.newPage(), pageErrors = [];
  for (const page of [first, second]) {
    page.setDefaultTimeout(7500);
    page.on('pageerror', e => pageErrors.push(e.message));
    await page.goto(url);
    await page.waitForSelector('.report-figure');
  }
  const click = async (p, selector) => {
    await p.bringToFront();
    await p.waitForSelector(selector, {visible:true});
    await p.click(selector);
  };
  const state = async () => {
    const {sales, summary} = await (await fetch(url + '/api/report')).json();
    return [sales.length, summary.profit_minor];
  };
  const requests = [];
  first.on('request', r => {
    if (r.url() === url + '/api/sales' && r.method() === 'POST') requests.push([r.headers()['idempotency-key'],r.postData()]);
  });
  const reset = async () => {
    await click(second, 'details.ui-demo-tools summary');
    second.once('dialog', d => d.accept());
    const reload = second.waitForNavigation();
    const response = second.waitForResponse(r => r.url() === url + '/api/reset');
    await click(second, '#restart');
    assert.equal((await response).status(), 200);
    await reload;
    await second.waitForSelector('.report-figure');
    assert.deepEqual(await state(), [3,161000]);
  };
  for (const [phase, expectedStatus] of [['Response',410],['Request',409]]) {
    await click(first, '.add');
    await first.waitForSelector('[name=unit_price_minor]');
    assert.equal(await first.$eval('[name=unit_price_minor]', e => e.value), '');
    await first.type('[name=unit_price_minor]', '1500');
    await click(first, '#panel-foot .primary');
    await first.waitForSelector('[data-action=commit]');
    const client = await first.createCDPSession();
    await client.send('Fetch.enable', {patterns:[{urlPattern:'*/api/sales',requestStage:phase}]});
    const intercepted = once(client, 'Fetch.requestPaused', {signal:AbortSignal.timeout(7500)});
    await click(first, '[data-action=commit]');
    const [pause] = await intercepted;
    if (phase === 'Response') assert.equal(pause.responseStatusCode, 201);
    await client.send('Fetch.failRequest', {requestId:pause.requestId,errorReason:'ConnectionReset'});
    await client.send('Fetch.disable');
    await client.detach();
    await first.waitForFunction(() => document.querySelector('[data-action=commit]')?.innerText === 'Повторить запрос');
    assert.deepEqual(await state(), phase === 'Response' ? [4,211000] : [3,161000]);
    await reset();
    const replay = first.waitForResponse(r => r.url() === url + '/api/sales' && r.request().method() === 'POST');
    await click(first, '[data-action=commit]');
    const response = await replay, result = await response.json();
    assert.equal(response.status(), expectedStatus, 'a reset must not resurrect the previous sale');
    assert.equal(phase === 'Response' ? result.fields?.idempotency_key : result.fields?.expected_revision, 'reset');
    assert.equal(requests.length, phase === 'Response' ? 2 : 4);
    assert.deepEqual(requests.at(-2), requests.at(-1), 'retry must retain the exact key and payload');
    await first.waitForSelector('main .notice', {visible:true});
    assert.match(await first.$eval('main .notice', n => n.innerText), /[Дд]емоданные восстановлены/);
    assert.equal(await first.$('dialog[open] [data-action=commit]'), null);
    assert.equal(await first.evaluate(() => document.activeElement?.dataset.key), 'new');
    assert.deepEqual(await state(), [3,161000]);
    console.log('PASS lost ' + phase.toLowerCase() + ' + reset + exact retry → HTTP ' + expectedStatus + ', no write, draft closed');
  }
  await click(first, '.add');
  await first.waitForSelector('[name=unit_price_minor]');
  assert.equal(await first.$eval('[name=unit_price_minor]', e => e.value), '');
  await first.type('[name=unit_price_minor]', '1200');
  await click(first, '#panel-foot .primary');
  await first.waitForSelector('[data-action=commit]');
  assert.deepEqual(await state(), [3,161000], 'new draft preview must not save');
  const fresh = first.waitForResponse(r => r.url() === url + '/api/sales' && r.request().method() === 'POST');
  await click(first, '[data-action=commit]');
  assert.equal((await fresh).status(), 201);
  assert.notEqual(requests.at(-1)[0], requests.at(-2)[0]);
  assert.deepEqual(await state(), [4,181000]);
  assert.deepEqual(pageErrors, []);
  console.log('PASS explicit new sale after reset → new key, HTTP 201, correct profit');
} finally {
  await browser?.close();
  if (server?.pid && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit'); server.kill(); await exited;
  }
  if (dirname(resolve(temp)) !== resolve(tmpdir()) || !basename(temp).startsWith('expim-reset-ui-'))
    throw new Error('Unrecognised temporary path');
  await rm(temp, {recursive:true, force:true});
}

