(() => {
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
      const match = line.match(/^[-*] \[([★+⭐]?)\s*([^\]]+)\]\((?:https:\/\/hypercub3\.github\.io\/Bookmarklets\/|\.\/)?(Bookmarklets\/[\w.-]+\.html)\)\s+—\s+(.+)$/i);
      if (!match || !groups.length) continue;
      const [,mark,title,path,info] = match;
      const [desc,variants] = info.split(' · Versions: ');
      groups.at(-1).rows.push({mark,title,path,desc,labels: variants?.split(' / ') || []});
    }
    if (!groups.some(group => group.rows.length)) throw Error('Empty catalog');
    return groups.filter(g => g.rows.length);
  }
  if (typeof module !== 'undefined' && module.exports && typeof document === 'undefined') {
    module.exports = parse;
    return;
  }

  const $ = id => document.getElementById(id);
  const query = $('query'), best = $('best'), reset = $('reset');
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
  let category = '', favorites = false;
  const matches = item => {
    const terms = query.value.toLowerCase().trim().split(/\s+/);
    const text = [item.title,item.desc,...item.labels].join(' ').toLowerCase();
    return (!favorites || item.mark) && terms.every(term => text.includes(term));
  };
  function choose(value) {
    category = value;
    draw();
    nav.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    if (window.scrollY > $('query').getBoundingClientRect().bottom + window.scrollY)
      document.querySelector('.filters').scrollIntoView();
  }
  function row(item) {
    const a = create('a', '', 'row');
    a.href = item.path;
    const copy = create('div');
    const title = create('strong',item.title);
    if (item.mark) {
      const pick = create('span',item.mark,'pick');
      pick.title = 'Best of its kind';
      pick.setAttribute('aria-label','Favorite');
      title.prepend(pick);
    }
    copy.append(title,create('p',item.desc));
    a.append(copy);
    if (item.labels.length > 1) a.append(create('small', item.labels.length+' versions'));
    const arrow = create('span','›','arrow');
    arrow.setAttribute('aria-hidden','true');
    a.append(arrow);
    return a;
  }
  function draw() {
    const filtered = groups.map(g => ({...g,rows:g.rows.filter(matches)}));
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
    if (!shown) content.append(create('p','No matching tools. Clear the filters or try another search.','empty'));
    nav.replaceChildren(buttons);
    catalog.replaceChildren(content);
    $('count').textContent = shown + (shown===1 ? ' tool' : ' tools') + (favorites ? ' · Favorites' : '');
    reset.hidden = !(category || favorites || query.value);
    best.setAttribute('aria-pressed',String(favorites));
  }
  query.oninput = draw;
  best.onclick = () => {favorites=!favorites; category='';draw();};
  reset.onclick = () => {category=''; favorites=false;query.value='';draw();query.focus();};
  draw();
  if (location.protocol !== 'file:') fetch('./README.md',{cache:'no-cache'})
    .then(response => { if (!response.ok) throw Error('Missing README'); return response.text(); })
    .then(markdown => {groups = parse(markdown);draw();})
    .catch(() => {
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
      const match = line.match(/^[-*] \[([★+⭐]?)\s*([^\]]+)\]\((?:https:\/\/hypercub3\.github\.io\/Bookmarklets\/|\.\/)?(Bookmarklets\/[\w.-]+\.html)\)\s+—\s+(.+)$/i);
      if (!match || !groups.length) continue;
      const [,mark,title,path,info] = match;
      const [desc,variants] = info.split(' · Versions: ');
      groups.at(-1).rows.push({mark,title,path,desc,labels: variants?.split(' / ') || []});
    }
    if (!groups.some(group => group.rows.length)) throw Error('Empty catalog');
    return groups.filter(g => g.rows.length);
  }
  if (typeof module !== 'undefined' && module.exports && typeof document === 'undefined') {
    module.exports = parse;
    return;
  }
 $('count').title='Showing the bundled catalog because README.md could not be loaded.'; });
})();