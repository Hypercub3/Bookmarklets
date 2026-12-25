// Run before the installer initializes. Direct links and existing #v links keep the full menu.
(() => {
  const ids = new URLSearchParams(location.search).get('originals');
  if (!ids) return;
  const select = document.querySelector('#version');
  const options = Array.from(select.options);
  const keep = new Set(ids.split(',').map(Number));
  if (!options.some((_, i) => keep.has(i + 1))) return;
  const list = document.querySelector('[data-versions]');
  const entries = Array.from(list.children);
  options.forEach((option,i) => {
    if (!keep.has(i + 1)) {
      option.remove();
      entries[i].remove();
    }
  });
  if (select.length === 1) {
    select.closest('label').style.display = 'none';
    list.closest('[data-version-section]').hidden = true;
  }
})();
