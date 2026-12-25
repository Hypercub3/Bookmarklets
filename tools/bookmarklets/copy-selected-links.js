const selection = getSelection();
const links = new Map();
if (selection && !selection.isCollapsed) {
  for (const a of document.querySelectorAll('a[href]')) {
    if (!selection.containsNode(a, true) || !a.getAttribute('href').trim()) continue;
    const url = a.href;
    if (typeof url !== 'string' || !/^(https?:|mailto:|tel:)/i.test(url) || links.has(url)) continue;
    const label = a.innerText || a.getAttribute('aria-label') || a.querySelector('img')?.alt || '';
    links.set(url, label.replace(/\s+/g, ' ').trim() || url);
  }
}
const ui = panel('selected-links', 'Copy Selected Links');
if (!links.size) {
  ui.status.textContent = 'Select text containing web, email or telephone links, then run again.';
  return;
}
node(ui.body, 'p', links.size + (links.size === 1 ? ' unique link' : ' unique links'));
const format = node(ui.body, 'select');
format.setAttribute('aria-label', 'Link format');
for (const label of ['URLs', 'Markdown', 'Text and URL', 'HTML']) node(format, 'option', label);
const {field} = output(ui, '', 'Selected links');
function update() {
  field.value = [...links].map(([url, text]) => {
    if (format.value === 'Markdown') return '[' + text.replace(/[\\[\]*_`]/g, '\\$&') + '](<' + url + '>)';
    if (format.value === 'Text and URL') return text + '\t' + url;
    if (format.value === 'HTML') {
      const a = document.createElement('a');
      a.href = url;
      a.textContent = text;
      return a.outerHTML;
    }
    return url;
  }).join('\n');
  ui.status.textContent = '';
}
format.onchange = update;
update();
