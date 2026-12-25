const selection = getSelection();
const ui = panel('markdown', 'Copy as Markdown');
if (!selection?.rangeCount || selection.isCollapsed) {
  ui.status.textContent = 'Select part of the page first, then run again.';
  return;
}
const range = selection.getRangeAt(0);
let fragment = range.cloneContents();
// A range inside one link, list or table omits its surrounding elements.
let parent = range.commonAncestorContainer;
if (parent.nodeType === 3) parent = parent.parentElement;
while (parent?.matches?.('strong,b,em,i,del,s,span,a,code,pre,h1,h2,h3,h4,h5,h6,li,ul,ol,td,th,tr,thead,tbody,tfoot,table,blockquote')) {
  const wrapper = parent.cloneNode(false);
  wrapper.append(fragment);
  fragment = wrapper;
  parent = parent.parentElement;
}
const block = text => '\n\n' + text.trim() + '\n\n';
const escape = text => text.replace(/[\\`*_[\]~<>]/g, '\\$&');
function address(value) {
  try {
    const url = new URL(value, document.baseURI);
    if (value && /^(https?:|mailto:|tel:)$/.test(url.protocol)) return '(<'+url.href+'>)';
  } catch {}
  return '';
}
function table(el) {
  const rows = [...el.rows].map(row => [...row.cells].map(cell =>
    inside(cell).trim().replace(/\n+/g, '<br>').replace(/\|/g, '\\|')));
  if (!rows.length) return '';
  const width = Math.max(...rows.map(row => row.length));
  if (!el.rows[0].querySelector('th')) rows.unshift(Array(width).fill(''));
  rows.splice(1, 0, Array(width).fill('---'));
  return block(rows.map(row => {
    while (row.length < width) row.push('');
    return '| ' + row.join(' | ') + ' |';
  }).join('\n'));
}
function list(el) {
  const items = [...el.children].filter(child => child.tagName === 'LI');
  return block(items.map((li, index) => {
    const marker = el.tagName === 'OL' ? (el.start + index) + '. ' : '- ';
    const text = inside(li).trim().replace(/\n{2,}/g, '\n');
    return marker + text.replace(/\n/g, '\n' + ' '.repeat(marker.length));
  }).join('\n'));
}
function inside(el) {
  return [...el.childNodes].map(render).join('');
}
function render(el) {
  if (el.nodeType === 3) return escape(el.data.replace(/\s+/g, ' '));
  if (el.nodeType !== 1) return '';
  const tag = el.tagName;
  if (el.hidden || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|IFRAME)$/.test(tag)) return '';
  if (tag === 'BR') return '  \n';
  if (tag === 'HR') return block('---');
  if (tag === 'TABLE') return table(el);
  if (tag === 'UL' || tag === 'OL') return list(el);
  if (tag === 'CODE' || tag === 'PRE') {
    const value = el.textContent;
    const longest = Math.max(0, ...(value.match(/`+/g) || []).map(run => run.length));
    const fence = '`'.repeat(Math.max(tag === 'PRE' ? 3 : 1, longest + 1));
    if (tag === 'PRE') return block(fence + '\n' + value.replace(/\n$/, '') + '\n' + fence);
    const pad = /^`|`$/.test(value) ? ' ' : '';
    return fence + pad + value + pad + fence;
  }
  const text = inside(el);
  if (/^H[1-6]$/.test(tag)) return block('#'.repeat(+tag[1]) + ' ' + text);
  if (tag === 'A' || tag === 'IMG') {
    const image = tag === 'IMG';
    const url = address(el.getAttribute(image ? 'src' : 'href'));
    const label = image ? escape(el.alt || '') : text;
    return url ? (image ? '!' : '') + '[' + label + ']' + url : label;
  }
  if (tag === 'BLOCKQUOTE') return block(text.trim().replace(/^/gm, '> '));
  if (/^(P|DIV|SECTION|ARTICLE|HEADER|FOOTER|MAIN|FIGURE)$/.test(tag)) return block(text);
  const mark = {B:'**', STRONG:'**', I:'*', EM:'*', DEL:'~~', S:'~~'}[tag];
  return mark && text.trim() ? text.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, b, c) => a+mark+b+mark+c) : text;
}
const markdown = (fragment.nodeType === 11 ? inside(fragment) : render(fragment)).trim()
  .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n');
if (markdown) output(ui, markdown, 'Markdown').copy();
else ui.status.textContent = 'No supported content selected.';
