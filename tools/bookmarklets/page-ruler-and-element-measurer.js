const ui = panel('page-ruler-and-element-measurer', 'Page Ruler & Element Measurer');
node(ui.root, 'style', `
  section{position:relative;z-index:2147483647;overflow-wrap:anywhere}
  section.folded>:not(header){display:none}
  header strong{flex:1}
  .modes{display:flex;gap:6px;margin:8px 0}
  .modes button[aria-pressed="true"]{background:#164ea6;color:white}
  .readout{background:#f4f7fc;border:1px solid #d5e0f0;border-radius:10px;padding:10px;font:13px/1.45 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;word-break:break-word;margin:8px 0}
  .overlay{position:fixed;inset:0;pointer-events:none;z-index:2147483646}
  .overlay.drag{pointer-events:auto;touch-action:none;cursor:crosshair}
  .box{position:fixed;border:2px solid #2563eb;background:#2563eb22;pointer-events:none;display:none}
  .box.pin{border-color:#d97706;background:#d9770620}
  .box.ruler{border:2px dashed #0f766e;background:#0f766e1f}
  .tag{position:fixed;background:#0f172a;color:#fff;font:600 12px/1.3 ui-monospace,SFMono-Regular,Consolas,monospace;padding:3px 7px;border-radius:6px;pointer-events:none;display:none;white-space:nowrap}
`);

const head = ui.box.querySelector('header');
const fold = button(head, 'Minimize', () => {
  const folded = ui.box.classList.toggle('folded');
  fold.textContent = folded ? 'Expand' : 'Minimize';
  fold.setAttribute('aria-expanded', String(!folded));
});
fold.className = 'fold';
fold.setAttribute('aria-expanded', 'true');
head.insertBefore(fold, head.querySelector('.close'));

const overlay = node(ui.root, 'div');
overlay.className = 'overlay';
const hoverBox = node(overlay, 'div');
hoverBox.className = 'box';
const pinBox = node(overlay, 'div');
pinBox.className = 'box pin';
const rulerBox = node(overlay, 'div');
rulerBox.className = 'box ruler';
const badge = node(overlay, 'div');
badge.className = 'tag';

const modes = node(ui.body, 'div');
modes.className = 'modes';
const readout = node(ui.body, 'div', 'Hover an element to inspect its size, or click to pin and measure distance to another element.');
readout.className = 'readout';

let mode = 'element';
let pinned = null;
let dragStart = null;
let lastSummary = '';

const fmt = n => Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
const place = (el, r) => {
  el.style.display = 'block';
  el.style.left = r.left + 'px';
  el.style.top = r.top + 'px';
  el.style.width = Math.max(0, r.width) + 'px';
  el.style.height = Math.max(0, r.height) + 'px';
};
const placeTag = (text, x, y) => {
  badge.textContent = text;
  badge.style.display = 'block';
  badge.style.left = Math.min(Math.max(8, x), Math.max(8, innerWidth - 180)) + 'px';
  badge.style.top = Math.max(8, y - 28) + 'px';
};
const labelOf = el => {
  let s = el.tagName.toLowerCase();
  if (el.id) s += '#' + el.id;
  else if (typeof el.className === 'string' && el.className.trim()) {
    s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
  }
  return s;
};
const gapBetween = (a, b) => {
  const dx = b.left >= a.right ? b.left - a.right : a.left >= b.right ? a.left - b.right : 0;
  const dy = b.top >= a.bottom ? b.top - a.bottom : a.top >= b.bottom ? a.top - b.bottom : 0;
  return {dx, dy};
};

