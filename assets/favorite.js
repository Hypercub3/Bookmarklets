(() => {
  const button = document.getElementById('favorite');
  const note = document.getElementById('favorite-note');
  const {key, path, aliases} = button.dataset;
  const paths = [path, ...aliases.split(' ').filter(Boolean)];
  function read() {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(saved)) throw Error('Invalid favorites');
    return new Set(saved);
  }
  function refresh() {
    try {
      const saved = read();
      const active = paths.some(p => saved.has(p));
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? '★ In My Favorites' : '☆ Add to My Favorites';
      button.title = active ? 'Remove from My Favorites in this browser' : 'Save privately in this browser';
      note.textContent = '';
      button.hidden = false;
    } catch {
      button.hidden = true;
      note.textContent = 'My Favorites is unavailable in this browser.';
    }
  }
  button.addEventListener('click', () => {
    try {
      const saved = read();
      for (const p of paths) saved.delete(p);
      if (button.getAttribute('aria-pressed') !== 'true') saved.add(path);
      localStorage.setItem(key, JSON.stringify([...saved]));
      refresh();
    } catch {
      note.textContent = 'Could not save this change in your browser.';
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) refresh();
  });
  window.addEventListener('pageshow', refresh);
  refresh();
})();
