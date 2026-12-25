// Run with node tests/catalog.cjs. No bookmarklet code is executed.
const {readFileSync, readdirSync} = require('node:fs');
const {Script, runInNewContext} = require('node:vm');
const assert = require('node:assert/strict');
const read = file => readFileSync(file,'utf8');
const unescape = s => s.replaceAll('&#x27;',"'").replaceAll('&quot;','"')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const index = read('assets/catalog.js');
new Script(index);
new Script(read('assets/install.js'));
const parser = index.slice(index.indexOf('function parse('),index.indexOf('let groups ='));
const parse = runInNewContext('(' + parser.trim() + ')');
const md = read('README.md');
const sections = parse(md);
const rows = sections.flatMap(section => section.rows);
const bounds = md.split('<!-- catalog:start -->')[1].split('<!-- catalog:end -->')[0];
assert.equal(bounds.match(/^- /gm).length, rows.length, 'A README entry could not be parsed');
assert.equal(new Set(rows.map(item=>item.path)).size, rows.length);
assert.deepEqual(rows.map(item=>item.path).sort().join('\n'),readdirSync('Bookmarklets').filter(f=>f.endsWith('.html')).map(f=>'Bookmarklets/'+f).sort().join('\n'));
let count = 0;
for (const item of rows) {
  const html = read(item.path);
  assert(html.includes('<title>'),item.path);
  const options = [...html.matchAll(/<option value="(javascript:[^"]+)">/g)].map(m => m[1]);
  const href = html.match(/(?:href|data-template)="(javascript:[^"]+)"/)?.[1];
  assert(href, item.path);
  if(options.length) assert.equal(options[0],href);
  assert.equal(item.labels.length,options.length,item.path);
  for (const attr of options.length ? options : [href]) {
    const js = decodeURIComponent(unescape(attr).slice(11));
    assert(js.trim().length > 10);
    new Script(js,{filename:item.path});
    count++;
  }
}
console.log(sections.length+' categories, '+rows.length+' pages, '+count+' bookmark URLs and '+rows.filter(r=>r.mark).length+' favorites verified.');
