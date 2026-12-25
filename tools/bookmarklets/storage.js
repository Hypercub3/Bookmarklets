function pageStore(ui) {
  const route = /^#!?\//.test(location.hash) ? location.hash : '';
  const key = ui.host.id + ':v1:' + location.pathname + location.search + route;
  function write(value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      ui.status.textContent = 'Could not save changes. Site storage is blocked or full.';
      return false;
    }
  }
  try {
    return {saved: JSON.parse(localStorage.getItem(key)), write};
  } catch {
    ui.status.textContent = 'Cannot read saved data. Check site storage settings.';
    return null;
  }
}
