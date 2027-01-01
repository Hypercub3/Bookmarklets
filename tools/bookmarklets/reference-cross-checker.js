const ui=study('reference-cross-checker','Reference Cross-Checker');
const entries=new Map(), citations=new Map();
const areas=new Set(document.querySelectorAll('#references,.references,#bibliography,.bibliography,.footnotes,#footnotes,.endnotes,#endnotes,[role=doc-bibliography],[role=doc-endnotes]'));
for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
  if (/^(references|bibliography|endnotes|footnotes|works cited)\s*:?$/i.test(h.innerText?.trim())) {
    const next=h.nextElementSibling;
    if (next?.matches('ol,ul,dl')) areas.add(next);
  }
}
const refs=new Set(document.querySelectorAll('[role=doc-biblioentry],[role=doc-endnote],li[id^=cite_note],li[id^=fn],li[id^=ref]'));
for (const area of areas) {
  for (const el of area.querySelectorAll('li,dt,p[id],.csl-entry')) {
    if (!el.parentElement.closest('li')) refs.add(el);
  }
}
const targets=new Map();
const sequence=new Map();
function push(map,n,el) {
  if (!map.has(n)) map.set(n,new Set());
  map.get(n).add(el);
}
for (const el of [...refs].sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)) {
  if (!visible(el)) continue;
  const list=el.parentElement;
  const explicit=el.innerText.trim().match(/^\[?(\d{1,5})(?:\]|\.\s|\)\s)/)?.[1];
  const id=el.id.match(/(\d+)$/)?.[1];
  let order=sequence.get(list) ?? (list.start || 1);
  if (el.hasAttribute('value') && el.tagName==='LI') order=el.value;
  sequence.set(list,order+1);
  const n=Number(explicit || (list.tagName==='OL'?order:id || order));
  push(entries,n,el);
  if (el.id) targets.set(el.id,n);
  for (const child of el.querySelectorAll('[id]')) targets.set(child.id,n);
}
function inReferences(el) {
  for (let p=el;p;p=p.parentElement) if (areas.has(p) || refs.has(p)) return true;
  return false;
}
function numbers(text,el) {
  for (const part of text.split(/[,;]/)) {
    const m=part.trim().match(/^(\d{1,5})(?:\s*[-–]\s*(\d{1,5}))?$/);
    if (!m) continue;
    const from=Number(m[1]),to=Number(m[2] || m[1]);
    if (to-from>200) continue;
    for (let n=from;n<=to;n++) push(citations,n,el);
  }
}
for (const a of document.querySelectorAll('a[href^="#"]')) {
  if (!visible(a) || inReferences(a)) continue;
  let id=a.hash.slice(1);
  try {id=decodeURIComponent(id);} catch {}
  // Prefer a linked note's target over its visible number (e.g. repeated footnotes).
  const target=document.getElementById(id);
  const enclosing=target?.closest('li,dt,[role=doc-endnote],[role=doc-biblioentry]');
  if (targets.has(id)) push(citations,targets.get(id),a);
  else if (enclosing && targets.has(enclosing.id)) push(citations,targets.get(enclosing.id),a);
  else if (a.closest('sup,[role=doc-noteref]') || /^\[\d+\]$/.test(a.innerText.trim()))
    numbers(a.innerText.replace(/[\[\]]/g,''),a);
  else if (/^(?:cite_note|fn|ref|bib)/i.test(id)) {
    const n=id.match(/(\d+)$/)?.[1];
    if (n) push(citations,Number(n),a);
  }
}
for (const sup of document.querySelectorAll('sup,[role=doc-noteref]')) {
  if (!visible(sup) || inReferences(sup) || sup.querySelector('a[href^="#"]')) continue;
  numbers(sup.innerText.replace(/[\[\]]/g,''),sup);
}
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
for (let n;n=walker.nextNode();) {
  if (!n.data.includes('[')) continue;
  const el=n.parentElement;
  if (!visible(el) || inReferences(el) || el.closest('sup,code,pre,a[href^="#"],[role=doc-noteref]')) continue;
  for (const hit of n.data.matchAll(/\[([\d,;–\s-]+)\]/g)) numbers(hit[1],el);
}
const ids=[...new Set([...entries.keys(),...citations.keys()])].sort((a,b)=>a-b);
const rows=ids.map(n=>{
  const cites=[...(citations.get(n)||[])],refs=[...(entries.get(n)||[])];
  const status=!refs.length?'Missing reference':refs.length>1?'Duplicate number':!cites.length?'Possibly unused':'Matched';
  return {n,cites,refs,status};
});
const only=ui.field('Show possible problems only','checkbox');
const list=ui.results();
let shown=[];
function render() {
  list.replaceChildren();
  shown=rows.filter(row=>!only.checked || row.status!=='Matched');
  for (const {n,cites,refs,status} of shown) {
    const row=node(list,'article');
    node(row,'b','['+n+'] '+status);
    if (refs.length) node(row,'p',refs[0].innerText.trim().slice(0,200));
    const links=node(row,'div');links.className='links';
    for (const [name,items] of [['Citation',cites],['Reference',refs]]) {
      let i=0;
      if (items.length) button(links,name+(items.length>1?' × '+items.length:''),()=>ui.locate(items[i++%items.length]));
    }
  }
  ui.status.textContent=ids.length?ids.length+' numbers checked · '+rows.filter(r=>r.status!=='Matched').length+' possible issues. Verify in context.':'No numbered references or citations detected.';
}
only.onchange=render;
ui.copyAction('Copy report',()=>shown.map(r=>'['+r.n+'] '+r.status+' '+(r.refs[0]?.innerText.trim()||'')).join('\n'));
render();
