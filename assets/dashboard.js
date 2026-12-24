import { groupWideNumbers } from './numbers.js';
import { api, post } from './api.js';
import { base, iso, url, read } from './location.js';
import './day-probe.js';
import { overview, daily } from './overview.js';
import { journal, stocks } from './registers.js';
import { groupPanel, metricPanel, feePanel, documentPanel } from './panels.js';
import { brand, esc, money, period, date, open, act, empty, heading, titles } from './views.js';
import { newDraft, draftFoot, feeSummary, entryPanel, payload, previewPanel, periodPanel } from './forms.js';
const $ = (q) => document.querySelector(q),
  D = $('#panel'),
  main = $('#content'),
  addButton = document.querySelector('.add'),
  head = $('#panel-head'),
  body = $('#panel-body'),
  foot = $('#panel-foot');
let s = read(),
  rev = 0,
  report = null,
  reportKey = '',
  mainKey = '',
  cut = 'p',
  daySeries = 'profit',
  draft = null,
  notice = null,
  pendingBase = null,
  skipGuard = false,
  busy = false,
  idx = history.state?.idx ?? 0;
const filterDisclosure = new Map();
const filterScope = () => s.view + ':' + (s.view === 'operations' ? s.tab : '');
function syncFilterPanel() {
  const bar = main.querySelector('.ui-filterbar');
  if (!bar) return;
  const open = filterDisclosure.get(filterScope()) || false;
  bar.classList.toggle('is-open', open);
  bar.querySelector('[data-action="toggle-filters"]').setAttribute('aria-expanded', String(open));
}
function focusFilterBar() {
  const toggle = main.querySelector('[data-action="toggle-filters"]');
  (toggle?.getClientRects().length ? toggle : main.querySelector('[data-filter="product"]'))?.focus({
    preventScroll: true,
  });
}
document.addEventListener(
  'toggle',
  (e) => {
    if (e.target.id === 'entry-fees' && e.target.isConnected && draft?.kind === 'sale')
      draft.feesOpen = e.target.open;
  },
  true,
);
document.addEventListener('click', (e) => {
  const tools = document.querySelector('.ui-demo-tools[open]');
  if (tools && !tools.contains(e.target)) tools.open = false;
});
document.addEventListener('keydown', (e) => {
  const tools = document.querySelector('.ui-demo-tools[open]');
  if (e.key === 'Escape' && tools?.contains(document.activeElement)) {
    tools.open = false;
    tools.querySelector('summary').focus();
    e.preventDefault();
  }
});
const top = () => s.path.at(-1),
  keyReport = (n) => n.from + '_' + n.to;
