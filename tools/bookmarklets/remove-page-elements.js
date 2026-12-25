const previous = document.getElementById('hc-eraser');
const hidden = previous?.hiddenItems || [];
previous?.shadowRoot?.querySelector('.close')?.click();
if (previous?.hiddenItems) previous.remove();
const ui = panel('eraser', 'Remove Page Elements');
ui.host.hiddenItems = hidden;
const controller = new AbortController();
const {signal} = controller;
const outline = node(ui.root, 'div');
outline.style.cssText = 'position:fixed;pointer-events:none;outline:3px solid #d92d38;background:#ed24321a;display:none';
const undo = button(ui.actions, 'Undo', () => restore(1));
const all = button(ui.actions, 'Restore all', () => restore(hidden.length));
const move = button(ui.actions, 'Move down', () => {
  const down = move.textContent === 'Move down';
  ui.host.style.setProperty('top', down ? 'auto' : '12px', 'important');
  ui.host.style.setProperty('bottom', down ? '12px' : 'auto', 'important');
  move.textContent = down ? 'Move up' : 'Move down';
});
function update() {
  undo.disabled = all.disabled = !hidden.length;
  ui.status.textContent = hidden.length + ' hidden. Click to hide. Close or press Esc to finish.';
  outline.style.display = 'none';
}
function restore(count) {
  while (count--) {
    const {el, value, priority} = hidden.pop();
    el.style.setProperty('display', value, priority);
  }
  update();
}
function target(event) {
  const el = event.target;
  if (!el?.style || el === document.body || el === document.documentElement ||
      el === ui.host || (el.shadowRoot && el.id?.startsWith('hc-'))) return;
  return el;
}
window.addEventListener('pointermove', event => {
  const rect = target(event)?.getBoundingClientRect();
  if (!rect) { outline.style.display = 'none'; return; }
  Object.assign(outline.style, {display:'block', left:rect.left+'px', top:rect.top+'px',
    width:rect.width+'px', height:rect.height+'px'});
}, {capture:true, signal});
window.addEventListener('click', event => {
  const el = target(event);
  if (!el) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  hidden.push({el, value:el.style.display, priority:el.style.getPropertyPriority('display')});
  el.style.setProperty('display', 'none', 'important');
  update();
}, {capture:true, signal});
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.stopImmediatePropagation(); finish(); }
}, {capture:true, signal});
function finish() {
  controller.abort();
  if (!hidden.length) return ui.close();
  ui.box.hidden = true;
  outline.remove();
}
ui.root.querySelector('.close').onclick = finish;
update();
