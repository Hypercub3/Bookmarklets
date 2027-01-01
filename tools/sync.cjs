// Regenerate the offline catalog and standalone installer pages from README.md.
const fs = require('node:fs');
const path = require('node:path');
const parse = require('../assets/catalog.js');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n','\n');
const write = (file, text) => fs.writeFileSync(path.join(root, file), text);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md = read('README.md');
const groups = parse(md);
const body = md.split('<!-- catalog:start -->')[1].split('<!-- catalog:end -->')[0];
if (body.match(/^\s*(?:<!-- hidden: )?[-*] /gm)?.length !== groups.flatMap(g=>g.rows).length)
  throw Error('Check the Markdown format of the catalog entries.');

const style = read('assets/install.css').trimEnd();
const script = read('assets/install.js').trimEnd();
const favoriteStyle = read('assets/favorite.css').trimEnd();
const favoriteScript = read('assets/favorite.js').trimEnd();
// Keep the SVG self-contained and provide a traditional ICO for older browsers.
const favicon = '<link rel="icon" type="image/x-icon" href="../favicon.ico">\n' +
  '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' +
  Buffer.from(read('favicon.svg'), 'utf8').toString('base64') + '">';
function addFavicon(html) {
  const icons = /(?:<link rel="icon"[^>]*>\n?)+/;
  return icons.test(html) ? html.replace(icons, () => favicon + '\n') :
    html.replace(/<title>/, () => favicon + '\n<title>');
}
// Include custom installers and pass the primary path on to all variants.
const badgeTag = /<(span|a) class="badge"[^>]*>[^<]*<\/\1>/;
function addFavorite(html, path) {
  const aliases = [...parse.aliases].filter(([,target]) => target === path).map(([old]) => old);
  const badge = html.match(badgeTag)?.[0];
  if (!badge) throw Error('Missing badge in '+path);
  const block = `<style data-favorite>
${favoriteStyle}
</style>
<div class="installer-tools">
  ${badge}
  <button type="button" hidden id="favorite" aria-label="My Favorites" data-key="${parse.storageKey}" data-path="${path}" data-aliases="${aliases.join(' ')}"></button>
</div>
<small id="favorite-note" role="status"></small>
<script data-favorite>
${favoriteScript}
</script>`;
  return html.replace(new RegExp('<style data-favorite>[^]*?</script>|' + badgeTag.source), () => block);
}

const descriptions = require('./versions.json');
fs.mkdirSync(path.join(root,'Versions'),{recursive:true});

// Use plain catalog text only in presentation fields. Leave bookmark URLs,
// version notes and tool-specific instructions intact.
function syncDetails(html, {title, desc}, category) {
  const name = escape(title);
  const lead = escape(desc);
  const slug = parse.slugify(category);
  const href = slug ? '../index.html#'+slug : '../index.html';
  return html
    .replace(/<title>.*?<\/title>/, () => '<title>'+name+' \u00b7 Bookmarklets</title>')
    .replace(/<meta name="description"[^>]*>/, () => '<meta name="description" content="'+lead+'">')
    .replace(badgeTag, () => '<a class="badge" href="'+href+'">'+escape(category)+'</a>')
    .replace(/<h1>[^<]*<\/h1>/, () => '<h1>'+name+'</h1>')
    .replace(/<p class="lead">[^]*?<\/p>/, () => '<p class="lead">'+lead+'</p>')
    .replace(/(<a [^>]*id="bm-link"[^>]*>)[^<]*<\/a>/, (_,open) => open+name+'</a>')
    .replace(/(<a [^>]*id="bookmark"[^>]*>\u2726 )[^<]*<\/a>/, (_,open) => open+name+'</a>')
    .replace(/(name it <strong>|<span id="bookmark-name">)[^<]+(?=<\/)/, (_,open) => open+name)
    .replace(/(<(?:span|code|strong) data-name>)[^<]*(?=<\/)/g, (_,open) => open+name);
}

