const ui = panel('table-explorer', 'Table Explorer');
const {field, results} = browse(ui, 900);
const tables = [...document.querySelectorAll('table')].filter(t => t.rows.length && t.getClientRects().length);
if (!tables.length) { ui.status.textContent = 'No visible HTML tables found.'; return; }
const picker = field('Table', 'select');
tables.forEach((t,i) => node(picker,'option',(i+1)+' · '+(t.caption?.innerText || t.rows[0].innerText || 'Table').slice(0,75)));
picker.selectedIndex = Math.max(0,tables.findIndex(t => t.contains(getSelection()?.anchorNode)));
const filters = node(ui.body,'div');
filters.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(195px,100%),1fr));gap:8px';
const column = field('Search in','select',filters);
const search = field('Contains','search',filters);
const box = results();
node(ui.root,'style','table{border-collapse:separate;border-spacing:0;min-width:100%}td,th{max-width:34em;min-width:6em;padding:6px 9px;text-align:left;border-bottom:1px solid #dbe5ef}th{position:sticky;top:0;background:#e9eff7;padding:0}.results th button{font-weight:650;margin:0}tr:nth-child(even){background:#f5f8fd}');
const header = field('Use first row as headings','checkbox');
const collator = new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
let grid, names, filtered, sort, direction;
function read() {
  const source = [...tables[picker.selectedIndex].rows].filter(r => r.getClientRects().length);
  grid = source.map(() => []);
  source.forEach((row,i) => {
    let j = 0;
    for (const cell of row.cells) {
      if (!cell.getClientRects().length) continue;
      while (grid[i][j] !== undefined) j++;
      const end = Math.min(grid.length,i+(cell.rowSpan || grid.length));
      for (let k=i; k<end && source[k].parentNode===row.parentNode; k++)
        for (let c=0;c<cell.colSpan;c++) grid[k][j+c]='';
      grid[i][j] = cell.innerText.trim().replace(/\s+/g,' ');
      j += cell.colSpan;
    }
  });
  header.checked = !!source[0]?.querySelector('th');
  search.value = '';
  reset();
}
function reset() {
  sort = -1;
  const width = grid.reduce((n,row) => Math.max(n,row.length),0);
  names = Array.from({length:width},(_,i) => (header.checked && grid[0][i]) || 'Column '+(i+1));
  column.replaceChildren();
  for (const title of ['All columns',...names]) node(column,'option',title);
  draw();
}
function draw() {
  const term = search.value.toLowerCase();
  const col = column.selectedIndex-1;
  filtered = grid.slice(header.checked ? 1 : 0).filter(row =>
    (col<0 ? row : [row[col] || '']).some(s => s.toLowerCase().includes(term)));
  if (sort>=0) filtered.sort((a,b) => {
    const x=a[sort] || '', y=b[sort] || '';
    const numeric = s => /^[-+]?\d+(\.\d+)?$/.test(s);
    return direction * (numeric(x) && numeric(y) ? Number(x)-Number(y) : collator.compare(x,y));
  });
  box.replaceChildren();
  const table = node(box,'table');
  const tr = node(node(table,'thead'),'tr');
  names.forEach((name,i) => {
    const th = node(tr,'th');
    if (sort===i) th.setAttribute('aria-sort',direction===1?'ascending':'descending');
    button(th, name+(sort===i?(direction===1?' ↑':' ↓'):' ↕'), () => {
      direction = sort===i ? -direction : 1;
      sort = i;
      draw();
      box.querySelectorAll('button')[i].focus({preventScroll:true});
    });
  });
  const body = node(table,'tbody');
  for (const row of filtered) {
    const tr = node(body,'tr');
    names.forEach((_,i) => node(tr,'td',row[i] || ''));
  }
  box.scrollTop = 0;
  ui.status.textContent = filtered.length+' matching rows · Select a heading to sort.';
  save.disabled = !filtered.length;
}
const save = button(ui.actions,'Download CSV',() => downloadCSV('table',[names,...filtered.map(row => names.map((_,i) => row[i]))]));
picker.onchange = read;
header.onchange = reset;
column.onchange = search.oninput = draw;
read();
