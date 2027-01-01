// Run with node tests/catalog.cjs. No bookmarklet code is executed.
const {readFileSync, readdirSync} = require('node:fs');
const {Script,runInNewContext} = require('node:vm');
const assert = require('node:assert/strict');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const unescape = s => s.replaceAll('&#x27;',"'").replaceAll('&quot;','"')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const index = read('assets/catalog.js');
new Script(index);
new Script(read('assets/install.js'));
const parse = require('../assets/catalog.js');
const md = read('README.md');
const embeddedIcon = '<link rel="icon" type="image/x-icon" href="../favicon.ico">\n' +
  '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' +
  Buffer.from(read('favicon.svg'), 'utf8').toString('base64') + '">';
const ico = readFileSync('favicon.ico');
assert.equal(ico.readUInt16LE(0),0);
assert.equal(ico.readUInt16LE(2),1);
assert.equal(ico.readUInt16LE(4),3);
assert.deepEqual([ico[6],ico[22],ico[38]],[16,32,48]);
for (const file of ['index.html','links.html']) {
  assert(read(file).includes('<link rel="icon" type="image/x-icon" href="favicon.ico">\n' +
    '<link rel="icon" type="image/svg+xml" href="favicon.svg">'),file);
}
for (const folder of ['Bookmarklets','Versions']) {
  for (const file of readdirSync(folder).filter(f=>f.endsWith('.html'))) {
    assert.equal(read(folder+'/'+file).split(embeddedIcon).length,2,folder+'/'+file);
  }
}
// Ratings are independent of the README and sort within each category only.
const sample = parse(`<!-- catalog:start -->
### One
- [First](Bookmarklets/first.html) — Test
- [+ Plus](Bookmarklets/plus.html) — Test
- [★ Star](Bookmarklets/star.html) — Test
- [Second](Bookmarklets/second.html) — Test · Versions: Original / Night mode
- [⭐ Other](Bookmarklets/other.html) — Test
### Two
- [Another](Bookmarklets/another.html) — Test
<!-- catalog:end -->`);
const saved = new Set(['Bookmarklets/second.html','Bookmarklets/plus.html','Bookmarklets/another.html']);
function titles(view, query='') {
  return parse.visibleGroups(sample, view, query, saved).map(g => g.rows.map(r => r.title));
}
assert.deepEqual(titles('all'), [['Plus','Second','Star','Other','First'],['Another']]);
assert.deepEqual(titles('mine'), [['Plus','Second'],['Another']]);
assert.deepEqual(titles('recommended'), [['Plus','Star','Other'],[]]);
assert.deepEqual(titles('mine','NIGHT test'), [['Second'],[]]);
assert.deepEqual(titles('recommended','night'), [[],[]]);
saved.clear();
assert.deepEqual(titles('mine'), [[],[]]);
assert.deepEqual(titles('all'), [['Star','Other','Plus','First','Second'],['Another']]);
assert.deepEqual(sample[0].rows.map(r => r.title), ['First','Plus','Star','Second','Other']);

// A hidden group keeps its installers and saved stars, but has no filter or search hits.
const toggleSample = `<!-- catalog:start -->
### Temporary
<!-- visible: no -->
- [★ Demo](Bookmarklets/demo.html) — Example
### Permanent
- [Other](Bookmarklets/other.html) — Example
<!-- catalog:end -->`;
const demoStars = new Set(['Bookmarklets/demo.html']);
const groups = parse(toggleSample);
assert.equal(groups.length, 2);
for (const view of ['all','recommended','mine']) {
  const filtered = parse.visibleGroups(groups, view, 'demo', demoStars);
  assert.deepEqual(filtered.map(g => g.category), ['Permanent']);
  assert.equal(filtered[0].rows.length, 0);
}
const restored = parse(toggleSample.replace('visible: no','visible: yes'));
assert.equal(parse.visibleGroups(restored,'mine','demo',demoStars)[0].rows[0].title,'Demo');
assert.equal(parse.findCategory(groups, '#temporary'), '');
assert.equal(parse.findCategory(groups, '#permanent'), 'Permanent');
assert.equal(parse.findCategory(restored, '#temporary'), 'Temporary');
assert.equal(parse.findCategory(restored, '#%E0%A4%A'), '');

