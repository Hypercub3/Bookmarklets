const first = getSelection()?.toString().trim();
const ui = panel('print-sections', 'Print Selected Sections');
const items = [];
const {signal} = ui;
const outline = node(ui.root, 'div');
outline.style.cssText = 'position:fixed;pointer-events:none;outline:3px solid #2563eb;background:#2563eb12';
const list = node(ui.body, 'div');
list.style.cssText = 'overflow:auto;max-height:35dvh';
const add = button(ui.actions, 'Add selection', () => {
  const text = getSelection()?.toString().trim();
  if (!text) { ui.status.textContent = 'Select text on the page first.'; return; }
  append(text);
  getSelection().removeAllRanges();
});
add.onmousedown = e => e.preventDefault();
let picking = false;
const pick = button(ui.actions, 'Pick block', () => mode(!picking));
const preview = button(ui.actions, 'Preview', openPreview);
function mode(on) {
  picking = on;
  outline.style.display = 'none';
  pick.textContent = on ? 'Cancel picking' : 'Pick block';
  ui.status.textContent = on ? 'Click a paragraph, list, table or image. Esc cancels.' :
    items.length ? items.length + ' selected · Preview to print.' : 'Select text and choose Add selection, or pick a whole block.';
}
function draw() {
  mode(false);
  list.replaceChildren();
  preview.disabled = !items.length;
  items.forEach((item, i) => {
    const row = node(list, 'div');
    row.style.cssText = 'display:flex;align-items:center;gap:6px;margin:6px 0';
    const label = node(row, 'span', (i+1) + '. ' + item.label);
    label.style.cssText = 'flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    label.title = item.label;
    if (i) button(row, '↑', () => {
      [items[i-1], items[i]] = [items[i], items[i-1]];
      draw();
    }).setAttribute('aria-label', 'Move section '+(i+1)+' up');
    button(row, '×', () => { items.splice(i, 1); draw(); })
      .setAttribute('aria-label', 'Remove section '+(i+1));
  });
}
// Rebuild only printable elements. Never transfer scripts, event handlers or form fields.
const inert = document.implementation.createHTMLDocument('');
function copy(source, dest) {
  if (source.nodeType === 3) { dest.append(source.data); return; }
  if (source.nodeType !== 1 || source.matches('script,style,template,noscript,button,input,select,textarea,iframe,object,embed,[hidden],[aria-hidden="true"]')) return;
  const style = getComputedStyle(source);
  if (style.display === 'none' || style.visibility === 'hidden') return;
  const tag = source.localName;
  if (tag === 'img') {
    const src = source.currentSrc || source.src;
    if (/^(https?:|data:image\/|blob:)/i.test(src)) {
      const img = inert.createElement('img');
      img.alt = source.alt;
      img.referrerPolicy = 'no-referrer';
      img.src = src;
      dest.append(img);
    }
    return;
  }
  if (/^(h[1-6]|p|div|section|article|br|hr|b|strong|em|i|u|s|code|pre|blockquote|sub|sup|ul|ol|li|dl|dt|dd|figure|figcaption|table|caption|thead|tbody|tfoot|tr|td|th)$/.test(tag)) {
    const el = inert.createElement(tag);
    if (tag === 'td' || tag === 'th') { el.colSpan = source.colSpan; el.rowSpan = source.rowSpan; }
    if (tag === 'ol') el.start = source.start;
    dest.append(el);
    dest = el;
  }
  for (const child of source.childNodes) copy(child, dest);
}
function append(source) {
  const section = inert.createElement('section');
  if (typeof source === 'string') { section.textContent = source; section.style.whiteSpace = 'pre-wrap'; }
  else copy(source, section);
  const label = section.textContent.trim().replace(/\s+/g,' ') || section.querySelector('img')?.alt || (section.querySelector('img') ? 'Image' : '');
  if (!label) { mode(false); ui.status.textContent = 'No printable content found in this block.'; return; }
  items.push({section, label:label.slice(0,120)});
  draw();
}
function block(el) {
  if (!picking || el === ui.host || !document.body.contains(el)) return;
  return el.closest('table,figure,pre,blockquote,ul,ol,dl') ||
    el.closest('h1,h2,h3,h4,h5,h6,p,img,section,article,div,main');
}
window.addEventListener('pointermove', e => {
  const rect = block(e.target)?.getBoundingClientRect();
  if (!rect) { outline.style.display = 'none'; return; }
  Object.assign(outline.style, {display:'block',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
}, {capture:true,signal});
window.addEventListener('click', e => {
  if (!picking || e.target === ui.host) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const el = block(e.target);
  if (el) append(el);
}, {capture:true,signal});
window.addEventListener('keydown', e => {
  if (picking && e.key === 'Escape') mode(false);
}, {signal});
function openPreview() {
  mode(false);
  const win = window.open('','_blank');
  if (!win) { ui.status.textContent = 'Allow pop-ups on this page, then choose Preview again.'; return; }
  win.opener = null;
  const doc = win.document;
  doc.title = document.title || 'Selected sections';
  doc.documentElement.lang = document.documentElement.lang;
  doc.body.dir = 'auto';
  const css = doc.createElement('style');
  css.textContent = 'body{font:12pt/1.5 system-ui;color:#172033;background:white;max-width:48rem;margin:2rem auto;padding:0 1rem;overflow-wrap:anywhere}section+section{margin-top:1.5em;padding-top:1.5em;border-top:1px solid #bbb}img{max-width:100%;height:auto}table{border-collapse:collapse;max-width:100%}th,td{border:1px solid #aaa;padding:.35em}tr,figure,img{break-inside:avoid}pre{white-space:pre-wrap}button{padding:.7em 1em;font:inherit;border:none;border-radius:8px;background:#164ea6;color:white;cursor:pointer}nav{margin-bottom:2em}@media print{nav{display:none}body{margin:0;padding:0;max-width:none;color:black}}';
  doc.head.append(css);
  const nav = doc.createElement('nav');
  const print = doc.createElement('button');
  print.textContent = 'Print / Save PDF';
  print.onclick = () => win.print();
  nav.append(print);
  doc.body.append(nav);
  for (const item of items) doc.body.append(doc.importNode(item.section, true));
}
if (first) append(first);
else draw();
