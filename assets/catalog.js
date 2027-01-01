(() => {
  // Former slug -> [collection, first version number, number of choices].
  const merged = {
    "heading-audit": ["heading-map-bookmarklet-install", 2, 1],
    "heading-map-v1": ["heading-map-bookmarklet-install", 2, 1],
    "page-info-icon": ["page-info", 4, 3],
    "smaller-type": ["larger-type", 2, 1],
    "images-smaller": ["images-larger", 2, 1],
    "right-click": ["context-menu", 2, 1],
    "standalone-enable": ["standalone-toggle", 3, 3],
    "standalone-disable": ["standalone-toggle", 6, 3],
    "crop": ["crop-style", 2, 1],
    "site-bing": ["site-google", 3, 2],
    "site-yandex": ["site-google", 5, 2],
    "copy-as-plain-text": ["copy-as-markdown", 2, 1],
    "copy-as-html": ["copy-as-markdown", 3, 1]
  };

  // Catalog grammar is documented next to the list in README.md.
  function parse(markdown) {
    const body = markdown.split('<!-- catalog:start -->')[1]?.split('<!-- catalog:end -->')[0];
    if (!body) throw Error('Missing catalog bounds');
    const groups = [];
    for (const line of body.split(/\r?\n/).map(x => x.trim())) {
      if (!line) continue;
      if (line.startsWith('### ')) {
        groups.push({category: line.slice(4).trim(), rows: []});
        continue;
      }
      if (groups.length && /^<!--\s*visible:\s*no\s*-->$/i.test(line)) {
        groups.at(-1).hidden = true;
        continue;
      }
      const wrapped = line.match(/^<!-- hidden: ([-*] .+) -->$/);
      const match = (wrapped ? wrapped[1] : line).match(/^[-*] \[([★+⭐]?)\s*([^\]]+)\]\((?:https:\/\/hypercub3\.github\.io\/Bookmarklets\/|\.\/)?(Bookmarklets\/[\w.-]+\.html)\)\s+—\s+(.+)$/i);
      if (!match || !groups.length) continue;
      const [,mark,title,path,info] = match;
      const [desc,variants] = info.split(' · Versions: ');
      const item = {mark,title,path,desc,labels: variants?.split(' / ') || []};
      if (wrapped) item.hidden = true;
      groups.at(-1).rows.push(item);
    }
    if (!groups.some(group => group.rows.length)) throw Error('Empty catalog');
    return groups.filter(g => g.rows.length);
  }
  function visibleGroups(groups, view, search, favorites) {
    const terms = search.toLowerCase().trim().split(/\s+/);
    function matches(item) {
      if (item.hidden) return false;
      if (view === 'mine' && !favorites.has(item.path)) return false;
      if (view === 'recommended' && !item.mark) return false;
      const text = [item.title,item.desc,...item.labels].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    }
    function rank(item) {
      if (favorites.has(item.path)) return 0;
      if (!item.mark) return 3;
      return item.mark === '+' ? 2 : 1;
    }
    // Sort a filtered copy so ties always follow the original README order.
    return groups.filter(g => !g.hidden && g.rows.some(item => !item.hidden)).map(g => ({
      category: g.category, rows: g.rows.filter(matches).sort((a,b) => rank(a) - rank(b))
    }));
  }

  const slugify = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const decodeHash = hash => {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    try { return decodeURIComponent(raw); } catch { return raw; }
  };
  const findCategory = (list, value) => {
    if (!value) return '';
    const key = decodeHash(value);
    const slug = slugify(key);
    const match = list.find(g => !g.hidden && g.rows.some(item => !item.hidden) &&
      (g.category === key || (slug && slugify(g.category) === slug)));
    return match ? match.category : '';
  };

  const storageKey = 'hypercub3.bookmarklets.favorites.v1';
  const aliases = new Map([['Bookmarklets/highlight-yellow.html','Bookmarklets/simple-highlighters.html']]);
  for (const [old, [target]] of Object.entries(merged))
    aliases.set('Bookmarklets/'+old+'.html', 'Bookmarklets/'+target+'.html');

  if (typeof module !== 'undefined' && module.exports && typeof document === 'undefined') {
    parse.storageKey = storageKey;
    parse.aliases = aliases;
    module.exports = parse;
    module.exports.merged = merged;
    module.exports.visibleGroups = visibleGroups;
    module.exports.slugify = slugify;
    module.exports.findCategory = findCategory;
    return;
  }

  const $ = id => document.getElementById(id);
  const query = $('query'), views = $('views'), reset = $('reset');
  const catalog = $('catalog'), nav = $('categories');
  const create = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  let groups = [...catalog.querySelectorAll('section')].map(section => ({
    category: section.querySelector('h2').textContent,
    rows: [...section.querySelectorAll('a')].map(a => JSON.parse(a.dataset.item))
  }));
  let category = '', view = 'all';
  const validViews = new Set(['all', 'mine', 'recommended']);
  function saveState(push) {
    const state = {category, view, q: query.value};
    const slug = category ? slugify(category) : '';
    const url = slug ? '#' + slug : location.href.split('#')[0];
    try {
      if (push) history.pushState(state, '', url);
      else history.replaceState(state, '', url);
    } catch {
      if (slug) location.hash = slug;
    }
  }
  function restoreState(state) {
    view = state && validViews.has(state.view) ? state.view : 'all';
    query.value = state && typeof state.q === 'string' ? state.q : '';
    const raw = state && typeof state.category === 'string' ? state.category : location.hash;
    category = findCategory(groups, raw);
  }
  function loadFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) {
        const paths = new Set(saved.filter(path => typeof path === 'string'));
        for (const [old, target] of aliases) if (paths.delete(old)) paths.add(target);
        return paths;
      }
    } catch {
      // The page still works without access to storage.
    }
    return new Set();
  }
  let favorites = loadFavorites();
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      favorites = loadFavorites();
      draw();
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      favorites = loadFavorites();
      draw();
    }
  });

  window.addEventListener('popstate', event => {
    restoreState(event.state);
    draw();
  });
  window.addEventListener('hashchange', () => {
    const fromHash = findCategory(groups, location.hash);
    if (fromHash !== category) {
      category = fromHash;
      draw();
    }
  });

  function toggle(path, keyboard) {
    if (favorites.has(path)) favorites.delete(path);
    else favorites.add(path);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...favorites]));
      $('storage-note').hidden = true;
    } catch {
      $('storage-note').hidden = false;
    }
    draw();
    // The row can move or disappear from My Favorites.
    const star = catalog.querySelector('button[data-path="' + path + '"]');
    const target = star || catalog.querySelector('.star') || views.querySelector('[aria-pressed="true"]');
    target.focus({preventScroll: !keyboard});
  }

  function choose(value) {
    const changed = category !== value;
    category = value;
    draw();
    if (changed) saveState(true);
    nav.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    if (window.scrollY > $('query').getBoundingClientRect().bottom + window.scrollY)
      document.querySelector('.filters').scrollIntoView();
  }
  function row(item) {
    const entry = create('div', '', 'entry');
    const saved = favorites.has(item.path);
    const star = create('button', saved ? '★' : '☆', 'star');
    star.type = 'button';
    star.dataset.path = item.path;
    star.title = saved ? 'Remove from My Favorites' : 'Add to My Favorites';
    star.setAttribute('aria-label', 'Favorite ' + item.title);
    star.setAttribute('aria-pressed', String(saved));
    star.onclick = event => toggle(item.path, event.detail === 0);

    const a = create('a', '', 'row');
    a.href = item.path;
    const copy = create('div');
    const title = create('strong',item.title);
    if (item.mark) {
      const pick = create('span', item.mark === '+' ? '+' : '★', 'pick');
      pick.title = item.mark === '+' ? 'Recommended by Hypercub3' : 'Top pick by Hypercub3';
      pick.setAttribute('role','img');
      pick.setAttribute('aria-label',pick.title);
      title.append(pick);
    }
    copy.append(title,create('p',item.desc));
    a.append(copy);
    if (item.labels.length > 1) a.append(create('small', item.labels.length+' versions'));
    const arrow = create('span','›','arrow');
    arrow.setAttribute('aria-hidden','true');
    a.append(arrow);
    entry.append(star, a);
    return entry;
  }
  function draw() {
    const filtered = visibleGroups(groups, view, query.value, favorites);
    if (category && !filtered.some(g => g.category === category)) category = '';
    const total = filtered.reduce((n,g) => n + g.rows.length,0);
    let shown = 0;
    const content = document.createDocumentFragment();
    const buttons = document.createDocumentFragment();
    function filter(name,n) {
      const button = create('button',name || 'All tools');
      button.setAttribute('aria-pressed',String(category===name));
      button.append(create('span',String(n)));
      button.onclick = () => choose(name);
      buttons.append(button);
    }
    filter('',total);
    for (const group of filtered) {
      filter(group.category,group.rows.length);
      if ((category && category !== group.category) || !group.rows.length) continue;
      const section = create('section');
      section.append(create('h2',group.category));
      for (const item of group.rows) section.append(row(item));
      shown += group.rows.length;
      content.append(section);
    }
    if (!shown) {
      const empty = view === 'mine' && !total && !query.value
        ? 'No favorites yet. Choose All and tap ☆ next to a tool to save it here.'
        : 'No matching tools. Clear the filters or try another search.';
      content.append(create('p', empty, 'empty'));
    }
    nav.replaceChildren(buttons);
    catalog.replaceChildren(content);
    $('count').textContent = shown + (shown===1 ? ' tool' : ' tools');
    reset.hidden = !(category || view !== 'all' || query.value);
    for (const button of views.children)
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
  }
  query.oninput = () => { draw(); saveState(false); };
  for (const button of views.children) {
    button.onclick = () => { view = button.dataset.view; draw(); saveState(false); };
  }
  reset.onclick = () => {
    const changed = category !== '';
    category = ''; view = 'all'; query.value = '';
    draw();
    saveState(changed);
    query.focus();
  };
  restoreState(history.state);
  draw();
  if (location.protocol !== 'file:') fetch('./README.md',{cache:'no-cache'})
    .then(response => { if (!response.ok) throw Error('Missing README'); return response.text(); })
    .then(markdown => {
      groups = parse(markdown);
      if (!category && !history.state?.category && location.hash)
        category = findCategory(groups, location.hash);
      draw();
    })
    .catch(() => {
      $('count').title = 'Showing the bundled catalog because README.md could not be loaded.';
    });
})();