const individual = toggleSample.replace('visible: no','visible: yes')
  .replace(/^- .*Demo.*$/m, '<!-- hidden: $& · Versions: Default / Alternate -->')
  .replace('### Permanent', '- [Sibling](Bookmarklets/sibling.html) — Example\n### Permanent');
const mixed = parse(individual);
assert.deepEqual(mixed[0].rows[0].labels, ['Default','Alternate']);
for (const view of ['all','recommended','mine']) {
  assert.deepEqual(parse.visibleGroups(mixed,view,'demo',demoStars)[0].rows, []);
}
assert.deepEqual(parse.visibleGroups(mixed,'all','',demoStars)[0].rows.map(r => r.title), ['Sibling']);
assert.equal(parse.visibleGroups(parse(individual.replace(/^- .*Sibling.*$/m,'')),'all','',demoStars).length,1);

const sections = parse(md);
const visibleSections = sections.filter(g => !g.hidden && g.rows.some(r => !r.hidden));
const slugs = visibleSections.map(g => parse.slugify(g.category));
assert(slugs.every(Boolean), 'Empty category slug');
assert.equal(new Set(slugs).size, slugs.length, 'Duplicate category slug');
for (const g of visibleSections) {
  assert.equal(parse.findCategory(sections, '#' + parse.slugify(g.category)), g.category);
}
assert.equal(parse.findCategory(sections, '#selected-text'), '');
assert.deepEqual([...read('index.html').matchAll(/class="row" href="([^"]+)" data-item=/g)].map(m => m[1]),
  sections.filter(g => !g.hidden).flatMap(g => g.rows.filter(r => !r.hidden).map(r => r.path)));
const rows = sections.flatMap(section => section.rows);

