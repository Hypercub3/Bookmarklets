const original = location.href;
const [base, fragment = ''] = original.split(/#(.*)/s);
const cut = base.indexOf('?');
const removed = [];
// Keep the original escaping, order, repeated keys and bare flags.
const kept = cut < 0 ? [] : base.slice(cut + 1).split('&').filter(part => {
  const key = new URLSearchParams(part).keys().next().value || '';
  if (!/^(utm_.+|fbclid|gclid|dclid|msclkid|twclid|ttclid|gbraid|wbraid|mc_cid|mc_eid|igshid|_hsenc|_hsmi|srsltid)$/i.test(key)) return true;
  removed.push(key);
  return false;
});
const clean = removed.length ? base.slice(0, cut) + (kept.length ? '?' + kept.join('&') : '') +
  (original.includes('#') ? '#' + fragment : '') : original;
const ui = panel('clean-url', 'Clean URL');
node(ui.body, 'p', removed.length ? 'Removed ' + removed.join(', ') : 'No known tracking parameters found.');
output(ui, clean, 'Clean URL').copy();
if (removed.length) {
  const change = button(ui.actions, 'Update address', () => {
    const undo = change.textContent === 'Undo';
    if (location.href !== (undo ? clean : original)) {
      ui.status.textContent = 'Page changed. Run Clean URL again.';
      return;
    }
    try {
      history.replaceState(history.state, '', undo ? original : clean);
      change.textContent = undo ? 'Update address' : 'Undo';
      ui.status.textContent = undo ? 'Address restored.' : 'Address updated without reloading.';
    } catch {
      ui.status.textContent = 'This page blocked the address change.';
    }
  });
}
