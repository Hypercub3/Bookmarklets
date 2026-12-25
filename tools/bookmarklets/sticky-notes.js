const existing = document.getElementById('hc-notes');
if (existing?.shadowRoot) {
  existing.shadowRoot.querySelector('.close').click();
  return;
}
const ui = panel('notes', 'Sticky Notes');
const store = pageStore(ui);
if (!store) return;
node(ui.root, 'style', `
  article{position:fixed;display:flex;flex-direction:column;color:#242735;box-shadow:0 6px 24px #38270035;
    border:1px solid #161e3033;border-radius:12px;padding:8px;
    font:14px/1.45 system-ui;max-height:calc(100dvh - 16px);overflow:auto}
  article header{flex-wrap:nowrap;font-size:14px}
  article strong{padding:8px;flex:1;touch-action:none;cursor:move;user-select:none}
  article button{background:#ffffff80;color:inherit}
  article textarea{flex:1;min-height:42px;background:transparent;border:0;color:inherit;font-size:16px;resize:none}
  article footer{gap:0;flex-wrap:nowrap}
  article footer button{background:transparent;min-width:0;padding:0;width:34px;height:34px;font-size:18px}
  article footer button:hover{background:#ffffff99}
  .swatch:before{content:"";display:block;border-radius:50%;margin:auto;background:var(--color);
    width:19px;height:19px;border:1px solid #151d384d}
  .swatch[aria-pressed=true]:before{outline:2px solid #29364c;outline-offset:2px}
  .resize{margin-left:auto;touch-action:none;cursor:nwse-resize}
`);
const colors = {Yellow:'#fff3b6', Mint:'#cdf4d9', Sky:'#cee7ff', Lavender:'#e4dcff', Rose:'#ffd7df'};
const notes = new Map();
let topLayer = 1;
function bringForward(card) {
  card.style.zIndex = ++topLayer;
  card.querySelector('textarea').focus({preventScroll:true});
}
function save() {
  if (store.write(notes.size ? [...notes.values()] : null))
    ui.status.textContent = notes.size ? 'Saved on this site. Drag a title to move a note.' : 'No notes saved.';
}
function place(card, note) {
  card.style.width = Math.min(innerWidth - 16, Math.max(228, note.width)) + 'px';
  card.style.height = Math.min(innerHeight - 16, Math.max(158, note.height)) + 'px';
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
  const head = node(card, 'header');
  const drag = node(head, 'strong', 'Sticky note');
  button(head, 'Delete', () => {
    if (note.text && !confirm('Delete this note?')) return;
    notes.delete(card);
    card.remove();
    save();
  });
  const text = node(card, 'textarea');
  text.setAttribute('aria-label', 'Note text');
  text.rows = 5;
  text.placeholder = 'Write a note…';
  text.value = note.text;
  text.oninput = () => { note.text = text.value; save(); };
  const footer = node(card, 'footer');
  function paint(name) {
    note.color = name;
    card.style.backgroundColor = colors[name];
    for (const swatch of footer.querySelectorAll('.swatch'))
      swatch.setAttribute('aria-pressed', String(swatch.title === name));
  }
  for (const [name, color] of Object.entries(colors)) {
    const swatch = button(footer, '', () => { paint(name); save(); });
    swatch.className = 'swatch';
    swatch.style.setProperty('--color', color);
    swatch.title = name;
    swatch.setAttribute('aria-label', name);
  }
  paint(note.color);
  const grip = button(footer, '↘', () => {});
  grip.className = 'resize';
  grip.title = 'Resize with drag or arrow keys';
  grip.setAttribute('aria-label', grip.title);
  function resize(w, h) {
    note.width = Math.min(innerWidth - note.x - 8, Math.max(228, w));
    note.height = Math.min(innerHeight - note.y - 8, Math.max(158, h));
    place(card, note);
  }
  grip.onkeydown = event => {
    const step = {ArrowLeft:[-16,0], ArrowRight:[16,0], ArrowUp:[0,-16], ArrowDown:[0,16]}[event.key];
    if (!step) return;
    event.preventDefault();
    resize(card.offsetWidth + step[0], card.offsetHeight + step[1]);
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
  card.onpointerdown = () => { card.style.zIndex = ++topLayer; };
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
button(ui.actions, 'New note', () => add());
button(ui.actions, 'Next note', () => {
  const cards = [...notes.keys()];
  if (cards.length) bringForward(cards.reduce((a,b) => +a.style.zIndex <= +b.style.zIndex ? a : b));
});
ui.status.textContent = 'Drag a title to move a note. This site can read saved notes.';
if (Array.isArray(store.saved) && store.saved.length) {
  for (const data of store.saved) if (typeof data?.text === 'string' && Number.isFinite(data.x) && Number.isFinite(data.y)) add(data);
} else add();
window.addEventListener('resize', () => {
  for (const [card, note] of notes) place(card, note);
}, {signal:ui.signal});
