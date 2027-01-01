const ui = panel('bookmarklet-exporter', 'Bookmarklet Exporter');
const live = 'https://hypercub3.github.io/Bookmarklets/';
const home = new URL('.', location.href);
const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
if (!(home.href === live || (local && /^https?:$/.test(location.protocol))) ||
    !document.querySelector('#catalog') || !document.querySelector('#views')) {
  node(ui.body, 'p', 'Run this bookmark on the online catalog homepage. Local HTML files cannot load the installers.');
  node(ui.body, 'a', 'Open the catalog').href = live;
  return;
}

const items = [];
for (const section of document.querySelectorAll('#catalog > section')) {
  const category = section.querySelector('h2').textContent.trim();
  for (const star of section.querySelectorAll('.star[data-path]')) {
    const path = star.dataset.path;
    if (!/^Bookmarklets\/[\w.-]+\.html$/.test(path)) continue;
    const title = star.closest('.entry').querySelector('strong').firstChild.textContent.trim();
    const favorite = star.getAttribute('aria-pressed') === 'true';
    items.push({category, path, title, favorite});
  }
}
if (!items.length) {
  ui.status.textContent = 'No tools in this view. Clear the catalog filters and run the bookmark again.';
  return;
}

node(ui.root, 'style', [
  'section{width:min(450px,100vw - 24px);display:flex;flex-direction:column;gap:10px}',
  'section>div{display:flex;flex-direction:column;min-height:0;gap:9px}',
  'header,footer,p,input,nav,label{flex:none}p{margin:0}',
  'input[type=search]{font:16px system-ui;border:1px solid #94a3b8;border-radius:8px;padding:8px;width:100%}',
  '@media(max-height:520px){section>div{flex:none}.list{max-height:40dvh}}',
  'nav{display:flex;flex-wrap:wrap;gap:5px}nav button{padding:6px 9px}',
  '.list{overflow:auto;min-height:95px;max-height:48dvh;border:1px solid #dbe3ef;border-radius:10px}',
  'label{display:flex;align-items:center;gap:9px;cursor:pointer;padding:7px 10px;overflow-wrap:anywhere}',
  'label:hover{background:#f3f7fd}input[type=checkbox]{margin:0;flex:none;width:17px;height:17px;accent-color:#164ea6}',
  '.group{font-weight:650;background:#eaf1fc;color:#183e78}.item{padding-left:28px}',
  '.item span{margin-left:auto;color:#966300}.list p{padding:10px}[hidden]{display:none}'
].join(''));
node(ui.body, 'p', 'Choose tools from the current catalog view.');
const search = node(ui.body, 'input');
search.type = 'search';
search.placeholder = 'Find a tool or category';
search.setAttribute('aria-label', search.placeholder);
const nav = node(ui.body, 'nav');
const list = node(ui.body, 'div');
list.className = 'list';
const groups = new Map();
function checkbox(parent, title, cls) {
  const label = node(parent, 'label');
  label.className = cls;
  const check = node(label, 'input');
  check.type = 'checkbox';
  label.append(title);
  return check;
}
for (const item of items) {
  if (!groups.has(item.category)) {
    const check = checkbox(list, item.category, 'group');
    const members = [];
    groups.set(item.category, {check, members});
    check.onchange = () => selectShown(members, check.checked);
  }
  groups.get(item.category).members.push(item);
  item.check = checkbox(list, item.title, 'item');
  item.check.checked = item.favorite;
  item.check.onchange = update;
  if (item.favorite) node(item.check.parentNode, 'span', '★').title = 'My Favorites';
}
const empty = node(list, 'p', 'No matches. Try another search.');
const versions = checkbox(ui.body, 'Include all versions', 'versions');
versions.onchange = update;
const download = button(ui.actions, 'Download HTML', exportSelected);
const selected = () => items.filter(item => item.check.checked);

