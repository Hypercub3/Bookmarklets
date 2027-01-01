const ui = panel('extract-repeating-items','Extract Repeating Items');
const {field,results} = browse(ui,520);
node(ui.body,'p','Click a title or item on the page. Check the suggested group and preview before downloading.');
const group = field('Matching items','select');
const fields = ['Title','Link','Image','Text'];
const toggles = fields.map(name => field(name,'checkbox'));
const controls = node(ui.body,'div');
controls.style.cssText='display:flex;gap:12px;flex-wrap:wrap';
for (const input of toggles) {
  controls.append(input.parentNode);
  input.checked = true;
  input.onchange = preview;
}
const list = results();
let choices = [], rows = [];
const save = button(ui.actions,'Download CSV',() => downloadCSV('items',rows));
function safeURL(url) { return /^https?:\/\//i.test(url || '') ? url : ''; }
function preview() {
  const items = choices[group.selectedIndex] || [];
  const project = row => row.filter((_,i) => toggles[i].checked);
  rows = [project(fields)];
  list.replaceChildren();
  for (const item of items) {
    const title = item.querySelector('h1,h2,h3,h4,h5,h6,[itemprop=name],[role=heading]');
    const link = item.matches('a[href]') ? item : title?.closest('a[href]') || title?.querySelector('a[href]') || item.querySelector('a[href]');
    const img = item.matches('img') ? item : item.querySelector('img');
    const text = item.innerText?.trim() || '';
    const row = project([title?.innerText.trim() || link?.innerText.trim() || img?.alt || text.split('\n')[0],
      safeURL(link?.href),safeURL(img?.currentSrc || img?.src),text]);
    rows.push(row);
    if (rows.length<=11) node(list,'p',row.join(' · ').slice(0,400));
  }
  save.disabled = !items.length || !rows[0].length;
  ui.status.textContent = !items.length ? 'Choose a repeated item.' : !rows[0].length ? 'Choose a field.' :
    items.length+' items · Showing the first '+Math.min(10,items.length)+'.';
}
group.onchange = preview;
preview();
window.addEventListener('click', e => {
  if (e.composedPath().includes(ui.host) || !e.target.closest || e.target.closest('input,textarea,button,select,[contenteditable]')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  group.replaceChildren();
  choices = [];
  for (let el=e.target;el && el!==document.body && el.parentElement;el=el.parentElement) {
    const peers = [...el.parentElement.children].filter(x => x.tagName===el.tagName && x.getClientRects().length);
    function add(items, suffix) {
      if (items.length<2) return;
      choices.push(items);
      node(group,'option',items.length+' × '+el.localName+suffix);
    }
    for (const cls of el.classList) {
      const matches = peers.filter(x => x.classList.contains(cls));
      if (matches.length>1 && matches.length<peers.length) { add(matches,'.'+cls); break; }
    }
    add(peers,'');
  }
  preview();
  if (choices.length && ui.box.classList.contains('folded')) ui.box.querySelector('.fold').click();
}, {capture:true,signal:ui.signal});
