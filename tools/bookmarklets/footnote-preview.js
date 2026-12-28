const ui=panel('footnote-preview','Footnote Preview');
const notes=new Map();
for(const a of document.querySelectorAll('a[href*="#"]')){
  if(!a.hash||a.href.split('#')[0]!==location.href.split('#')[0])continue;
  let target;
  try{target=document.getElementById(decodeURIComponent(a.hash.slice(1)))}catch{}
  if(!target||target===a||a.closest('[role=doc-backlink],.footnote-backref,.mw-cite-backlink'))continue;
  if(!a.closest('sup,[role=doc-noteref],.footnote-ref,.reference')&&!target.closest('[role=doc-footnote],[role=doc-endnote],.footnotes,.references')&&!/^(fn(?!ref)|footnote(?!ref)|cite_note|note)[-_:]?\d*/i.test(target.id))continue;
  notes.set(a,target);
}
if(!notes.size){ui.status.textContent='No linked footnotes found in this document.';return}
const text=node(ui.body,'p');
text.style.cssText='max-height:35dvh;overflow:auto;white-space:pre-wrap';
let current;
function show(link){
  if(!notes.has(link))return;
  current=link;
  const target=notes.get(link);
  const body=target.closest('li,[role=doc-endnote]')||target;
  text.textContent=body.innerText?.trim()||body.textContent.trim()||'Empty footnote';
  text.scrollTop=0;
  ui.status.textContent='Note '+(link.textContent.trim()||target.id)+' · '+notes.size+' links';
}
function preview(e){
  const a=e.target.closest?.('a');
  if(!notes.has(a))return;
  if(e.type==='click'){
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();
  }
  show(a);
}
for(const type of ['pointerover','focusin','click'])document.addEventListener(type,preview,{signal:ui.signal,capture:true});
button(ui.actions,'Go to note',()=>notes.get(current).scrollIntoView({block:'center'}));
button(ui.actions,'Return to text',()=>current.scrollIntoView({block:'center'}));
show(notes.keys().next().value);