function update() {
  for (const {check, members} of groups.values()) {
    const shown = members.filter(item => !item.check.parentNode.hidden);
    const count = shown.filter(item => item.check.checked).length;
    check.parentNode.hidden = !shown.length;
    check.checked = !!count && count === shown.length;
    check.indeterminate = !!count && count < shown.length;
  }
  const count = selected().length;
  download.disabled = !count;
  ui.status.textContent = count + ' of ' + items.length + ' tools selected';
}
function selectShown(rows, value) {
  for (const item of rows) if (!item.check.parentNode.hidden) item.check.checked = value;
  update();
}
search.oninput = () => {
  const terms = search.value.toLowerCase().trim().split(/\s+/);
  for (const item of items) {
    const text = (item.title + ' ' + item.category).toLowerCase();
    item.check.parentNode.hidden = !terms.every(term => text.includes(term));
  }
  empty.hidden = items.some(item => !item.check.parentNode.hidden);
  list.scrollTop = 0;
  update();
};
button(nav, 'Select shown', () => selectShown(items, true));
button(nav, 'Favorites only', () => {
  for (const item of items) item.check.checked = item.favorite;
  update();
}).disabled = !items.some(item => item.favorite);
button(nav, 'Clear all', () => {
  for (const item of items) item.check.checked = false;
  update();
});
search.oninput();
ui.box.onkeydown = event => { if (event.key === 'Escape') ui.close(); };

// Parse inert installer markup. Preserve the exact attribute, including its existing URL encoding.
async function readInstaller(item, allVersions) {
  const response = await fetch(new URL(item.path, home), {redirect:'error', signal:ui.signal});
  if (!response.ok) throw Error('Installer unavailable');
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const doc = template.content;
  const href = doc.querySelector('a#bm-link, a#bookmark')?.getAttribute('href');
  const options = [...doc.querySelectorAll('#version option')];
  if (options.length && options[0].value !== href) throw Error('Mismatched default');
  const entries = allVersions && options.length
    ? options.map(option => [item.title + ' · ' + option.textContent.trim(), option.value])
    : [[item.title, href]];
  if (entries.some(([,url]) => !url?.startsWith('javascript:') || !url.slice(11).trim()))
    throw Error('Missing bookmarklet');
  return entries;
}

function bookmarksHTML(rows) {
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const lines = ['<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    '<TITLE>Bookmarklets</TITLE>', '<H1>Bookmarklets</H1>', '<DL><p>',
    '    <DT><H3>Bookmarklets</H3>', '    <DL><p>'];
  let category;
  for (const row of rows) {
    if (category !== row.category) {
      if (category) lines.push('        </DL><p>');
      category = row.category;
      lines.push('        <DT><H3>' + escape(category) + '</H3>', '        <DL><p>');
    }
    for (const [name, url] of row.entries)
      lines.push('            <DT><A HREF="' + escape(url) + '">' + escape(name) + '</A>');
  }
  lines.push('        </DL><p>', '    </DL><p>', '</DL><p>', '');
  return lines.join('\r\n');
}

async function exportSelected() {
  const rows = selected();
  const allVersions = versions.checked;
  ui.body.inert = true;
  download.disabled = true;
  let next = 0, done = 0;
  async function worker() {
    while (next < rows.length && !ui.signal.aborted) {
      const row = rows[next++];
      try {
        row.entries = await readInstaller(row, allVersions);
      } catch {
        row.entries = null;
      }
      ui.status.textContent = 'Read ' + (++done) + ' of ' + rows.length + ' installers…';
    }
  }
  try {
    await Promise.all(Array.from({length:Math.min(4, rows.length)}, worker));
    if (ui.signal.aborted) return;
    const failed = rows.filter(row => !row.entries);
    if (failed.length) {
      ui.status.textContent = 'Nothing downloaded. Could not read ' + failed.slice(0, 3).map(row => row.title).join(', ') +
        (failed.length > 3 ? ' and ' + (failed.length - 3) + ' more' : '') + '. Retry or deselect those tools.';
      return;
    }
    const link = document.createElement('a');
    link.download = 'Bookmarklets.html';
    link.href = URL.createObjectURL(new Blob([bookmarksHTML(rows)], {type:'text/html;charset=utf-8'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    const count = rows.reduce((n, row) => n + row.entries.length, 0);
    ui.status.textContent = count + (count === 1 ? ' bookmark' : ' bookmarks') + ' prepared. Import Bookmarklets.html in your browser’s bookmark manager.';
    // Firefox skipped URLs above 65,536 characters in a bookmarks HTML import.
    const long = rows.filter(row => row.entries.some(([, url]) => url.length > 65536));
    if (long.length) {
      ui.status.append(' Long URLs may be skipped. Check these tools after import: ');
      long.forEach((row, index) => {
        if (index) ui.status.append(', ');
        const installer = node(ui.status, 'a', row.title);
        installer.href = new URL(row.path, home);
        installer.target = '_blank';
        installer.rel = 'noopener';
      });
    }
  } catch {
    ui.status.textContent = 'Could not create the file. Try a smaller selection.';
  } finally {
    ui.body.inert = false;
    download.disabled = false;
  }
}