// Each alternate bookmark gets a direct, portable installer. Keep the original
// version order and the #v links on the grouped installer stable.
function publishVariants(item, html) {
  const options = [...html.matchAll(/<option value="(javascript:[^"]+)">([^<]+)<\/option>/g)];
  if (!options.length) return html;
  const slug = path.basename(item.path, '.html');
  if (descriptions[slug]?.length !== options.length - 1)
    throw Error('Update tools/versions.json for '+slug);
  const ids = html.match(/data-version-ids="([^"]+)"/)?.[1].split(',').map(Number)
    ?? options.map((_,i) => i+1);
  if (ids.length !== options.length || ids.some((n,i) => !Number.isInteger(n) || n <= (ids[i-1] || 0)))
    throw Error('Check version IDs for '+slug);
  const list = [];
  const defaultNote = html.match(/<select [^>]*data-default-description="([^"]+)"/)?.[1];
  const note = text => defaultNote ? '<span class="version-note">'+text+'</span>' : text;
  const section = /<h3>Available versions<\/h3>[^]*?<\/ul>/;
  for (let i=0; i<options.length; ++i) {
    const [,url,label] = options[i];
    if (ids[i] === 1) {
      list.push('<li>'+label+(defaultNote ? ' — '+note(defaultNote) : '')+'</li>');
      continue;
    }
    // Keep a standalone link when a former alternative becomes the default.
    const file = 'Versions/'+slug+'-v'+ids[i]+'.html';
    const lead = i ? escape(descriptions[slug][i-1]) : (defaultNote || escape(item.desc));
    const name = escape(item.title)+' · '+label;
    const scheme = html.includes('id="scheme"');
    const page = html
      .replace(/<title>.*?<\/title>/, () => '<title>'+name+' · Bookmarklets</title>')
      .replace(/<meta name="description".*?>/, () => '<meta name="description" content="'+lead+'">')
      .replace(/<h1>.*?<\/h1>/, () => '<h1>'+name+'</h1>')
      .replace(/<p class="lead">.*?<\/p>/, () => '<p class="lead">'+lead+'</p>')
      .replace(/<div data-version-help="([^"]+)">([^]*?)<\/div>\n?/g,
        (_, versions, help) => versions.split(' ').includes(String(ids[i])) ? help+'\n' : '')
      .replace(/<script data-version-notes>[^]*?<\/script>\n?/, '')
      .replace(/<label>Version<select[^]*?<\/select><\/label>/,'')
      .replace(/((?:href|data-template)=")javascript:[^"]+">[^<]+<\/a>/, (_,prefix) => prefix+url+'">'+name+'</a>')
      .replace(/<pre id="raw-code">.*?<\/pre>/, () => '<pre id="raw-code">'+(scheme?'':url)+'</pre>')
      .replace(/<h3>Using this tool<\/h3>\s*<p>.*?<\/p>/, () => '<h3>Using this tool</h3><p>'+lead+'</p>')
      .replace(section, () => '<p><a href="../'+item.path+'">See all versions of '+escape(item.title)+'</a></p>')
      .replace(/name it <strong>.*?<\/strong>/, () => 'name it <strong>'+name+'</strong>')
      .replace('/blob/main/'+item.path, '/blob/main/'+file);
    write(file, page);
    list.push('<li><a href="../'+file+'">'+label+'</a> — '+note(lead)+'</li>');
  }
  return html.replace(section, () => '<h3>Available versions</h3>\n<p>Choose a version above or open its separate installer below.</p>\n<ul>'+list.join('\n')+'</ul>');
}

