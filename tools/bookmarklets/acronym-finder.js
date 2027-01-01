const ui = panel('acronym-finder','Acronym Finder');
const {field,results} = browse(ui);
const {text,root,jump} = articleText();
const entries = new Map();
const pattern = /(?<![\p{L}\p{N}])[\p{Lu}][\p{Lu}\d]{1,11}(?![\p{L}\p{N}])/gu;
for (const m of text.matchAll(pattern)) {
  const key=m[0];
  if (!entries.has(key)) entries.set(key,{at:m.index,count:0,defs:new Set()});
  const item=entries.get(key);
  item.count++;
  const before=text.slice(Math.max(0,m.index-220),m.index);
  const after=text.slice(m.index+key.length,m.index+key.length+220);
  const initials = words => words.map(w => w[0]).join('').toUpperCase();
  const matches = words => initials(words)===key || initials(words.filter(w => !/^(of|and|the|for|in|to|on|a|an)$/i.test(w)))===key;
  const explicit = after.match(/^\s*\(([^()\n]{3,180})\)/);
  if (explicit && matches(explicit[1].trim().split(/[\s-]+/))) item.defs.add(explicit[1].trim());
  if (/\(\s*$/.test(before) && /^\s*\)/.test(after)) {
    const words = before.replace(/\(\s*$/,'').trim().split(/[.!?;:\n]/).pop().trim().split(/\s+/);
    for (let n=key.length; n<=Math.min(words.length,key.length*2); n++) {
      const part=words.slice(-n);
      if (matches(part)) { item.defs.add(part.join(' ')); break; }
    }
  }
}
for (const el of root.querySelectorAll('abbr[title]')) {
  const key=el.textContent.trim();
  if (!key || !el.title.trim() || !el.getClientRects().length) continue;
  if (!entries.has(key)) entries.set(key,{at:text.indexOf(key),count:1,defs:new Set()});
  entries.get(key).defs.add(el.title.trim());
}
const search=field('Filter abbreviations or definitions');
const list=results();
function render() {
  list.replaceChildren();
  for (const [name,item] of [...entries].sort(([a],[b]) => a.localeCompare(b))) {
    const desc=[...item.defs].join(' / ');
    if (!(name+' '+desc).toLowerCase().includes(search.value.toLowerCase())) continue;
    const row=button(list,'',() => {if(item.at>=0) jump(item.at,name.length);});
    node(row,'b',name+' · '+item.count);
    row.append(desc || 'No definition found');
  }
  ui.status.textContent=list.childElementCount+' possible abbreviations · Check inferred definitions in context.';
}
search.oninput=render;
render();
