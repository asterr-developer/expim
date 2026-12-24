// Daily chart inspection. The renderer puts the authoritative date, exact formatted
// amount and raw plotted coordinates on each stem. No requests or recalculation.
const shellOf = (node) => (node instanceof Element ? node.closest('.day-probe') : null);
const current = () => document.querySelector('.day-probe[data-active]');
const indexOf = (el) => Number(el.getAttribute('aria-valuenow')) - 1;
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
let tap = null,
  watching = null;
const observer = new ResizeObserver(() => {
  if (watching?.isConnected && watching.dataset.active) position(watching);
  else release();
});
function release() {
  observer.disconnect();
  watching = null;
}
function hide(el) {
  if (!el) return;
  for (const n of el.querySelectorAll('.probe-marker,.probe-guide,.probe-tip')) n.hidden = true;
  delete el.dataset.active;
  if (watching === el) release();
}
function point(el, i) {
  const n = el.querySelectorAll('.day-column')[i];
  return { x: Number(n.getAttribute('x1')) / 300, y: Number(n.getAttribute('y2')) / 100, data: n.dataset };
}
function nearest(el, clientX) {
  const bounds = el.getBoundingClientRect(),
    nx = clamp((clientX - bounds.left) / bounds.width, 0, 1);
  let nearest = 0,
    best = Infinity;
  for (const [i, n] of [...el.querySelectorAll('.day-column')].entries()) {
    const distance = Math.abs(Number(n.getAttribute('x1')) / 300 - nx);
    if (distance < best) {
      nearest = i;
      best = distance;
    }
  }
  return nearest;
}
function position(el) {
  const { x, y } = point(el, indexOf(el)),
    tip = el.querySelector('.probe-tip');
  const box = el.getBoundingClientRect(),
    label = tip.getBoundingClientRect();
  const px = x * box.width,
    py = y * box.height,
    gap = 11,
    pad = 2;
  const left = px + gap + label.width <= box.width ? px + gap : px - gap - label.width;
  const top = py - gap - label.height >= 0 ? py - gap - label.height : py + gap;
  tip.style.left = clamp(left, pad, box.width - label.width - pad) + 'px';
  tip.style.top = clamp(top, pad, box.height - label.height - pad) + 'px';
  el.style.setProperty('--probe-x', x * 100 + '%');
  el.style.setProperty('--probe-y', y * 100 + '%');
}
function setAmount(node, text) {
  // Line wrapping is permitted only at thousands boundaries; the exact text stays intact.
  const chunks = text.split(/(?<=[\u00a0\u202f ])(?=\d{3})/);
  node.replaceChildren(...chunks.flatMap((part, i) => (i ? [document.createElement('wbr'), part] : [part])));
}
function show(el, index, kind) {
  const i = clamp(index, 0, Number(el.getAttribute('aria-valuemax')) - 1);
  if (el.dataset.active === kind && indexOf(el) === i) return;
  const { data } = point(el, i),
    metric = el.dataset.metric;
  el.dataset.active = kind;
  el.querySelector('.probe-date').textContent = data.date;
  el.querySelector('.probe-value span').textContent = metric;
  setAmount(el.querySelector('.probe-value strong'), data.amount);
  el.querySelector('.probe-empty').hidden = Number(data.count) !== 0;
  el.setAttribute('aria-valuenow', String(i + 1));
  el.setAttribute(
    'aria-valuetext',
    data.date + '. ' + metric + ': ' + data.amount + (Number(data.count) === 0 ? '. Продаж не было.' : '.'),
  );
  for (const n of el.querySelectorAll('.probe-marker,.probe-guide,.probe-tip')) n.hidden = false;
  position(el);
  if (watching !== el) {
    release();
    watching = el;
    observer.observe(el);
  }
}
// Event delegation survives replacement of the chart on metric, period or report change.
document.addEventListener('pointermove', (event) => {
  const el = shellOf(event.target);
  if (tap && tap.id === event.pointerId && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 10) {
    hide(tap.el);
    tap = null;
  }
  if (!el || event.pointerType === 'touch' || event.buttons) return;
  // The bubble never intercepts the plot: moving across it still selects the nearest day.
  show(el, nearest(el, event.clientX), 'hover');
});
document.addEventListener('pointerout', (event) => {
  const el = shellOf(event.target);
  if (el && el.dataset.active === 'hover' && !el.contains(event.relatedTarget)) hide(el);
});
document.addEventListener('pointerdown', (event) => {
  const el = shellOf(event.target),
    active = current();
  if (active && el !== active) hide(active);
  tap =
    el && event.isPrimary && event.button === 0
      ? { el, id: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
});
document.addEventListener('pointercancel', () => {
  if (tap) hide(tap.el);
  tap = null;
});
document.addEventListener(
  'scroll',
  () => {
    const el = current();
    if (el?.dataset.active === 'touch') hide(el);
  },
  { capture: true, passive: true },
);
document.addEventListener('pointerup', (event) => {
  const t = tap;
  tap = null;
  if (
    !t ||
    t.id !== event.pointerId ||
    shellOf(event.target) !== t.el ||
    Math.hypot(event.clientX - t.x, event.clientY - t.y) > 10
  )
    return;
  const i = nearest(t.el, event.clientX);
  if (event.pointerType === 'touch' || event.pointerType === 'pen') {
    if (t.el.dataset.active === 'touch' && indexOf(t.el) === i) hide(t.el);
    else show(t.el, i, 'touch');
  } else show(t.el, i, 'hover');
});
document.addEventListener('focusin', (event) => {
  const el = shellOf(event.target);
  if (el && !tap && el.matches(':focus-visible')) show(el, indexOf(el), 'keyboard');
});
document.addEventListener('focusout', (event) => {
  const el = shellOf(event.target);
  if (el && !el.contains(event.relatedTarget)) hide(el);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const el = current();
    if (el) {
      hide(el);
      event.preventDefault();
    }
    return;
  }
  const el = shellOf(event.target);
  if (!el || event.altKey || event.metaKey || event.ctrlKey) return;
  const i = indexOf(el),
    last = Number(el.getAttribute('aria-valuemax')) - 1;
  const keys = {
    ArrowLeft: i - 1,
    ArrowDown: i - 1,
    ArrowRight: i + 1,
    ArrowUp: i + 1,
    Home: 0,
    End: last,
    PageDown: i - 7,
    PageUp: i + 7,
  };
  if (Object.hasOwn(keys, event.key)) {
    event.preventDefault();
    show(el, keys[event.key], 'keyboard');
  }
});
window.addEventListener('blur', () => {
  hide(current());
  tap = null;
});