// Bundle readable sources and helpers into standalone bookmark URLs.
function embedBookmarklet(item, html) {
  const helpers = html.match(/data-helpers="([a-z ]+)"/);
  const recipes = html.match(/data-sources="([^"]+)"/)?.[1];
  if (!helpers && !recipes) return html;
  // A single name inherits the default helpers. A + list is a complete
  // bundle in dependency order. A dash keeps an inline legacy option intact.
  const sources = recipes?.split(' ') || [path.basename(item.path, '.html')];
  const urls = sources.map(source => {
    if (source === '-') return null;
    const names = source.includes('+') ? source.split('+') : [...(helpers?.[1].split(' ') || []), source];
    if (names.some(name => !/^[\w-]+$/.test(name))) throw Error('Invalid source in '+item.path);
    const code = names.map(name => read('tools/bookmarklets/'+name+'.js').trim()).join('\n');
    return 'javascript:' + encodeURIComponent('(() => {\n'+code+'\n})()');
  });
  if (urls.length > 1) {
    let index = 0;
    html = html.replace(/<option value="javascript:[^"]+"/g, original => {
      const url = urls[index++];
      return url ? '<option value="'+url+'"' : original;
    });
    if (index !== urls.length) throw Error('Check source count for '+item.path);
  }
  const url = urls[0];
  if (!url) return html;
  return html
    .replace(/href="javascript:[^"]*"/, () => 'href="'+url+'"')
    .replace(/<pre id="raw-code">.*?<\/pre>/, () => '<pre id="raw-code">'+url+'</pre>');
}

// Preserve links to both the old grouped pages and their standalone alternatives.
for (const [old, [target, first, count]] of Object.entries(parse.merged)) {
  const item = groups.flatMap(g => g.rows).find(r => r.path === 'Bookmarklets/'+target+'.html');
  const ids = read(item.path).match(/data-version-ids="([^"]+)"/)?.[1].split(',').map(Number)
    ?? item.labels.map((_, i) => i + 1);
  const valid = Array.from({length: count}, (_, i) => first + i).every(id => ids.includes(id));
  if (!valid) throw Error('Check redirect for '+old);
  for (let i = 1; i <= count; i++) {
    const file = i === 1 ? 'Bookmarklets/'+old+'.html' : 'Versions/'+old+'-v'+i+'.html';
    const base = (i === 1 ? '' : '../Bookmarklets/')+target+'.html#v';
    const url = base+(first+i-1);
    const script = i === 1 && count > 1
      ? '<script>const n = Number(location.hash.match(/^#v(\\d+)$/)?.[1]);\n'+
        'location.replace("'+base+'"+('+first+' + (n >= 1 && n <= '+count+' ? n-1 : 0)));</script>\n'
      : '';
    write(file, '<!doctype html>\n<meta charset="utf-8">\n'+favicon+'\n<title>'+escape(item.title)+'</title>\n'+script+
      '<meta http-equiv="refresh" content="0; url='+url+'">\n<a href="'+url+'">'+escape(item.title)+'</a>\n');
  }
}

const yellowRedirect = 'Bookmarklets/highlight-yellow.html';
const yellow = read(yellowRedirect);
const brandedYellow = addFavicon(yellow);
if (brandedYellow !== yellow) write(yellowRedirect, brandedYellow);

const sections = [];
for (const {category, rows, hidden} of groups) {
  // Keep generating installers and versions even for a hidden category.
  const section = [];
  section.push('<section><h2>'+escape(category)+'</h2>');
  for (const item of rows) {
    const {path, title, desc, mark} = item;
    const original = read(path);
    let html = addFavicon(addFavorite(syncDetails(original, item, category), path));
    if (html.includes('<style data-installer>')) {
      const embedded = html
        .replace(/<style data-installer>[^]*?<\/style>/, () => '<style data-installer>\n'+style+'\n</style>')
        .replace(/<script data-installer>[^]*?<\/script>/, () => '<script data-installer>\n'+script+'\n</script>');
      html = publishVariants(item, embedBookmarklet(item, embedded));
    }
    if (html !== original) write(path, html);
    if (item.hidden) continue;
    const label = escape((mark ? mark+' ' : '')+title);
    section.push('<a class="row" href="'+path+'" data-item="'+escape(JSON.stringify(item))+'"><div><strong>'+label+'</strong><p>'+escape(desc)+'</p></div></a>');
  }
  section.push('</section>');
  if (!hidden && section.length > 2) sections.push(...section);
}
const index = read('index.html');
const target = /<div id="catalog">(?:[^]*?<\/section>)?\n<\/div>/;
if (!target.test(index)) throw Error('Missing fallback catalog');
write('index.html', index.replace(target, () => '<div id="catalog">'+sections.join('\n')+'\n</div>'));
