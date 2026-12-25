const ui = panel('reading', 'Save Reading Position');
const store = pageStore(ui);
if (!store) return;
const height = Math.max(0, document.scrollingElement.scrollHeight - innerHeight);
const y = Math.max(0, scrollY);
const progress = height ? Math.min(1, y / height) : 0;
const percent = value => Math.round(value * 100) + '%';
const prior = store.saved;
if (prior && Number.isFinite(prior.y) && Number.isFinite(prior.progress)) {
  ui.status.textContent = 'Saved at ' + percent(prior.progress) + ' · Now at ' + percent(progress);
  button(ui.actions, 'Resume', () => {
    const top = height === prior.height ? prior.y : height * prior.progress;
    ui.close();
    scrollTo({top, behavior:'instant'});
  });
  button(ui.actions, 'Update', save);
  button(ui.actions, 'Forget', () => { if (store.write(null)) ui.close(); });
} else {
  save();
}
function save() {
  if (store.write({y, height, progress})) {
    ui.status.textContent = 'Saved at ' + percent(progress) + '. Run again to resume.';
    ui.actions.replaceChildren();
    button(ui.actions, 'Forget', () => { if (store.write(null)) ui.close(); });
  }
}