history.replaceState({ ...history.state, idx, depth: history.state?.depth || 0 }, '', url(s));
function restoreKey(scope, key) {
  if (!key) return false;
  let el = [...scope.querySelectorAll('[data-key]')].find(
    (e) => e.dataset.key === key && e.getClientRects().length,
  );
  if (el) {
    el.focus({ preventScroll: true });
    return true;
  }
  return false;
}
function remember() {
  const e = document.activeElement;
  history.replaceState(
    {
      ...history.state,
      idx,
      sy: window.scrollY,
      py: body.scrollTop,
      expanded: [...main.querySelectorAll('details[data-expand][open]')].map((x) => x.dataset.expand),
      f: e?.dataset.key || '',
      t: $('#panel-title')?.textContent || '',
    },
    '',
  );
}
function transition(n, mode = 'push', depth = 0) {
  if (mode === 'push') {
    remember();
    idx++;
    history.pushState({ idx, depth, sy: window.scrollY }, '', url(n));
  } else history.replaceState({ idx, depth }, '', url(n));
  s = n;
  draw();
}
function freshRoot(view, more = {}) {
  return { ...s, view, tab: 'sale', product: '', channel: '', path: [], ...more };
}
function allowedExit() {
  if (busy) return false;
  if (draft?.pending)
    return confirm('Сервер мог уже сохранить операцию. Закрыть форму без повторной проверки?');
  return !draft?.dirty || confirm('Закрыть форму и потерять несохранённые изменения?');
}
function goBase(n, closeOnly = false) {
  // A native date chooser and its dialog can both emit cancel for one Escape.
  if (pendingBase || !allowedExit()) return;
  draft = null;
  const depth = history.state?.depth || 0;
  if (s.path.length && depth > 0) {
    skipGuard = true;
    pendingBase = { n, closeOnly };
    history.go(-depth);
    return;
  }
  if (closeOnly) {
    transition(n, 'replace', 0);
  } else transition(n, s.path.length ? 'replace' : 'push', 0);
}
function pushPanel(token) {
  if (busy || draft?.pending || top() === token) return;
  const ancestor = s.path.lastIndexOf(token);
  if (ancestor >= 0) {
    const distance = s.path.length - 1 - ancestor;
    if ((history.state?.depth || 0) >= distance) history.go(-distance);
    else transition({ ...s, path: s.path.slice(0, ancestor + 1) }, 'replace', 0);
    return;
  }
  if (s.path.length >= 16) return;
  if (token === 'entry') draft = newDraft(s, report);
  transition({ ...s, path: [...s.path, token] }, 'push', (history.state?.depth || 0) + 1);
}
function back() {
  if (busy || draft?.pending) return;
  if (s.path.length <= 1) return goBase({ ...s, path: [] }, true);
  if ((history.state?.depth || 0) > 0) history.back();
  else transition({ ...s, path: s.path.slice(0, -1) }, 'replace', 0);
}
window.addEventListener('popstate', () => {
  let n = read(),
    h = history.state || {};
  // On the return leg from a blocked Back, keep the exact live retry panel; no redraw or fetch.
  if (!skipGuard && draft?.pending && h.idx === idx && url(n) === url(s)) return;
  // Browser Back from an uncertain commit must not reopen an editable copy of that submission.
  // Return to the retry screen; an intentional exit from the form is separately confirmed.
  if (!skipGuard && draft?.pending && n.path.includes('entry') && url(n) !== url(s)) {
    const diff = idx - (h.idx ?? idx);
    if (diff) history.go(diff);
    else history.replaceState({ ...h, idx, depth: s.path.length }, '', url(s));
    return;
  }
  if (
    busy ||
    (!skipGuard &&
      (draft?.dirty || draft?.pending) &&
      s.path.includes('entry') &&
      !n.path.includes('entry') &&
      !allowedExit())
  ) {
    let diff = idx - (h.idx ?? idx - 1);
    if (diff) history.go(diff);
    return;
  }
  skipGuard = false;
  idx = h.idx ?? 0;
  if (!n.path.includes('entry')) draft = null;
  if (pendingBase) {
    let { n: dest, closeOnly } = pendingBase;
    pendingBase = null;
    s = n;
    if (!closeOnly && url(n) !== url(dest)) {
      transition(dest, 'push', 0);
      return;
    }
    if (!closeOnly) {
      history.replaceState({ idx, depth: 0 }, '', url(dest));
      n = dest;
    }
  }
  s = n;
  draw(true);
});
window.addEventListener('beforeunload', (e) => {
  if (!s.path.length && main.querySelector('details.day-ledger')) remember();
  if (draft?.dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});
// Insert legal wrap points between whole thousands groups without splitting a group, kopecks, or its unit.
function noticeHTML() {
  if (!notice) return '';
  return (
    '<div class="notice" role="status"><span>' +
    esc(notice.message) +
    '</span>' +
    (notice.doc ? act('show-saved', 'Показать запись от ' + date(notice.date, true)) : '') +
    act('hide-notice', 'Закрыть') +
    '</div>'
  );
}
// Keep the native date picker and ISO payload. A month spelled out in Russian is
// unambiguous even when the browser renders the input as month/day/year.
function bindNativeDate(field) {
  const label = field.labels?.[0];
  if (!label) return;
  const wrap = document.createElement('div'),
    hint = document.createElement('span');
  wrap.className = 'date-field';
  hint.className = 'small date-caption';
  hint.id = 'date-caption-' + field.name;
  label.before(wrap);
  wrap.append(label, hint);
  field.setAttribute(
    'aria-describedby',
    [field.getAttribute('aria-describedby'), hint.id].filter(Boolean).join(' '),
  );
  const update = () => {
    hint.textContent = field.valueAsDate && field.validity.valid ? date(field.value, true) : '';
  };
  update();
  field.addEventListener('input', update);
  field.addEventListener('change', update);
}
// A long read-only preview has no in-body tab stop. Make the actual scroller
// keyboard reachable only in that state; preserving the heading as its initial focus.
function syncPreviewScroller() {
  const active =
    D.open &&
    top() === 'preview' &&
    body.scrollHeight > body.clientHeight + 1 &&
    ![
      ...body.querySelectorAll('button:not(:disabled),a[href],input,select,textarea,summary,[tabindex="0"]'),
    ].some((el) => el.getClientRects().length);
  if (active) {
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', 'Расчёт операции перед сохранением');
  } else {
    body.removeAttribute('tabindex');
    body.removeAttribute('role');
    body.removeAttribute('aria-label');
  }
}
new ResizeObserver(syncPreviewScroller).observe(body);

function panel(p, restoring) {
  const meta = history.state || {},
    path = s.path,
    parent = path.at(-2),
    backLabel =
      parent === 'entry'
        ? 'К вводу'
        : parent?.startsWith('sale:')
          ? 'К продаже'
          : parent?.startsWith('fee:')
            ? 'К статье расходов'
            : 'Назад';
  head.innerHTML =
    (path.length > 1 && !draft?.pending ? act('back', '‹ ' + backLabel, 'back') : '') +
    '<div class="bar"><h2 id="panel-title" tabindex="-1">' +
    (p.channel ? brand(p.channel.name, p.channel.code) : esc(p.title)) +
    '</h2><button type="button" class="close" data-action="close" aria-label="Закрыть">×</button></div>';
  body.innerHTML = p.body;
  body.querySelectorAll('input[type=date]').forEach(bindNativeDate);
  foot.innerHTML = p.foot || '';
  groupWideNumbers(body);
  groupWideNumbers(foot);
  if (!D.open) D.showModal();
  syncPreviewScroller();
  document.title = p.title + ' · EXPIM';
  if (restoring) {
    window.scrollTo(0, meta.sy || 0);
    body.scrollTop = meta.py || 0;
    if (!restoreKey(D, meta.f)) $('#panel-title').focus({ preventScroll: true });
  } else {
    body.scrollTop = 0;
    $('#panel-title').focus({ preventScroll: true });
  }
}
function baseFocus(restoring) {
  const h = history.state || {};
  if (restoring) {
    if (!restoreKey(document, h.f)) document.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, h.sy || 0);
  } else if (s.path.length === 0) {
    $('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function highlightGroup() {
  for (const node of main.querySelectorAll('.group-selected')) node.classList.remove('group-selected');
  const match = s.path.map((token) => /^(?:g|m):([pc]):(\d+)/.exec(token)).find(Boolean);
  if (!match) return;
  const section = main.querySelector(match[1] === 'p' ? '#products' : '#channels');
  if (!section) return;
  for (const link of section.querySelectorAll('[data-open="g:' + match[1] + ':' + match[2] + '"]')) {
    const cell = link.closest('th');
    const table = cell.closest('table');
    if (table.classList.contains('fin-cols')) {
      for (const row of table.rows) row.cells[cell.cellIndex]?.classList.add('group-selected');
    } else cell.closest('tr').classList.add('group-selected');
  }
}
async function draw(restoring = false, background = false) {
  const stamp = ++rev;
  const rk = keyReport(s),
    mk = [rk, s.view, s.tab, s.product, s.channel, notice?.message].join('|');
  // The form needs the report's product and marketplace lists.
  addButton.disabled = !report || keyReport(report.period) !== rk;
  document.querySelectorAll('nav a').forEach((e) => {
    if (e.dataset.nav === s.view) e.setAttribute('aria-current', 'page');
    else e.removeAttribute('aria-current');
    e.href = url(freshRoot(e.dataset.nav));
  });
  document.title = titles[s.view] + ' · EXPIM';
  try {
    if (reportKey !== rk || !report) {
      const samePeriod = report && keyReport(report.period) === rk;
      const params = new URLSearchParams({ from: s.from, to: s.to });
      if (samePeriod) {
        params.set('known', report.version);
        if (s.path.length && !D.open)
          panel(
            { title: 'Детализация', body: '<p class="state-loading" role="status">Проверяем данные…</p>' },
            false,
          );
      } else {
        main.innerHTML =
          heading(s) +
          '<p class="state-loading" role="status">Загружаем демо и отчёт за ' +
          period(s.from, s.to) +
          '…<br>Первый запуск загружает PHP и SQLite (18 МБ). Данные сохраняются только в вашем браузере.</p>';
        mainKey = '';
      }
      const d = await api('/api/report?' + params);
      if (stamp !== rev) return;
      main.querySelector('.stale-report')?.remove();
      reportKey = rk;
      if (!d.unchanged) {
        report = d;
        mainKey = '';
      } else if (background && mainKey === mk) return;
    }
    if (mainKey !== mk) {
      main.classList.toggle(
        'big-numbers',
        s.view === 'overview' &&
          ['profit_minor', 'revenue_minor', 'cogs_minor', 'expenses_minor', 'stock_value_minor'].some(
            (k) => Math.abs(report.summary[k]) >= 10000000000,
          ),
      );
      main.innerHTML =
        heading(s) +
        noticeHTML() +
        (s.view === 'overview'
          ? overview(report, s, cut, daySeries)
          : s.view === 'stock'
            ? stocks(report, s)
            : journal(report, s));
      syncFilterPanel();
      groupWideNumbers(main);
      mainKey = mk;
    }
    addButton.disabled = false;
    highlightGroup();
    if (!s.path.length) {
      if (D.open) D.close();
      if (restoring && Array.isArray(history.state?.expanded))
        for (const item of main.querySelectorAll('details[data-expand]'))
          item.open = history.state.expanded.includes(item.dataset.expand);
      baseFocus(restoring);
      return;
    }
    let tok = top(),
      [type, k, id, metric] = tok.split(':'),
      p;
    if (type === 'period') p = periodPanel(s);
    else if (type === 'g') p = groupPanel(report, s, k, id);
    else if (type === 'm') p = metricPanel(report, s, k, id, metric);
    else if (type === 'fee') p = feePanel(report, s, k, id);
    else if ((type === 'sale' || type === 'receipt') && /^\d+$/.test(k || '')) {
      panel(
        { title: 'Документ', body: '<p class="state-loading" role="status">Загружаем документ…</p>' },
        false,
      );
      const row = await api(
        '/api/' + (type === 'sale' ? 'sales/' : 'receipts/') + k + '?to=' + encodeURIComponent(s.to),
      );
      if (stamp !== rev) return;
      p = documentPanel(row, type, s);
    } else if (type === 'entry') {
      if (!draft) draft = newDraft(s, report);
      p = entryPanel(draft, report);
    } else if (type === 'preview' && draft) {
      if (!draft.preview) {
        if (!(await retrievePreview(false))) {
          if (stamp === rev) back();
          return;
        }
      }
      if (stamp !== rev) return;
      p = previewPanel(draft, s);
    }
    if (!p)
      p = {
        title: 'Документ недоступен',
        body: empty('Данные не найдены', 'Вернитесь в отчёт и откройте нужную запись снова.'),
      };
    panel(p, restoring);
  } catch (e) {
    if (stamp !== rev) return;
    if (report && keyReport(report.period) === rk && mainKey === mk && reportKey !== rk) {
      if (!main.querySelector('.stale-report'))
        main.insertAdjacentHTML(
          'afterbegin',
          '<div class="notice stale-report" role="alert">Показаны последние загруженные данные. ' +
            esc(e.message) +
            act('retry', 'Обновить') +
            '</div>',
        );
      if (!s.path.length) {
        if (D.open) D.close();
        highlightGroup();
        baseFocus(restoring);
        return;
      }
    } else mainKey = '';
    if (s.path.length)
      panel(
        {
          title: 'Не удалось открыть данные',
          body: '<p class="error" role="alert">' + esc(e.message) + '</p>' + act('retry', 'Повторить'),
        },
        false,
      );
    else {
      if (D.open) D.close();
      main.innerHTML =
        heading(s) + '<p class="error" role="alert">' + esc(e.message) + '</p>' + act('retry', 'Повторить');
    }
  }
}
function fieldsError(err, fields = {}) {
  let form = $('#entry-form'),
    box = $('#form-error');
  if (box) box.textContent = err || '';
  if (!form) return;
  let first;
  for (const el of form.elements) {
    if (!el.name) continue;
    const msg = String(fields[el.name] || fields['expenses.' + el.name] || '');
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const slot = document.getElementById('err-' + el.name);
    if (slot) slot.textContent = msg;
    if (msg && el.closest('#entry-fees')) {
      el.closest('#entry-fees').open = true;
      if (draft) draft.feesOpen = true;
    }
    if (msg && !first) first = el;
  }
  if (first) first.focus();
}
function loading(on) {
  busy = on;
  for (const el of D.querySelectorAll('button,input,select')) el.disabled = on;
  if (on) D.setAttribute('aria-busy', 'true');
  else D.removeAttribute('aria-busy');
}
let previewError;
async function retrievePreview(show = true) {
  if (!draft || busy) return false;
  const { b, fields } = payload(draft);
  if (Object.keys(fields).length) {
    if (show) fieldsError('Проверьте отмеченные поля.', fields);
    return false;
  }
  if (show) fieldsError('');
  loading(true);
  let problem;
  try {
    const p = await post('/api/preview', { kind: draft.kind, ...b, from: s.from, to: s.to });
    draft.preview = p;
    return true;
  } catch (e) {
    previewError = e.message;
    problem = e;
    return false;
  } finally {
    loading(false);
    if (show && problem) fieldsError(problem.message, problem.fields);
  }
}
// The demo was restored. A retry or a preview from its previous generation cannot create a new sale.
function discardResetDraft() {
  draft.dirty = draft.pending = false;
  draft.uncertainRequest = null;
  report = null;
  reportKey = mainKey = '';
  notice = { message: 'Демоданные восстановлены. Запись по прежней форме не добавлена. Если операция нужна, добавьте её заново.' };
  loading(false);
  goBase({ ...s, path: [] }, true);
}
const previewEpoch = (revision) => /^v2:(\d+):/.exec(revision)?.[1];
async function commit() {
  if (busy || !draft?.preview) return;
  const x = draft;
  const request = x.uncertainRequest ?? {
    kind: x.kind,
    key: x.key,
    body: { ...payload(x).b, expected_revision: x.preview.revision },
  };
  fieldsError('');
  loading(true);
  try {
    const r = await post(
      '/api/' + (request.kind === 'sale' ? 'sales' : 'receipts'),
      request.body,
      request.key,
    );
    const outside = r.occurred_on < s.from || r.occurred_on > s.to,
      pre = x.preview.operation,
      changed = x.kind === 'sale' && (pre.cogs_minor !== r.cogs_minor || pre.profit_minor !== r.profit_minor),
      actual = changed
        ? ' Расчёт обновился при сохранении: себестоимость ' +
          money(r.cogs_minor) +
          ', ' +
          (r.profit_minor < 0 ? 'убыток ' : 'прибыль ') +
          money(Math.abs(r.profit_minor)) +
          '.'
        : '';
    notice = {
      message:
        (x.kind === 'sale' ? 'Продажа ' : 'Поступление ') +
        r.document_no +
        (x.kind === 'sale' ? ' добавлена.' : ' добавлено.') +
        (outside ? ' Запись за пределами периода.' : '') +
        actual,
      doc: x.kind + ':' + r.id,
      date: r.occurred_on,
      kind: x.kind,
    };
    x.uncertainRequest = null;
    x.pending = false;
    x.dirty = false;
    report = null;
    reportKey = '';
    mainKey = '';
    updates?.postMessage('saved');
    loading(false);
    goBase({ ...s, path: [] }, true);
  } catch (e) {
    x.pending = !e.status || e.status >= 500;
    x.uncertainRequest = x.pending ? request : null;
    if (x.pending) {
      reportKey = '';
      loading(false);
      panel(previewPanel(x, s), false);
      return;
    }
    if ((e.status === 410 && e.fields?.idempotency_key === 'reset') ||
        (e.status === 409 && e.fields?.expected_revision === 'reset')) {
      discardResetDraft();
      return;
    }
    if (e.fields?.expected_revision === 'stale') {
      loading(false);
      await refreshPreview(true);
      return;
    }
    fieldsError(
      e.message +
        (e.status === 409
          ? ' Вернитесь к вводу и уточните данные.'
          : ' Повтор использует тот же ключ операции.'),
      e.fields,
    );
    loading(false);
  }
}
function periodProblems(form, from, to) {
  const errors = {};
  for (const [k, v, label] of [
    ['from', from, 'начала'],
    ['to', to, 'окончания'],
  ]) {
    if (!v && !form?.elements[k]?.validity.badInput) errors[k] = 'Укажите дату ' + label + ' периода.';
    else if (!iso(v)) errors[k] = 'Введите существующую дату ' + label + ' периода.';
  }
  if (!Object.keys(errors).length && from > to) errors.to = 'Дата окончания раньше даты начала.';
  return errors;
}
function periodErrors(form, errors, submit) {
  let first = null;
  for (const k of ['from', 'to']) {
    const field = form.elements[k],
      slot = form.querySelector('#err-' + k);
    const message = errors[k] && (submit || field.hasAttribute('aria-invalid')) ? errors[k] : '';
    slot.textContent = message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      first ??= field;
    } else field.removeAttribute('aria-invalid');
  }
  form.querySelector('#period-error').textContent =
    submit && Object.keys(errors).length ? 'Проверьте отмеченные даты.' : '';
  if (submit && first) first.focus();
}
function applyPeriod(from, to) {
  const form = document.querySelector('#period-form'),
    errors = periodProblems(form, from, to);
  if (Object.keys(errors).length) {
    if (form) periodErrors(form, errors, true);
    return;
  }
  notice = null;
  goBase({ ...s, from, to, path: [] });
}

document.addEventListener('submit', async (e) => {
  if (e.target.id === 'period-form') {
    e.preventDefault();
    applyPeriod(e.target.elements.from.value, e.target.elements.to.value);
  } else if (e.target.id === 'entry-form') {
    e.preventDefault();
    if (!busy && (draft?.pending || (await retrievePreview()))) pushPanel('preview');
  }
});
document.addEventListener('input', (e) => {
  const periods = e.target.closest('#period-form');
  if (periods && periods.querySelector('[aria-invalid]')) {
    periodErrors(
      periods,
      periodProblems(periods, periods.elements.from.value, periods.elements.to.value),
      false,
    );
  }
  if (e.target.closest('#entry-form') && e.target.name && draft && !draft.pending) {
    let el = e.target;
    draft[el.name] = el.value;
    draft.dirty = true;
    draft.preview = null;
    draft.pending = false;
    draft.key = crypto.randomUUID();
    let slot = document.getElementById('err-' + el.name);
    if (slot) slot.textContent = '';
    el.removeAttribute('aria-invalid');
    if ($('#form-error')) $('#form-error').textContent = '';
    if ($('#entry-values')) $('#entry-values').textContent = draftFoot(draft);
    if ($('#entry-fees-total')) $('#entry-fees-total').textContent = feeSummary(draft);
  }
});
document.addEventListener('change', (e) => {
  const field = e.target.dataset.filter;
  if (!field) return;
  transition({ ...s, [field]: e.target.value, path: [] }, 'push', 0);
  main
    .querySelector(field === 'channel' ? '[data-filter="channel"]:checked' : '[data-filter="product"]')
    ?.focus({ preventScroll: true });
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('button,a');
  if (!el || el.disabled || busy) return;
  if (el.matches('a.skip')) {
    e.preventDefault();
    main.focus();
    return;
  }
  if (el.dataset.nav) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (s.view !== el.dataset.nav || s.path.length) {
      notice = null;
      goBase(freshRoot(el.dataset.nav));
    }
    return;
  }
  if (el.dataset.series && report && s.view === 'overview') {
    const series = el.dataset.series;
    if (!['profit', 'revenue'].includes(series) || daySeries === series) return;
    const previous = main.querySelector('.day-card'),
      expanded = !!previous?.querySelector('.day-ledger[open]');
    if (!previous) return;
    daySeries = series;
    // The ledger lists both metrics; switching series only replaces the chart.
    previous.outerHTML = daily(report, s, series, false);
    const next = main.querySelector('.day-card');
    groupWideNumbers(next);
    if (expanded) next.querySelector('.day-ledger').open = true;
    next.querySelector('[data-series="' + series + '"]').focus({ preventScroll: true });
    return;
  }
  if (el.dataset.open) {
    if (report) {
      if (!D.open && !['entry', 'period'].includes(el.dataset.open)) reportKey = '';
      pushPanel(el.dataset.open);
    }
    return;
  }
  if (el.dataset.kind) {
    if (!draft || draft.kind === el.dataset.kind) return;
    draft.kind = el.dataset.kind;
    draft.preview = null;
    draft.pending = false;
    draft.key = crypto.randomUUID();
    draft.dirty = true;
    panel(entryPanel(draft, report), false);
    D.querySelector('[data-kind="' + draft.kind + '"]').focus();
    return;
  }
  if (el.dataset.tab) {
    if (s.tab !== el.dataset.tab) transition({ ...s, tab: el.dataset.tab, path: [] });
    return;
  }
  const a = el.dataset.action;
  if (!a) return;
  if (a === 'close') goBase({ ...s, path: [] }, true);
  else if (a === 'back') back();
  else if (a === 'week') applyPeriod(base.from, base.to);
  else if (a === 'retry') {
    reportKey = '';
    draw();
  } else if (a === 'refresh-preview') refreshPreview(true);
  else if (a === 'commit') commit();
  else if (a === 'hide-notice') {
    notice = null;
    mainKey = '';
    draw();
  } else if (a === 'show-saved' && notice?.doc) {
    const n = notice,
      off = n.date < s.from || n.date > s.to;
    goBase({
      ...freshRoot('operations', { tab: n.kind, from: off ? n.date : s.from, to: off ? n.date : s.to }),
      path: [n.doc],
    });
  } else if (a.startsWith('day:') && iso(a.slice(4))) {
    const day = a.slice(4);
    goBase(freshRoot('operations', { tab: 'sale', from: day, to: day }));
  } else if (a === 'stock') goBase(freshRoot('stock'));
  else if (a === 'sales' || a === 'receipts')
    goBase(freshRoot('operations', { tab: a === 'sales' ? 'sale' : 'receipt' }));
  else if (a.startsWith('sales-')) {
    const [, k, id] = a.split('-');
    goBase(freshRoot('operations', { [k === 'p' ? 'product' : 'channel']: id }));
  } else if (a === 'toggle-filters') {
    filterDisclosure.set(filterScope(), !filterDisclosure.get(filterScope()));
    syncFilterPanel();
  } else if (['clear-filter', 'remove-product', 'remove-channel'].includes(a)) {
    const next = { ...s, path: [] };
    if (a !== 'remove-channel') next.product = '';
    if (a !== 'remove-product' && s.view === 'operations' && s.tab === 'sale') next.channel = '';
    transition(next);
    focusFilterBar();
  } else if (a.startsWith('jump-')) {
    if (a === 'jump-channels') {
      document.querySelector('[data-cut="c"]')?.click();
    }
    const h = document.getElementById(a.slice(5) + '-title');
    h?.focus({ preventScroll: true });
    h?.scrollIntoView();
  }
});
D.addEventListener('cancel', (e) => {
  e.preventDefault();
  goBase({ ...s, path: [] }, true);
});
D.addEventListener('click', (e) => {
  if (e.target === D && e.clientX < D.getBoundingClientRect().left) goBase({ ...s, path: [] }, true);
});
const updates = typeof BroadcastChannel === 'function' ? new BroadcastChannel('expim-ledger') : null;
async function refreshPreview(force = false) {
  if (top() !== 'preview' || !draft?.preview || draft.pending || busy) return;
  const previous = draft.preview.revision;
  if (!(await retrievePreview())) {
    panel(
      {
        title: 'Проверка операции',
        body: '<p id="form-error" class="error" role="alert"></p>',
        foot: act('back', 'К вводу') + act('refresh-preview', 'Пересчитать', 'primary'),
      },
      false,
    );
    fieldsError(previewError);
    return;
  }
  if (previewEpoch(previous) !== previewEpoch(draft.preview.revision)) {
    discardResetDraft();
    return;
  }
  if (force || previous !== draft.preview.revision || !D.querySelector('[data-action=commit]')) {
    const view = previewPanel(draft, s);
    if (previous !== draft.preview.revision)
      view.body =
        '<p role="status" class="notice">Данные изменились. Проверьте обновлённый расчёт перед сохранением.</p>' +
        view.body;
    panel(view, false);
  }
}
function refreshLedger() {
  reportKey = '';
  if (top() === 'preview') return refreshPreview();
  if (busy || s.path.some((t) => ['entry', 'period'].includes(t))) return;
  remember();
  draw(true, true);
}
if (updates)
  updates.onmessage = () => {
    notice = null;
    refreshLedger();
  };
window.addEventListener('focus', refreshLedger);
draw(true);
document.addEventListener('click', async (e) => {
  const cutButton = e.target.closest('[data-cut]');
  if (cutButton) cut = cutButton.dataset.cut;
  if (cutButton)
    document.querySelectorAll('[data-cut]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === cutButton));
      document.getElementById(b.dataset.cut).hidden = b !== cutButton;
    });
  if (
    e.target.id === 'restart' &&
    !busy &&
    confirm('Удалить все добавленные операции и восстановить шесть исходных документов?')
  ) {
    busy = true;
    try {
      await api('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'demo' }),
      });
      updates?.postMessage('reset');
      location.replace(location.pathname);
      location.reload();
    } catch (error) {
      alert(error.message);
      busy = false;
    }
  }
});
document.addEventListener('click', (event) => {
  const row = event.target.closest('.results tbody tr');
  if (row && !event.target.closest('button')) row.querySelector('button').click();
});