function describeElement(el) {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const lines = [
    `${labelOf(el)}`,
    `Size: ${fmt(r.width)} × ${fmt(r.height)} px`,
    `Viewport: x ${fmt(r.left)}, y ${fmt(r.top)}`,
    `Document: x ${fmt(r.left + scrollX)}, y ${fmt(r.top + scrollY)}`,
    `Padding: ${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
    `Margin: ${cs.marginTop} ${cs.marginRight} ${cs.marginBottom} ${cs.marginLeft}`
  ];
  if (pinned && pinned !== el && document.contains(pinned)) {
    const pr = pinned.getBoundingClientRect();
    const {dx, dy} = gapBetween(pr, r);
    lines.push(`Gap from ${labelOf(pinned)}: Δx ${fmt(dx)} px, Δy ${fmt(dy)} px`);
  }
  lastSummary = lines.join('\n');
  readout.textContent = lastSummary;
}

function setMode(next) {
  mode = next;
  lastSummary = '';
  readout.textContent = mode === 'ruler'
    ? 'Drag to measure width, height and diagonal in CSS pixels.'
    : 'Hover an element to see its size or click to pin it and measure gaps.';
  elBtn.setAttribute('aria-pressed', String(mode === 'element'));
  rulerBtn.setAttribute('aria-pressed', String(mode === 'ruler'));
  overlay.classList.toggle('drag', mode === 'ruler');
  hoverBox.style.display = 'none';
  rulerBox.style.display = 'none';
  badge.style.display = 'none';
  dragStart = null;
  if (mode === 'ruler') {
    pinned = null;
    pinBox.style.display = 'none';
    ui.status.textContent = 'Drag anywhere on the page to measure a rectangle.';
  } else {
    if (pinned && document.contains(pinned)) place(pinBox, pinned.getBoundingClientRect());
    ui.status.textContent = pinned ? 'Pinned element active. Hover another element to see gaps.' : 'Hover an element to inspect or click to pin.';
  }
}

const elBtn = button(modes, 'Measure Elements', () => setMode('element'));
const rulerBtn = button(modes, 'Drag Ruler', () => setMode('ruler'));

button(ui.actions, 'Copy readout', async () => {
  if (!lastSummary) { ui.status.textContent = 'Nothing measured yet.'; return; }
  try {
    await navigator.clipboard.writeText(lastSummary);
    ui.status.textContent = 'Measurement copied to clipboard.';
  } catch {
    ui.status.textContent = 'Clipboard unavailable on this page.';
  }
});
button(ui.actions, 'Clear', () => {
  pinned = null;
  dragStart = null;
  hoverBox.style.display = 'none';
  pinBox.style.display = 'none';
  rulerBox.style.display = 'none';
  badge.style.display = 'none';
  lastSummary = '';
  readout.textContent = mode === 'ruler' ? 'Drag anywhere on the page to measure.' : 'Hover an element to inspect or click to pin.';
  ui.status.textContent = 'Cleared.';
});

function isOwn(target) {
  return target === ui.host || ui.host.contains(target);
}

window.addEventListener('mousemove', e => {
  if (mode !== 'element' || isOwn(e.target)) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (!el || isOwn(el)) return;
  const r = el.getBoundingClientRect();
  place(hoverBox, r);
  placeTag(`${fmt(r.width)} × ${fmt(r.height)}`, r.left, r.top);
  describeElement(el);
}, {capture: true, signal: ui.signal});

window.addEventListener('click', e => {
  if (mode !== 'element' || isOwn(e.target)) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (!el || isOwn(el)) return;
  e.preventDefault();
  e.stopPropagation();
  pinned = pinned === el ? null : el;
  if (pinned) {
    place(pinBox, pinned.getBoundingClientRect());
    ui.status.textContent = `Pinned ${labelOf(pinned)}. Hover another element to see spacing.`;
  } else {
    pinBox.style.display = 'none';
    ui.status.textContent = 'Unpinned.';
  }
  describeElement(el);
}, {capture: true, signal: ui.signal});

window.addEventListener('scroll', () => {
  if (mode === 'element' && pinned && document.contains(pinned)) place(pinBox, pinned.getBoundingClientRect());
}, {passive: true, signal: ui.signal});

overlay.addEventListener('pointerdown', e => {
  if (mode !== 'ruler' || e.button !== 0 || !e.isPrimary) return;
  e.preventDefault();
  overlay.setPointerCapture(e.pointerId);
  dragStart = {x: e.clientX, y: e.clientY};
  place(rulerBox, {left: e.clientX, top: e.clientY, width: 0, height: 0});
}, {signal: ui.signal});

overlay.addEventListener('pointermove', e => {
  if (mode !== 'ruler' || !dragStart || !e.isPrimary) return;
  const left = Math.min(dragStart.x, e.clientX);
  const top = Math.min(dragStart.y, e.clientY);
  const width = Math.abs(e.clientX - dragStart.x);
  const height = Math.abs(e.clientY - dragStart.y);
  const diag = Math.hypot(width, height);
  place(rulerBox, {left, top, width, height});
  placeTag(`${fmt(width)} × ${fmt(height)} (diag ${fmt(diag)})`, left, top);
  lastSummary = [
    `Ruler: ${fmt(width)} × ${fmt(height)} px`,
    `Diagonal: ${fmt(diag)} px`,
    `From: (${fmt(dragStart.x + scrollX)}, ${fmt(dragStart.y + scrollY)})`,
    `To: (${fmt(e.clientX + scrollX)}, ${fmt(e.clientY + scrollY)})`
  ].join('\n');
  readout.textContent = lastSummary;
}, {signal: ui.signal});

overlay.addEventListener('pointercancel', () => { dragStart = null; }, {signal: ui.signal});
overlay.addEventListener('pointerup', e => {
  if (!e.isPrimary) return;
  if (mode === 'ruler' && dragStart) {
    dragStart = null;
    ui.status.textContent = 'Measurement captured. Drag again or copy readout.';
  }
}, {signal: ui.signal});

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (pinned) { pinned = null; pinBox.style.display = 'none'; ui.status.textContent = 'Unpinned.'; }
    else ui.close();
  }
}, {signal: ui.signal});

setMode('element');
