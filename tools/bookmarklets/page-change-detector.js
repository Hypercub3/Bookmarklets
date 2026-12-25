const ui = panel('changes', 'Page Change Detector');
const store = pageStore(ui);
if (!store) return;
const current = document.body.innerText.split(/\n+/).map(s => s.trim()).filter(Boolean);
if (!current.length) {
  ui.status.textContent = 'No visible text found. Try again after the page loads.';
  return;
}
function save() {
  if (store.write({time:Date.now(), lines:current})) {
    ui.body.replaceChildren();
    ui.status.textContent = 'Snapshot saved. Run again to compare this page.';
    ui.actions.replaceChildren();
    forget();
  }
}
function forget() {
  button(ui.actions, 'Delete snapshot', () => {
    if (store.write(null)) ui.close();
  });
}
const before = store.saved?.lines;
if (!Array.isArray(before)) {
  ui.status.textContent = 'Save visible page text in this site’s local storage? The site can read it. Avoid sensitive pages.';
  button(ui.actions, 'Save snapshot', save);
  return;
}
// Match repeated lines in occurrence order, then find an increasing sequence
// of old line numbers. This avoids a quadratic matrix on long articles.
const positions = new Map();
before.forEach((line, i) => {
  if (!positions.has(line)) positions.set(line, []);
  positions.get(line).push(i);
});
const tails = [];
for (let j = current.length - 1; j >= 0; j--) {
  const i = positions.get(current[j])?.pop();
  if (i === undefined) continue;
  let low = 0, high = tails.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (tails[mid].i > i) low = mid + 1;
    else high = mid;
  }
  tails[low] = {i, j, next:tails[low - 1]};
}
const added = current.length - tails.length;
const deleted = before.length - tails.length;
node(ui.body, 'p', 'Compared with ' + new Date(store.saved.time).toLocaleString());
ui.status.textContent = added || deleted ? added + ' added · ' + deleted + ' removed' : 'No text changes.';
const changes = node(ui.body, 'div');
changes.style.cssText = 'max-height:44dvh;overflow:auto;overscroll-behavior:contain';
function line(text, add) {
  const entry = node(changes, 'p', (add ? '+ ' : '− ') + text);
  entry.style.cssText = 'margin:3px 0;padding:6px;border-radius:5px;' +
    (add ? 'background:#dcfce7;color:#14532d' : 'background:#fee2e2;color:#881337;text-decoration:line-through');
}
let i = 0, j = 0;
for (let match = tails.at(-1); ; match = match.next) {
  while (i < (match?.i ?? before.length)) line(before[i++], false);
  while (j < (match?.j ?? current.length)) line(current[j++], true);
  if (!match) break;
  i++; j++;
}
button(ui.actions, 'Update snapshot', save);
forget();
