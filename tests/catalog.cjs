// Run with node tests/catalog.cjs. No bookmarklet code is executed.
const {readFileSync, readdirSync} = require('node:fs');
const {Script} = require('node:vm');
const assert = require('node:assert/strict');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const unescape = s => s.replaceAll('&#x27;',"'").replaceAll('&quot;','"')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const index = read('assets/catalog.js');
new Script(index);
new Script(read('assets/install.js'));
const parse = require('../assets/catalog.js');
const md = read('README.md');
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

const sections = parse(md, {includeAll:true});
const rows = sections.flatMap(section => section.rows);

// A selected entry in a mixed menu can be an alternate, even when Standard is imported.
const importsSample = `<!-- catalog:start -->
<!-- show imported highlighters: no -->
### Highlights
- [Original](Bookmarklets/original.html) — Original
- [+ Extra](Bookmarklets/extra.html) — Added <!-- imported -->
### Palettes
- [Mixed](Bookmarklets/mixed.html) — Mixed · Versions: Standard / First / Extra / Second <!-- originals: 2,4 -->
### Elsewhere
- [Other](Bookmarklets/other.html) — Other
<!-- catalog:end -->`;
const stars = new Set(['Bookmarklets/extra.html','Bookmarklets/mixed.html']);
const visible = (show, view='all', query='') => {
  const source = show ? importsSample.replace('highlighters: no','highlighters: yes') : importsSample;
  return parse.visibleGroups(parse(source),view,query,stars).flatMap(g=>g.rows);
};
assert.deepEqual(parse(importsSample.replace('<!-- show imported highlighters: no -->','')),parse(importsSample));
assert.deepEqual(visible().map(r=>r.title), ['Original','Mixed','Other']);
assert.deepEqual(visible(false,'mine').map(r=>r.title), ['Mixed']);
assert.deepEqual(visible(false,'recommended'), []);
assert.deepEqual(visible(false,'all','extra'), []);
assert.deepEqual(visible()[1].labels, ['First','Second']);
assert.equal(visible()[1].href, 'Bookmarklets/mixed.html?originals=2,4');
assert.equal(visible(true,'mine').length, 2);
assert.equal(visible(true,'recommended')[0].title, 'Extra');
assert.equal(visible(true,'all','extra').length, 2);
assert.equal(visible(true)[2].labels.length, 4);
assert.equal(visible(true)[2].href, undefined);
assert.equal(visible()[1].labels.length, 2);
assert.equal(stars.size,2);
const picker = read('assets/originals.js').trimEnd();
new Script(picker);

const bounds = md.split('<!-- catalog:start -->')[1].split('<!-- catalog:end -->')[0];
assert.equal(bounds.match(/^- /gm).length, rows.length, 'A README entry could not be parsed');
assert.equal(new Set(rows.map(item=>item.path)).size, rows.length);
assert.deepEqual(rows.map(item=>item.path).sort().join('\n'),readdirSync('Bookmarklets').filter(f=>f.endsWith('.html')).map(f=>'Bookmarklets/'+f).sort().join('\n'));
// A version menu intentionally mirrors the primary link. Compare only the
// installable choices, not the generated copies in Versions/.
const unique = new Map();
let count = 0;
for (const item of rows) {
  const html = read(item.path);
  assert(html.includes('<title>'),item.path);
  if (item.originals) {
    assert(html.includes('<script data-originals>\n'+picker+'\n</script>'), item.path);
    assert(html.includes('<ul data-versions>'),item.path);
    const nodes = () => item.labels.map(label=>({label,remove(){this.removed=true}}));
    const options = nodes(), children = nodes(), style = {}, section = {};
    const select = {options, get length(){return options.filter(o=>!o.removed).length},closest(){return {style}}};
    const list = {children,closest(){return section}};
    const document = {querySelector:key=>key==='#version'?select:list};
    const location = new URL(item.path+'?originals='+item.originals.join(','),'https://example.org/');
    new Script(picker).runInNewContext({document, location, URLSearchParams});
    for (const nodes of [options,children]) {
      assert.deepEqual(nodes.filter(o=>!o.removed).map(o=>o.label),item.originals.map(n=>item.labels[n-1]));
    }
    assert.equal(style.display === 'none',item.originals.length === 1);
    assert.equal(Boolean(section.hidden),item.originals.length === 1);
  }
  const options = [...html.matchAll(/<option value="(javascript:[^"]+)">/g)].map(m => m[1]);
  const href = html.match(/(?:href|data-template)="(javascript:[^"]+)"/)?.[1];
  assert(href, item.path);
  if (html.includes('<style data-installer>')) {
    assert(!/<(?:link|script) [^>]*(?:src|href)=/i.test(html),item.path);
    assert(html.includes('<style data-installer>\n'+read('assets/install.css').trimEnd()+'\n</style>'),item.path);
    assert(html.includes('<script data-installer>\n'+read('assets/install.js').trimEnd()+'\n</script>'),item.path);
    const raw = html.match(/<pre id="raw-code">(.*?)<\/pre>/)[1];
    assert.equal(raw, html.includes('data-template=') ? '' : href, item.path);
    assert.deepEqual([...html.matchAll(/<option value="[^"]+">([^<]+)<\/option>/g)].map(m=>unescape(m[1])),item.labels,item.path);
  }
  if(options.length) assert.equal(options[0],href);
  assert.equal(item.labels.length,options.length,item.path);
  for (const attr of options.length ? options : [href]) {
    const js = decodeURIComponent(unescape(attr).slice(11));
    assert(js.trim().length > 10);
    const key = js.trim().replace(/;+$/, '');
    assert(!unique.has(key), 'Duplicate script in '+item.path+' and '+unique.get(key));
    unique.set(key,item.path);
    new Script(js,{filename:item.path});
    count++;
  }
}
console.log(sections.length+' categories, '+rows.length+' pages, '+count+' bookmark URLs and '+rows.filter(r=>r.mark).length+' recommendations verified.');

const {runInNewContext} = require('node:vm');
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
    version.length = urls.length;
    version.selectedIndex = 0;
    version.value = urls[0];
    version.selectedOptions = [{textContent:'Standard'}];
  }
  let copied;
  const navigator = {clipboard:{writeText(text){copied=text}}};
  const document = {querySelector:key=>nodes[key],execCommand:()=>false};
  const inline = html.match(/<script data-installer>([^]*?)<\/script>/)[1];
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
  for (const {path} of rows) {
    const html=read(path);
    if (!html.includes('<style data-installer>')) continue;
    const options=[...html.matchAll(/<option value="(javascript:[^"]+)">/g)].map(m=>m[1]);
    const primary=html.match(/(?:href|data-template)="(javascript:[^"]+)"/)[1];
    await checkInstaller(path,html,options.length?options:[primary]);
    for (let i=1;i<options.length;i++) {
      const file=path.replace('Bookmarklets/','Versions/').replace('.html','-v'+(i+1)+'.html');
      assert(html.includes('href="../'+file+'"'),file);
      const page=read(file);
      assert(!page.includes('<select') && page.includes('href="../'+path+'"'),file);
      assert.equal(page.match(/(?:href|data-template)="(javascript:[^"]+)"/)[1],options[i],file);
      await checkInstaller(file,page,[options[i]]);
      files.add(file);
    }
  }
  assert.equal(files.size,readdirSync('Versions').filter(f=>f.endsWith('.html')).length);
  console.log(files.size+' separate versions match their menus. Copy and manual fallback checks passed.');
}
checkPages().catch(error=>{ console.error(error); process.exitCode=1; });
