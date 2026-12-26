(() => {
  const key = 'hypercub3.resources.favorites.v1';
  let favorites = new Set(), temporary = false;
  try { favorites = new Set(JSON.parse(localStorage.getItem(key) || '[]')); }
  catch { temporary = true; }
  const controls = document.querySelector('#controls');
  const [query, category, filter, sort] = controls.children;
  const directory = document.querySelector('#directory');
  const sections = [...directory.children];
  const combined = document.createElement('section');
  const grid = document.createElement('div');
  grid.className = 'cards';
  combined.append(grid);
  directory.append(combined);
  const items = sections.flatMap(section => {
    const label = section.querySelector('h2').textContent;
    category.add(new Option(label, label));
    return [...section.querySelectorAll('article')].map(card => {
      const a = card.querySelector('a'), button = card.querySelector('button');
      const name = a.lastChild.textContent.trim(), url = a.href;
      button.hidden = false;
      button.onclick = () => {
        if (favorites.has(url)) favorites.delete(url);
        else favorites.add(url);
        try { localStorage.setItem(key, JSON.stringify([...favorites])); }
        catch { temporary = true; }
        render();
        if (!card.hidden) button.focus({preventScroll:true});
        else filter.focus();
      };
      if (location.protocol !== 'file:' && a.protocol === 'https:') {
        const icon = new Image(16,16);
        icon.alt = '';
        icon.loading = 'lazy';
        icon.referrerPolicy = 'no-referrer';
        icon.onerror = () => icon.remove();
        icon.src = a.origin + '/favicon.ico';
        card.querySelector('small').prepend(icon);
      }
      return {card,button,name,url,label,section,pick:card.dataset.pick,
        search:[label,url,card.textContent].join(' ').toLowerCase()};
    });
  });
  function render() {
    let count = 0;
    const mode = sort.selectedIndex;
    const words = query.value.trim().toLowerCase().split(/\s+/);
    const rank = x => favorites.has(x.url) ? 0 : x.pick === '★' ? 1 : x.pick ? 2 : 3;
    combined.hidden = !mode;
    sections.forEach(s => s.hidden = true);
    const ordered = [...items].sort((a,b) => mode === 1 ? a.name.localeCompare(b.name) :
      mode === 2 ? b.card.dataset.date.localeCompare(a.card.dataset.date) : rank(a)-rank(b));
    for (const {card,button,name,url,label,section,pick,search} of ordered) {
      const saved = favorites.has(url);
      button.textContent = saved ? '★' : '☆';
      button.setAttribute('aria-pressed',saved);
      button.title = (saved ? 'Remove from My Favorites: ' : 'Add to My Favorites: ') + name;
      button.setAttribute('aria-label',button.title);
      card.hidden = !!((category.value && category.value !== label) ||
        (filter.selectedIndex === 1 && !saved) || (filter.selectedIndex === 2 && !pick) ||
        !words.every(word => search.includes(word)));
      (mode ? grid : section.lastElementChild).append(card);
      if (!card.hidden) {
        count++;
        if (!mode) section.hidden = false;
      }
    }
    document.querySelector('[role=status]').textContent =
      (count ? count + ' of ' + items.length + ' resources' : 'No matches. Try another search or filter.') +
      (temporary ? ' Favorites are temporary in this browser.' : '');
  }
  controls.hidden = false;
  controls.oninput = render;
  render();
})();
