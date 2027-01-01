const ui = panel('structured-data-inspector', 'Structured Data Inspector');
node(ui.root, 'style', `
  section{width:min(480px,100vw - 24px)}
  .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
  .tabs button{min-height:32px;padding:5px 9px;font-size:13px}
  .tabs button[aria-pressed="true"]{background:#164ea6;color:white}
  .view{display:grid;gap:8px;max-height:54vh;overflow:auto}
  details{border:1px solid #d7e2f1;border-radius:10px;background:#f8fafd;padding:8px 10px}
  summary{cursor:pointer;font-weight:600;color:#142843}
  pre{margin:8px 0 6px;padding:8px;background:#fff;border:1px solid #dde6f3;border-radius:8px;overflow:auto;max-height:220px;font:12.5px/1.45 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;word-break:break-word}
  table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}
  th,td{text-align:left;padding:5px 6px;border-top:1px solid #e2e8f0;vertical-align:top;overflow-wrap:anywhere}
  th{width:34%;color:#334155;font-weight:600}
  .mini{min-height:28px;padding:4px 8px;font-size:12.5px}
`);

function collectJsonLd() {
  return Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((el, i) => {
    const raw = (el.textContent || '').trim();
    try {
      const data = JSON.parse(raw);
      const types = [];
      const findTypes = v => {
        if (!v || typeof v !== 'object') return;
        if (Array.isArray(v)) { v.forEach(findTypes); return; }
        if (v['@type']) types.push(...(Array.isArray(v['@type']) ? v['@type'] : [v['@type']]));
        if (v['@graph']) findTypes(v['@graph']);
      };
      findTypes(data);
      const label = [...new Set(types)].slice(0, 3).join(', ') || `Block ${i + 1}`;
      return {label, valid: true, data, pretty: JSON.stringify(data, null, 2)};
    } catch (err) {
      return {label: `Block ${i + 1} (invalid JSON)`, valid: false, error: err.message, pretty: raw};
    }
  });
}

function collectMeta(predicate) {
  return Array.from(document.querySelectorAll('meta')).map(m => ({
    key: m.getAttribute('property') || m.getAttribute('name') || '',
    value: m.getAttribute('content') || ''
  })).filter(it => it.key && predicate(it.key));
}

function collectMicrodata() {
  const roots = Array.from(document.querySelectorAll('[itemscope]')).filter(el => !el.parentElement?.closest('[itemscope]'));
  return roots.map((el, i) => {
    const type = el.getAttribute('itemtype') || `Item ${i + 1}`;
    const props = {};
    for (const p of el.querySelectorAll('[itemprop]')) {
      if (p.closest('[itemscope]') !== el) continue;
      const name = p.getAttribute('itemprop');
      const val = p.getAttribute('content') || p.getAttribute('href') || p.getAttribute('src') || p.getAttribute('datetime') || p.textContent.replace(/\s+/g, ' ').trim();
      if (!name) continue;
      props[name] = props[name] ? [].concat(props[name], val) : val;
    }
    return {type, props};
  });
}

const jsonLd = collectJsonLd();
const og = collectMeta(k => /^og:/i.test(k));
const twitter = collectMeta(k => /^twitter:/i.test(k));
const meta = collectMeta(k => !/^(og|twitter):/i.test(k));
const canonical = document.querySelector('link[rel="canonical"]')?.href;
if (canonical) meta.unshift({key: 'link[rel="canonical"]', value: canonical});
for (const alt of document.querySelectorAll('link[rel="alternate"][hreflang]')) {
  meta.push({key: `hreflang:${alt.getAttribute('hreflang')}`, value: alt.href});
}
const microdata = collectMicrodata();

const report = {
  url: location.href,
  title: document.title,
  jsonLd: jsonLd.map(b => b.valid ? b.data : {error: b.error, raw: b.pretty}),
  openGraph: og,
  twitter,
  meta,
  microdata
};

const tabs = node(ui.body, 'div');
tabs.className = 'tabs';
const view = node(ui.body, 'div');
view.className = 'view';

let active = 'all';
const sections = [
  ['all', 'All', jsonLd.length + og.length + twitter.length + meta.length + microdata.length],
  ['jsonld', 'JSON-LD', jsonLd.length],
  ['og', 'Open Graph', og.length],
  ['twitter', 'Twitter', twitter.length],
  ['meta', 'Meta', meta.length],
  ['microdata', 'Microdata', microdata.length]
];

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    ui.status.textContent = `Copied ${label}.`;
  } catch {
    ui.status.textContent = 'Clipboard unavailable on this page.';
  }
}

function addTable(title, rows, open) {
  if (!rows.length) return;
  const det = node(view, 'details');
  det.open = open;
  node(det, 'summary', `${title} (${rows.length})`);
  const tbl = node(det, 'table');
  for (const [k, v] of rows) {
    const tr = node(tbl, 'tr');
    node(tr, 'th', k);
    node(tr, 'td', typeof v === 'string' ? v : JSON.stringify(v));
  }
}

function render() {
  for (const b of tabButtons) b.setAttribute('aria-pressed', String(b.dataset.tab === active));
  view.textContent = '';
  const show = key => active === 'all' || active === key;

  if (show('jsonld') && jsonLd.length) {
    for (const block of jsonLd) {
      const det = node(view, 'details');
      det.open = active === 'jsonld' || jsonLd.length === 1;
      node(det, 'summary', `JSON-LD · ${block.label}`);
      node(det, 'pre', block.pretty);
      const cp = button(det, 'Copy JSON', () => copyText(block.pretty, block.label));
      cp.className = 'mini';
    }
  }
  if (show('og')) addTable('Open Graph', og.map(r => [r.key, r.value]), active === 'og');
  if (show('twitter')) addTable('Twitter / X Cards', twitter.map(r => [r.key, r.value]), active === 'twitter');
  if (show('meta')) addTable('Meta & Canonical', meta.map(r => [r.key, r.value]), active === 'meta');
  if (show('microdata') && microdata.length) {
    for (const item of microdata) {
      const rows = Object.entries(item.props);
      addTable(`Microdata · ${item.type.replace(/^https?:\/\/schema\.org\//i, '')}`, rows, active === 'microdata');
    }
  }

  if (!view.children.length) {
    node(view, 'p', 'No structured data found in this category.');
  }
  ui.status.textContent = `Found ${jsonLd.length} JSON-LD, ${og.length} Open Graph, ${twitter.length} Twitter, ${meta.length} meta and ${microdata.length} microdata items.`;
}

const tabButtons = sections.map(([key, label, count]) => {
  const b = button(tabs, `${label} (${count})`, () => { active = key; render(); });
  b.dataset.tab = key;
  return b;
});

button(ui.actions, 'Copy all JSON', () => copyText(JSON.stringify(report, null, 2), 'full structured data JSON'));
render();
