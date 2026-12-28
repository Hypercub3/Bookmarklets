const ui = panel('page-bookmarks', 'Page Bookmarks');
const store = pageStore(ui);
if (!store) return;
const marks = Array.isArray(store.saved) ? store.saved.filter(m => typeof m?.name === 'string' && Number.isFinite(m.y) && Number.isFinite(m.height)) : [];
const height = () => Math.max(0, document.scrollingElement.scrollHeight - innerHeight);
const label = node(ui.body, 'input');
label.placeholder = 'Name this spot';
label.setAttribute('aria-label', label.placeholder);
label.maxLength = 100;
label.style.cssText = 'width:100%;font:16px system-ui;padding:8px;border:1px solid #bbc9de;border-radius:8px';
const list = node(ui.body, 'div');
function render() {
  list.replaceChildren();
  ui.status.textContent = marks.length ? 'Choose a name to jump there.' : 'Scroll to a spot and choose Add.';
  for (const mark of marks) {
    const row = node(list, 'header');
    row.style.marginTop = '8px';
    const jump = button(row, mark.name, () => {
      const top = height() === mark.height || !mark.height ? mark.y : mark.y / mark.height * height();
      scrollTo({top, behavior:'instant'});
    });
    jump.style.cssText = 'flex:1;overflow-wrap:anywhere;text-align:left';
    button(row, 'Remove', () => {
      const rest = marks.filter(m => m !== mark);
      if (store.write(rest.length ? rest : null)) {
        marks.splice(marks.indexOf(mark), 1);
        render();
      }
    }).setAttribute('aria-label', 'Remove ' + mark.name);
  }
}
function add() {
  const y = Math.max(0, scrollY);
  const h = height();
  const name = label.value.trim() || 'Position ' + Math.round(100 * y / (h || 1)) + '%';
  const mark = {name, y, height:h};
  if (store.write([...marks, mark])) {
    marks.push(mark);
    label.value = '';
    render();
    ui.status.textContent = 'Saved ' + name;
  }
}
button(ui.actions, 'Add', add);
label.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) add(); };
render();
