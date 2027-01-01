const ui=study('definition-finder','Definition Finder');
const root=ui.rootElement;
const entries=new Map();
const clean=s=>s?.trim().replace(/\s+/g,' ') || '';
function add(name,meaning,source,el) {
  name=clean(name);meaning=clean(meaning);
  if (!name || !meaning || name===meaning || !visible(el)) return;
  const key=(name+'\n'+meaning).toLowerCase();
  if (!entries.has(key)) entries.set(key,{name,meaning,source,el});
}
for (const dt of root.querySelectorAll('dt')) {
  let dd=dt.nextElementSibling;
  while (dd?.matches('dt')) dd=dd.nextElementSibling;
  while (dd?.matches('dd')) {
    if (visible(dd)) add(dt.innerText,dd.innerText,'Glossary',dt);
    dd=dd.nextElementSibling;
  }
}
for (const el of root.querySelectorAll('abbr[title],dfn,[itemprop=definedTerm]')) {
  const context=el.closest('p,li,dd');
  if (!el.closest('dt')) add(el.innerText,el.title || context?.innerText,'Marked term',el);
}
for (const block of readBlocks(root)) {
  if (block.el.closest('dl')) continue;
  for (const {text} of sentences(block)) {
    const match=clean(text).match(/^[“"‘']?(.{1,80}?)["”’']?\s+(?:is defined as|are defined as|refers to|means|stands for|denotes)\s+(.+)$/i);
    if (match && words(match[1]).length<=8) add(match[1],match[2],'Possible definition',block.el);
  }
}
const sorted=[...entries.values()].sort((a,b)=>a.name.localeCompare(b.name));
ui.filtered(sorted,(list,item)=>{
  const row=button(list,'',()=>ui.locate(item.el));
  node(row,'b',item.name);
  row.append(item.meaning);
  node(row,'small',item.source);
},item=>item.name+' — '+item.meaning,'No glossary entries or explicit definitions found.');
