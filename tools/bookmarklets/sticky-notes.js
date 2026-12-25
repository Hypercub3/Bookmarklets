const existing = document.getElementById('hc-notes');
if (existing?.shadowRoot) {
  existing.shadowRoot.querySelector('.close')?.click();
  return;
}
const ui = panel('notes', 'Sticky Notes');
node(ui.root, 'style', `
  section{position:relative;z-index:2147483647;width:auto;overflow:visible;background:none;
    border:0;box-shadow:none;padding:0;display:flex;flex-direction:column;align-items:flex-end}
  .bar,.menu,[role=status]:not(:empty){display:flex;align-items:center;padding:3px;gap:2px;
    border-radius:11px;background:#fff;border:1px solid #15274726;box-shadow:0 3px 12px #15274724}
  .menu,[role=status]:not(:empty){position:absolute;right:0;top:calc(100% + 5px)}
  .menu[hidden],[role=status]:empty{display:none}
  [role=status]:not(:empty){width:min(260px,100vw - 24px);padding:8px;margin:0;z-index:2}
  button{display:grid;place-items:center;width:27px;height:27px;min-height:0;padding:0;
    border-radius:7px;background:transparent;color:#263956;font:600 18px/1 system-ui}
  button:hover,button[aria-expanded=true]{background:#e8effb}
  button:focus-visible{outline:2px solid #2458a2;outline-offset:-2px}
  .bar button:first-child{background:#2053a1;color:white}
  .menu button:last-child{width:auto;padding:0 7px;color:#b21b31;font-size:13px}
  .swatch:before{content:"";width:17px;height:17px;border:1px solid #151d384d;
    border-radius:50%;background:var(--color)}
  .swatch[aria-pressed=true]:before{outline:2px solid #29364c;outline-offset:1px}
  article{position:fixed;border-radius:10px;color:#242735;box-shadow:0 4px 18px #38270026;
    outline:1px solid #161e3024;color-scheme:light}
  article.selected{outline:1px solid #26395666;box-shadow:0 6px 22px #38270038}
  article textarea{display:block;width:100%;height:100%;padding:10px 11px;resize:none;
    font:16px/1.4 system-ui;background:transparent;border:0;outline:none;color:inherit;border-radius:inherit}
  article button{position:absolute;touch-action:none;background:none;opacity:0}
  article:hover button,article:focus-within button,article button:focus-visible{opacity:1}
  article button:hover{background:transparent}
  .move{top:-3px;left:8px;width:calc(100% - 16px);height:13px;cursor:move}
  .move:before{content:"";width:29px;height:3px;border-radius:3px;background:#202d4660}
  .resize{bottom:0;right:0;width:16px;height:16px;cursor:nwse-resize}
  .resize:before{content:"";width:6px;height:6px;border:solid #202d4680;border-width:0 2px 2px 0}
  @media(pointer:coarse){section button{min-width:34px;height:34px}
    article button{opacity:1}.move{height:20px;top:-9px}.resize{width:22px;height:22px}}
`);
const colors = {Yellow:'#fff3b6', Mint:'#cdf4d9', Sky:'#cee7ff', Lavender:'#e4dcff', Rose:'#ffd7df'};
const notes = new Map();
let topLayer = 1, active;
const close = ui.root.querySelector('.close');
const bar = document.createElement('div');
bar.className = 'bar';
ui.box.replaceChildren(bar, ui.status);
const menu = node(ui.box, 'div');
menu.className = 'menu';
function control(parent, label, icon, action) {
  const el = button(parent, icon, action);
  el.title = label;
  el.setAttribute('aria-label', label);
  return el;
}
const create = control(bar, 'New note', '+', () => add());
const next = control(bar, 'Next note', '⇥', () => {
  const cards = [...notes.keys()];
  if (cards.length) bringForward(cards.reduce((a,b) => +a.style.zIndex <= +b.style.zIndex ? a : b));
});
const options = control(bar, 'Note options', '⋯', () => showMenu(menu.hidden));
bar.append(close);
close.title = 'Close';
close.setAttribute('aria-label', 'Close');
close.textContent = '×';
function showMenu(show) {
  menu.hidden = !show;
  options.setAttribute('aria-expanded', String(show));
  if (show) for (const el of menu.querySelectorAll('.swatch'))
    el.setAttribute('aria-pressed', String(el.title === notes.get(active).color));
}
for (const [name, color] of Object.entries(colors)) {
  const swatch = control(menu, name, '', () => {
    notes.get(active).color = name;
    active.style.backgroundColor = color;
    save();
    bringForward(active);
  });
  swatch.className = 'swatch';
  swatch.style.setProperty('--color', color);
}
button(menu, 'Delete', () => {
  if (notes.get(active).text && !confirm('Delete this note?')) return;
  notes.delete(active);
  active.remove();
  active = null;
  const last = [...notes.keys()].sort((a,b) => b.style.zIndex - a.style.zIndex)[0];
  if (last) bringForward(last);
  else { showMenu(false); create.focus(); }
  syncButtons();
  save();
});
function syncButtons() {
  next.disabled = notes.size < 2;
  options.disabled = !active;
}
showMenu(false);
syncButtons();
const store = pageStore(ui);
if (!store) { create.disabled = true; return; }
ui.root.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) { showMenu(false); options.focus(); }
});
document.addEventListener('pointerdown', event => {
  if (event.target !== ui.host) showMenu(false);
}, {signal:ui.signal});
function select(card) {
  active?.classList.remove('selected');
  active = card;
  active.classList.add('selected');
  active.style.zIndex = ++topLayer;
  showMenu(false);
  syncButtons();
}
function bringForward(card) {
  select(card);
  card.querySelector('textarea').focus({preventScroll:true});
}
function save() {
  if (store.write(notes.size ? [...notes.values()] : null)) ui.status.textContent = '';
}
function place(card, note) {
  card.style.width = Math.min(innerWidth - 16, Math.max(116, note.width)) + 'px';
  card.style.height = Math.min(innerHeight - 16, Math.max(72, note.height)) + 'px';
  note.x = Math.max(8, Math.min(note.x, innerWidth - card.offsetWidth - 8));
  note.y = Math.max(8, Math.min(note.y, innerHeight - card.offsetHeight - 8));
  card.style.left = note.x + 'px';
  card.style.top = note.y + 'px';
}
function add(data) {
  const note = {x:data?.x ?? 16, y:data?.y ?? 16, text:data?.text || ''};
  note.width = Number.isFinite(data?.width) ? data.width : 268;
  note.height = Number.isFinite(data?.height) ? data.height : 220;
  note.color = Object.hasOwn(colors, data?.color) ? data.color : 'Yellow';
  const card = node(ui.root, 'article');
  notes.set(card, note);
  card.style.backgroundColor = colors[note.color];
  const drag = control(card, 'Move note', '', () => {});
  drag.className = 'move';
  const text = node(card, 'textarea');
  text.setAttribute('aria-label', 'Note text');
  text.placeholder = 'Write a note…';
  text.value = note.text;
  text.oninput = () => { note.text = text.value; save(); };
  text.onfocus = () => select(card);
  const grip = control(card, 'Resize note', '', () => {});
  grip.className = 'resize';
  function resize(w, h) {
    note.width = Math.min(innerWidth - note.x - 8, Math.max(116, w));
    note.height = Math.min(innerHeight - note.y - 8, Math.max(72, h));
    place(card, note);
  }
  drag.onfocus = grip.onfocus = () => select(card);
  drag.onkeydown = grip.onkeydown = event => {
    const step = {ArrowLeft:[-16,0], ArrowRight:[16,0], ArrowUp:[0,-16], ArrowDown:[0,16]}[event.key];
    if (!step) return;
    event.preventDefault();
    if (event.currentTarget === grip) resize(card.offsetWidth + step[0], card.offsetHeight + step[1]);
    else { note.x += step[0]; note.y += step[1]; place(card, note); }
    save();
  };
  grip.onpointerdown = event => {
    const w = card.offsetWidth, h = card.offsetHeight;
    grip.setPointerCapture(event.pointerId);
    grip.onpointermove = move => resize(w + move.clientX - event.clientX, h + move.clientY - event.clientY);
    grip.onlostpointercapture = () => { grip.onpointermove = null; save(); };
  };
  place(card, note);
  if (!data) {
    showMenu(false);
    const w = card.offsetWidth, h = card.offsetHeight;
    const controls = ui.box.getBoundingClientRect();
    const occupied = [...notes.keys()].filter(el => el !== card).map(el => el.getBoundingClientRect());
    occupied.push(controls);
    const offset = notes.size % 6 * 24;
    note.x += offset;
    note.y = controls.bottom + 14 + offset;
    // Prefer empty space, then cascade on small or crowded screens.
    outer: for (let y = 12; y + h < innerHeight; y += h + 12) {
      for (let x = 12; x + w < innerWidth; x += w + 12) {
        if (occupied.every(r => x+w <= r.left || x >= r.right || y+h <= r.top || y >= r.bottom)) {
          note.x = x;
          note.y = y;
          break outer;
        }
      }
    }
  }
  place(card, note);
  card.onpointerdown = () => select(card);
  drag.onpointerdown = event => {
    const dx = event.clientX - note.x, dy = event.clientY - note.y;
    drag.setPointerCapture(event.pointerId);
    drag.onpointermove = move => {
      note.x = move.clientX - dx;
      note.y = move.clientY - dy;
      place(card, note);
    };
    drag.onlostpointercapture = () => { drag.onpointermove = null; save(); };
  };
  if (!data) bringForward(card);
}
if (Array.isArray(store.saved)) {
  for (const data of store.saved)
    if (typeof data?.text === 'string' && Number.isFinite(data.x) && Number.isFinite(data.y)) add(data);
}
if (notes.size) select([...notes.keys()].at(-1));
else add();
window.addEventListener('resize', () => {
  for (const [card, note] of notes) place(card, note);
}, {signal:ui.signal});