const bounds = md.split('<!-- catalog:start -->')[1].split('<!-- catalog:end -->')[0];
assert.equal([...bounds.matchAll(/^(?:<!-- hidden: )?[-*] /gm)].length, rows.length, 'A README entry could not be parsed');
assert.equal(new Set(rows.map(item=>item.path)).size, rows.length);
// The previous yellow installer remains a redirect for saved links.
const oldYellow = read('Bookmarklets/highlight-yellow.html');
assert(oldYellow.includes('<meta http-equiv="refresh" content="0; url=simple-highlighters.html">'));
assert(!oldYellow.includes('javascript:'));
const simple = rows.find(item => item.path === 'Bookmarklets/simple-highlighters.html');
assert.equal(simple.labels.length, 6);
const noteTexts = [...read(simple.path).matchAll(/<span class="version-note">([^<]+)<\/span>/g)].map(m=>unescape(m[1]));
assert.equal(noteTexts.length, simple.labels.length);
assert.deepEqual(noteTexts.slice(1), require('../tools/versions.json')['simple-highlighters']);
const highlighters = sections.find(section => section.category === 'Highlighting').rows;
const redirects = new Set(['highlight-yellow.html']);
const oldVersions = new Set();
for (const [old, [target, first, count]] of Object.entries(parse.merged)) {
  redirects.add(old+'.html');
  const row = rows.find(r=>r.path==='Bookmarklets/'+target+'.html');
  const ids = read(row.path).match(/data-version-ids="([^"]+)"/)?.[1].split(',').map(Number)
    ?? row.labels.map((_, i) => i + 1);
  const valid = Array.from({length: count}, (_, i) => first + i).every(id => ids.includes(id));
  assert(valid, old);
  for (let i=1; i<=count; i++) {
    const file = i===1 ? 'Bookmarklets/'+old+'.html' : 'Versions/'+old+'-v'+i+'.html';
    if (i>1) oldVersions.add(file);
    const html = read(file);
    assert(html.includes(target+'.html#v'+(first+i-1)+'"'),file);
    assert(!html.includes('javascript:'),file);
  }
}
assert.deepEqual(rows.map(item=>item.path).sort().join('\n'),readdirSync('Bookmarklets').filter(f=>f.endsWith('.html') && !redirects.has(f)).map(f=>'Bookmarklets/'+f).sort().join('\n'));
// A version menu intentionally mirrors the primary link. Compare only the
// installable choices, not the generated copies in Versions/.
const unique = new Map();
let count = 0;
const categories = new Map(sections.flatMap(group => group.rows.map(row => [row.path,group.category])));
function checkFavorite(html,path) {
  assert.equal(html.split('id="favorite"').length,2,path);
  const [,key,primary,aliases] = html.match(/id="favorite"[^>]*data-key="([^"]+)" data-path="([^"]+)" data-aliases="([^"]*)"/);
  assert.equal(primary,path);
  assert.equal(key,parse.storageKey);
  const script = html.match(/<script data-favorite>\n([^]*?)\n<\/script>/)[1];
  assert.equal(script,read('assets/favorite.js').trimEnd(),path);
  const events = {};
  const button = {
    dataset:{key,path,aliases},
    setAttribute(k,v){this[k]=v}, getAttribute(k){return this[k]},
    addEventListener(k,f){this[k]=f}
  };
  let saved = ['other.html'];
  const localStorage = {
    getItem(k){assert.equal(k,key);return JSON.stringify(saved)},
    setItem(k,v){assert.equal(k,key);saved=JSON.parse(v)}
  };
  const document = {getElementById:id=>id==='favorite'?button:{}};
  runInNewContext(script,{document,localStorage,window:{addEventListener(k,f){events[k]=f}}});
  assert.equal(button['aria-pressed'],'false');
  button.click();
  assert.deepEqual(saved,['other.html',path]);
  assert.equal(button['aria-pressed'],'true');
  saved = ['other.html'];
  events.storage({key});
  assert.equal(button['aria-pressed'],'false');
  saved.push(aliases.split(' ')[0] || path);
  events.pageshow();
  assert.equal(button['aria-pressed'],'true');
  button.click();
  assert.deepEqual(saved,['other.html']);
}
function checkDetails(file, html, category, title, desc) {
  const field = pattern => unescape(html.match(pattern)?.[1] ?? '');
  assert.equal(field(/<title>([^<]*)</), title+' \u00b7 Bookmarklets',file);
  assert.equal(field(/<h1>([^<]*)</), title,file);
  const badge = html.match(/<a class="badge" href="([^"]+)">([^<]*)<\/a>/);
  assert(badge, file);
  assert.equal(badge[1], '../index.html#' + parse.slugify(category), file);
  assert.equal(unescape(badge[2]), category, file);
  assert.equal(field(/<p class="lead">([^<]*)</), desc,file);
  assert.equal(field(/<meta name="description" content="([^"]*)"/), desc,file);
  assert.equal(field(/<a [^>]*id="(?:bm-link|bookmark)"[^>]*>(?:\s*<span>&#9201;<\/span>\s*<span data-name>|\u2726 )?([^<]*)</),title,file);
}
for (const item of rows) {
  const html = read(item.path);
  checkFavorite(html,item.path);
  checkDetails(item.path,html,categories.get(item.path),item.title,item.desc);
  const options = [...html.matchAll(/<option value="(javascript:[^"]+)">/g)].map(m => m[1]);
  const href = html.match(/(?:href|data-template)="(javascript:[^"]+)"/)?.[1];
  assert(href, item.path);
  if (html.includes('<style data-installer>')) {
    assert(!/<(?:link|script) [^>]*(?:src|href)=/i.test(html.replace(embeddedIcon,'')),item.path);
    assert(html.includes('<style data-installer>\n'+read('assets/install.css').trimEnd()+'\n</style>'),item.path);
    assert(html.includes('<script data-installer>\n'+read('assets/install.js').trimEnd()+'\n</script>'),item.path);
    const raw = html.match(/<pre id="raw-code">(.*?)<\/pre>/)[1];
    assert.equal(raw, html.includes('data-template=') ? '' : href, item.path);
    assert.deepEqual([...html.matchAll(/<option value="[^"]+">([^<]+)<\/option>/g)].map(m=>unescape(m[1])),item.labels,item.path);
  }
  if(options.length) assert.equal(options[0],href);
  const recipes=html.match(/data-sources="([^"]+)"/)?.[1].split(' ');
  if(recipes?.some(source=>source.includes('+'))){
    assert.equal(recipes.length,options.length,item.path);
    for(const [i,source] of recipes.entries()){
      if(!source.includes('+'))continue;
      const code=source.split('+').map(name=>read('tools/bookmarklets/'+name+'.js').trim()).join('\n');
      assert.equal(decodeURIComponent(unescape(options[i]).slice(11)),'(() => {\n'+code+'\n})()',item.path+' option '+(i+1));
    }
  }
  if(html.includes('<script data-version-notes>')){
    const notes=[...html.matchAll(/<span class="version-note">([^<]+)<\/span>/g)].map(m=>unescape(m[1]));
    assert.equal(notes.length,options.length,item.path);
    const key=item.path.slice('Bookmarklets/'.length,-5);
    assert.deepEqual(notes.slice(1),require('../tools/versions.json')[key],item.path);
  }
  assert.equal(item.labels.length,options.length,item.path);
  for (const attr of options.length ? options : [href]) {
    const js = decodeURIComponent(unescape(attr).slice(11));
    assert(js.trim().length > 10);
    if (highlighters.includes(item) && js.includes('prompt(')) {
      assert(/getSelection\(\)[^]*?prompt\(/.test(js), 'Check for selected text before prompting in '+item.path);
    }
    const key = js.trim().replace(/;+$/, '');
    assert(!unique.has(key), 'Duplicate script in '+item.path+' and '+unique.get(key));
    unique.set(key,item.path);
    new Script(js,{filename:item.path});
    count++;
  }
}
console.log(sections.length+' categories, '+rows.length+' pages, '+count+' bookmark URLs and '+rows.filter(r=>r.mark).length+' recommendations verified.');

// The Bundle Maker opens a separate editor so all launches share one origin.
const bundleInstaller=read('Bookmarklets/bookmarklet-bundle-maker.html');
const bundleOpener=decodeURIComponent(bundleInstaller.match(/id="bm-link"[^>]*href="javascript:([^"]+)"/)[1]);
const editorPath='assets/bundle-maker.html';
assert(bundleOpener.includes(read('tools/bookmarklets/bundle-opener.js').trim()));
assert(bundleOpener.includes('/Bookmarklets/'+editorPath));
assert(bundleInstaller.includes('href="../'+editorPath+'"'));
const editorScripts=[...read(editorPath).matchAll(/<script src="\.\.\/(.+?)"><\/script>/g)].map(m=>m[1]);
assert.deepEqual(editorScripts,['panel','workbench','palette','bookmarklet-bundle-maker'].map(name=>'tools/bookmarklets/'+name+'.js'));
new Script(editorScripts.map(read).join('\n'),{filename:editorPath});

// Exercise the installer UI without running page-changing bookmarklets.
async function checkInstaller(file, html, urls) {
  const nodes = {};
  for (const [,id] of html.matchAll(/ id="([\w-]+)"/g)) {
    nodes['#'+id] = {
      textContent:id, validity:{valid:false}, value:'',
      getAttribute(key){return this[key] ?? null},
      setAttribute(key,value){this[key]=value},
      removeAttribute(key){delete this[key]},
      addEventListener(type,handler){this[type]=handler},
      focus(){}, select(){}
    };
  }
  const link = nodes['#bm-link'], scheme = nodes['#scheme'];
  const version = nodes['#version'];
  const copy = nodes['#copy-btn'];
  link[scheme ? 'data-template' : 'href'] = urls[0];
  if (version) {
    version['data-version-ids'] = html.match(/data-version-ids="([^"]+)"/)?.[1];
    version.length = urls.length;
    version.selectedIndex = 0;
    version.value = urls[0];
    version.selectedOptions = [{textContent:'Standard'}];
  }
  let copied;
  const navigator = {clipboard:{writeText(text){copied=text}}};
  const document = {querySelector:key=>nodes[key],execCommand:()=>false};
  const inline = html.match(/<script data-installer>([^]*?)<\/script>/)[1];
  const ids = version?.['data-version-ids']?.split(',').map(Number);
  if (ids) {
    for (const [i,id] of ids.entries()) {
      const location = {protocol:'https:',href:'https://example.org/'+file,hash:'#v'+id};
      const history = {replaceState:(_,__,url)=>{assert.equal(url,id===1 ? location.href : location.hash,file)}};
      version.selectedIndex = 0;
      runInNewContext(inline,{document,navigator,location,history});
      assert.equal(version.selectedIndex,i,file);
    }
    version.selectedIndex = 0;
  }
  runInNewContext(inline,{document,navigator,location:{protocol:'file:',hash:''}});
  if (scheme) {
    assert(copy.disabled && !link.href,file);
    scheme.validity.valid=true;
    scheme.value='obsidian';
    scheme.input();
  }
  for (const [i,url] of urls.entries()) {
    if (version) {
      version.value=url;
      version.selectedIndex=i;
      version.change();
    }
    const expected = scheme ? url.replaceAll('yourprotocol','obsidian') : url;
    assert.equal(link.href,expected,file);
    assert.equal(nodes['#raw-code'].textContent,expected,file);
    assert.equal(nodes['#source'].textContent,decodeURIComponent(expected.slice(11)),file);
    await copy.click();
    assert.equal(copied,expected,file);
  }
  navigator.clipboard = undefined;
  await copy.click();
  assert.equal(nodes['#manual'].value,link.href,file);
  assert.equal(nodes['#manual'].hidden,false,file);
}
async function checkPages(){
  const files = new Set();
  for (const {path,title,labels,desc} of rows) {
    const html=read(path);
    if (!html.includes('<style data-installer>')) continue;
    const options=[...html.matchAll(/<option value="(javascript:[^"]+)">/g)].map(m=>m[1]);
    const primary=html.match(/(?:href|data-template)="(javascript:[^"]+)"/)[1];
    await checkInstaller(path,html,options.length?options:[primary]);
    const ids = html.match(/data-version-ids="([^"]+)"/)?.[1].split(',').map(Number)
      ?? options.map((_,i)=>i+1);
    assert.equal(ids.length,options.length,path);
    for (const [i,id] of ids.entries()) {
      if (id === 1) continue;
      const file=path.replace('Bookmarklets/','Versions/').replace('.html','-v'+id+'.html');
      assert(html.includes('href="../'+file+'"'),file);
      const page=read(file);
      const slug = path.slice('Bookmarklets/'.length,-5);
      const note = i ? require('../tools/versions.json')[slug][i-1]
        : unescape(html.match(/data-default-description="([^"]+)"/)?.[1] ?? '') || desc;
      checkFavorite(page,path);
      checkDetails(file,page,categories.get(path),title+' \u00b7 '+labels[i],note);
      assert(!page.includes('<select') && page.includes('href="../'+path+'"'),file);
      assert.equal(page.match(/(?:href|data-template)="(javascript:[^"]+)"/)[1],options[i],file);
      await checkInstaller(file,page,[options[i]]);
      files.add(file);
    }
  }
  assert.equal(files.size+oldVersions.size,readdirSync('Versions').filter(f=>f.endsWith('.html')).length);
  console.log(files.size+' separate versions match their menus. Copy and manual fallback checks passed.');
}
checkPages().catch(error=>{ console.error(error); process.exitCode=1; });
