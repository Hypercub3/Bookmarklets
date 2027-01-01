const ui = panel('section-anchor-links', 'Section Anchor Links');
node(ui.root, 'style', `
  .controls{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
  .controls button[aria-pressed="true"]{background:#164ea6;color:white}
  input{width:100%;border:1px solid #bbc9de;border-radius:8px;padding:7px 9px;font:14px system-ui;margin-bottom:8px}
  ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;max-height:46vh;overflow:auto}
  li{display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid #dde6f3;border-radius:9px;background:#f8fafd}
  .jump{flex:1;min-width:0;text-align:left;background:transparent;padding:2px 4px;min-height:0;font-weight:500;color:#162439}
  .jump:hover{background:#e9eff7}
  .jump small{display:block;color:#4e637e;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .copy-one{min-height:30px;padding:4px 9px;font-size:13px}
`);

const base = location.href.split('#')[0];
const headingRe = /^H[1-6]$/;
const injected = [];
let flashed = null;

function makeUrl(id) {
  return base + '#' + encodeURIComponent(id);
}

async function copyUrl(url, label) {
  try {
    await navigator.clipboard.writeText(url);
    ui.status.textContent = `Copied link for ${label}.`;
  } catch {
    ui.status.textContent = url;
  }
}

function collect(headingsOnly) {
  const seen = new Set();
  const items = [];
  for (const el of document.querySelectorAll('[id]')) {
    if (el === ui.host || ui.host.contains(el)) continue;
    const id = el.id.trim();
    if (!id || seen.has(id)) continue;
    if (headingsOnly && !headingRe.test(el.tagName)) continue;
    const rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height && getComputedStyle(el).display === 'none') continue;
    seen.add(id);
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90) || `<${el.tagName.toLowerCase()}>`;
    items.push({el, id, text, tag: el.tagName.toLowerCase(), url: makeUrl(id)});
  }
  return items;
}

function clearBadges() {
  while (injected.length) injected.pop().remove();
}

function addBadges(items) {
  clearBadges();
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '#';
    btn.title = 'Copy link #' + item.id;
    btn.setAttribute('aria-label', 'Copy anchor link #' + item.id);
    btn.style.cssText = 'all:initial!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;margin-left:6px!important;padding:1px 6px!important;border-radius:6px!important;border:1px solid #93c5fd!important;background:#eff6ff!important;color:#1d4ed8!important;font:700 12px/1.4 system-ui,sans-serif!important;cursor:pointer!important;vertical-align:middle!important';
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      copyUrl(item.url, '#' + item.id);
    });
    if (/^(INPUT|IMG|BR|HR|IFRAME|VIDEO|AUDIO|CANVAS|SVG)$/i.test(item.el.tagName)) item.el.after(btn);
    else item.el.append(btn);
    injected.push(btn);
  }
}

const headingItems = collect(true);
let headingsOnly = headingItems.length > 0;
let filtered = [];

const controls = node(ui.body, 'div');
controls.className = 'controls';
const hBtn = button(controls, `Headings (${headingItems.length})`, () => { headingsOnly = true; render(); });
const allItemsCount = collect(false).length;
const allBtn = button(controls, `All IDs (${allItemsCount})`, () => { headingsOnly = false; render(); });
const search = node(ui.body, 'input');
search.type = 'search';
search.placeholder = 'Filter by heading or #id';
search.setAttribute('aria-label', 'Filter anchors');
const list = node(ui.body, 'ul');

function render() {
  hBtn.setAttribute('aria-pressed', String(headingsOnly));
  allBtn.setAttribute('aria-pressed', String(!headingsOnly));
  const q = search.value.trim().toLowerCase();
  const source = collect(headingsOnly);
  filtered = q ? source.filter(it => it.id.toLowerCase().includes(q) || it.text.toLowerCase().includes(q)) : source;
  addBadges(filtered);
  list.textContent = '';
  for (const item of filtered) {
    const li = node(list, 'li');
    const jump = button(li, '', () => {
      item.el.scrollIntoView({behavior: 'smooth', block: 'center'});
      if (flashed) flashed.style.outline = '';
      item.el.style.outline = '3px solid #2563eb';
      flashed = item.el;
      setTimeout(() => { if (flashed === item.el) { item.el.style.outline = ''; flashed = null; } }, 1800);
      ui.status.textContent = `Jumped to #${item.id}.`;
    });
    jump.className = 'jump';
    node(jump, 'span', item.text);
    node(jump, 'small', `#${item.id} · ${item.tag}`);
    const cp = button(li, 'Copy', () => copyUrl(item.url, '#' + item.id));
    cp.className = 'copy-one';
  }
  ui.status.textContent = filtered.length
    ? `${filtered.length} anchor${filtered.length === 1 ? '' : 's'} shown with # badges on the page.`
    : 'No matching anchors found on this page.';
}

search.addEventListener('input', render, {signal: ui.signal});

button(ui.actions, 'Copy all links', async () => {
  if (!filtered.length) { ui.status.textContent = 'No links to copy.'; return; }
  await copyUrl(filtered.map(it => it.url).join('\n'), `${filtered.length} links`);
});

ui.signal.onabort = () => {
  clearBadges();
  if (flashed) flashed.style.outline = '';
};

render();
