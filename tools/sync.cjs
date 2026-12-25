// Optional maintenance for offline copies. GitHub Pages reads README.md directly.
const fs = require('node:fs');
const path = require('node:path');
const parse = require('../assets/catalog.js');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n','\n');
const write = (file, text) => fs.writeFileSync(path.join(root, file), text);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md = read('README.md');
const groups = parse(md, {includeAll:true});
const published = new Map(parse(md).flatMap(g => g.rows.map(item => [item.path,item])));
const body = md.split('<!-- catalog:start -->')[1].split('<!-- catalog:end -->')[0];
if (body.match(/^\s*[-*] /gm)?.length !== groups.flatMap(g=>g.rows).length)
  throw Error('Check the Markdown format of the catalog entries.');

const style = read('assets/install.css').trimEnd();
const script = read('assets/install.js').trimEnd();
const originals = read('assets/originals.js').trimEnd();
const descriptions = require('./versions.json');
fs.mkdirSync(path.join(root,'Versions'),{recursive:true});

// Each alternate bookmark gets a direct, portable installer. Keep the original
// version order and the #v links on the grouped installer stable.
function publishVariants(item, html) {
  const options = [...html.matchAll(/<option value="(javascript:[^"]+)">([^<]+)<\/option>/g)];
  if (!options.length) return html;
  const slug = path.basename(item.path, '.html');
  if (descriptions[slug]?.length !== options.length - 1)
    throw Error('Update tools/versions.json for '+slug);
  const list = ['<li>Standard</li>'];
  const section = /<h3>Available versions<\/h3>[^]*?<\/ul>/;
  for (let i=1; i<options.length; ++i) {
    const [,url,label] = options[i];
    const file = 'Versions/'+slug+'-v'+(i+1)+'.html';
    const lead = escape(descriptions[slug][i-1]);
    const name = escape(item.title)+' · '+label;
    const scheme = html.includes('id="scheme"');
    const page = html
      .replace(/<title>.*?<\/title>/, () => '<title>'+name+' · Bookmarklets</title>')
      .replace(/<meta name="description".*?>/, () => '<meta name="description" content="'+lead+'">')
      .replace(/<h1>.*?<\/h1>/, () => '<h1>'+name+'</h1>')
      .replace(/<p class="lead">.*?<\/p>/, () => '<p class="lead">'+lead+'</p>')
      .replace(/<label>Version<select[^]*?<\/select><\/label>/,'')
      .replace(/((?:href|data-template)=")javascript:[^"]+">[^<]+<\/a>/, (_,prefix) => prefix+url+'">'+name+'</a>')
      .replace(/<pre id="raw-code">.*?<\/pre>/, () => '<pre id="raw-code">'+(scheme?'':url)+'</pre>')
      .replace(/<h3>Using this tool<\/h3>\s*<p>.*?<\/p>/, () => '<h3>Using this tool</h3><p>'+lead+'</p>')
      .replace(section, () => '<p><a href="../'+item.path+'">See all versions of '+escape(item.title)+'</a></p>')
      .replace(/name it <strong>.*?<\/strong>/, () => 'name it <strong>'+name+'</strong>')
      .replace('/blob/main/'+item.path, '/blob/main/'+file);
    write(file, page);
    list.push('<li><a href="../'+file+'">'+label+'</a> — '+lead+'</li>');
  }
  return html.replace(section, () => '<h3>Available versions</h3>\n<p>Choose a version above or open its separate installer below.</p>\n<ul>'+list.join('\n')+'</ul>');
}

// Bundle readable sources and helpers into standalone bookmark URLs.
function embedBookmarklet(item, html) {
  const helpers = html.match(/data-helpers="([a-z ]+)"/);
  if (!helpers) return html;
  const names = [...helpers[1].split(' '), path.basename(item.path, '.html')];
  const code = names.map(name => read('tools/bookmarklets/'+name+'.js').trim()).join('\n');
  const url = 'javascript:' + encodeURIComponent('(() => {\n'+code+'\n})()');
  return html
    .replace(/href="javascript:[^"]*"/, () => 'href="'+url+'"')
    .replace(/<pre id="raw-code">.*?<\/pre>/, () => '<pre id="raw-code">'+url+'</pre>');
}

const sections = [];
for (const {category, rows, hidden} of groups) {
  // Keep generating installers and versions even for a hidden category.
  const section = [];
  section.push('<section><h2>'+escape(category)+'</h2>');
  for (const item of rows) {
    const {path, title, desc, mark} = item;
    const html = read(path);
    if (html.includes('<style data-installer>')) {
      const embedded = html
        .replace(/<script data-originals>[^]*?<\/script>\n/, '')
        .replace(/<div data-version-section>([^]*?<\/ul>)<\/div>/, '$1')
        .replace(/<style data-installer>[^]*?<\/style>/, () => '<style data-installer>\n'+style+'\n</style>')
        .replace(/<script data-installer>[^]*?<\/script>/, () => '<script data-installer>\n'+script+'\n</script>');
      let updated = publishVariants(item, embedBookmarklet(item, embedded));
      // Only mixed menus need the extra script. Keep standalone versions self-contained.
      if (item.originals) {
        updated = updated
          .replace(/<h3>Available versions<\/h3>[^]*?<\/ul>/, html =>
            '<div data-version-section>'+html.replace('<ul>', '<ul data-versions>')+'</div>')
          .replace('<script data-installer>', () =>
            '<script data-originals>\n'+originals+'\n</script>\n<script data-installer>');
      }
      if (updated !== html) write(path, updated);
    }
    const row = published.get(path);
    if (!row) continue;
    const label = escape((mark ? mark+' ' : '')+title);
    section.push('<a class="row" href="'+(row.href || path)+'" data-item="'+escape(JSON.stringify(row))+'"><div><strong>'+label+'</strong><p>'+escape(desc)+'</p></div></a>');
  }
  section.push('</section>');
  if (!hidden && section.length > 2) sections.push(...section);
}
const index = read('index.html');
const target = /<div id="catalog">(?:[^]*?<\/section>)?\n<\/div>/;
if (!target.test(index)) throw Error('Missing fallback catalog');
write('index.html', index.replace(target, () => '<div id="catalog">'+sections.join('\n')+'\n</div>'));
