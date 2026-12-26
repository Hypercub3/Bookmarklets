const fs = require('node:fs');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const groups = new Map(), seen = new Set();
let category;
for (const line of fs.readFileSync('LINKS.md','utf8').split(/\r?\n/)) {
  if (!line.trim() || line === '# Bookmarklet Resources') continue;
  if (line.startsWith('### ')) {
    category = line.slice(4).trim();
    if (!category || groups.has(category)) throw Error('Invalid category: '+category);
    groups.set(category, []);
    continue;
  }
  const match = /^- \[(?:([★+]) )?([^\]]+)\]\((\S+)\) — (.+) · (\d{4}-\d\d-\d\d)$/.exec(line);
  if (!category || !match) throw Error('Invalid resource: '+line);
  const [,pick='',name,url,description,date] = match;
  const u = new URL(url);
  if (!/^https?:\/\//i.test(url) || u.username || u.password || seen.has(u.href) ||
      new Date(date).toISOString().slice(0,10)!==date) throw Error('Duplicate or invalid: '+line);
  seen.add(u.href);
  groups.get(category).push({pick,name,url,description,date});
}
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(Object.fromEntries(groups)));
  process.exit();
}
const output = [];
for (const [label,items] of groups) {
  if (!items.length) continue;
  output.push('<section><h2>'+escape(label)+'</h2><div class="cards">');
  for (const item of items) {
    const {pick,name,url,description,date} = item;
    const host = new URL(url).hostname.replace(/^www\./,'');
    output.push(`<article data-pick="${pick}" data-date="${date}"><button hidden type="button"></button><small>${escape(host)}</small><h3><a target="_blank" rel="noopener noreferrer" href="${escape(url)}"><span>${pick}</span> ${escape(name)} ↗</a></h3><p>${escape(description)}</p></article>`);
  }
  output.push('</div></section>');
}
if (!seen.size) throw Error('Empty resource directory');
const file = 'links.html', page = fs.readFileSync(file,'utf8');
const block = /<!-- resources:start -->[\s\S]*?<!-- resources:end -->/;
if (!block.test(page)) throw Error('Missing resources block');
fs.writeFileSync(file,page.replace(block,()=>['<!-- resources:start -->',...output,'<!-- resources:end -->'].join('\n')));
