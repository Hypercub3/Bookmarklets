const ui=workbench('bookmarklet-bundle-maker','Bookmarklet Bundle Maker');
const fallback=document.getElementById('fallback');
fallback.hidden=true;
fallback.before(ui.host);
ui.host.style.cssText='display:block';
ui.box.style.width='100%';
node(ui.root,'style','label{overflow-wrap:anywhere}section{box-shadow:0 4px 20px #0f172a12}');
ui.root.querySelector('.close').addEventListener('click',()=>{
  fallback.hidden=false;
  if(window.opener||history.length===1)window.close();
});
const key=ui.host.id+':v1';
const notice=node(ui.body,'p','Your draft autosaves across websites in this browser.');
notice.setAttribute('role','status');
function report(message){
  if(notice.textContent!==message)notice.textContent=message;
}
const title=ui.field('Tool name','',1),code=ui.field('Bookmarklet URL');
const list=node(ui.body,'div'),entries=[];
let suggestions=[];
function save(){
  // Keep page suggestions out of the draft until the user chooses them.
  const tools=entries.filter(e=>e.keep).map(e=>[e.name,e.url,e.check.checked]);
  try{
    localStorage.setItem(key,JSON.stringify({title:title.value,code:code.value,tools,built:!!out.value}));
    report('Draft saved across websites in this browser.');
  }catch{report('Draft not saved. Site storage is blocked or full.')}
}
title.oninput=code.oninput=save;
function add(name,url,selected,keep=true){
  if(!name.trim()||!/^javascript:.+/is.test(url.trim()))throw Error('Supply a name and a javascript: URL.');
  url=url.trim();
  const existing=entries.find(e=>e.name===name&&e.url===url);
  if(existing){
    if(keep){existing.keep=true;existing.check.checked=selected}
    return;
  }
  const decoded=decode(url);
  const label=node(list,'label'),check=node(label,'input');
  check.type='checkbox';check.checked=selected;
  label.append(name);
  const details=node(list,'details');
  node(details,'summary','Review source');
  node(details,'pre',decoded);
  const entry={name,url,check,keep};
  entries.push(entry);
  check.onchange=()=>{entry.keep=true;out.value=ui.status.textContent='';save()};
}
function suggestLinks(){
  for(const pair of suggestions){
    try{
      const [name,url]=pair;
      add(name,url,false,false);
    }catch{ui.status.textContent='Skipped a malformed link.'}
  }
}
button(ui.body,'Add tool',()=>{
  try{add(title.value,code.value,true);title.value=code.value=out.value='';save();ui.status.textContent='Added.'}
  catch(e){ui.status.textContent=e.message}
});
let importing,importButton;
ui.signal.onabort=()=>importing?.abort();
function offerFavorites(paths){
  const favorites=paths.filter(path=>typeof path==='string'&&/^Bookmarklets\/[\w-]+\.html$/.test(path));
  if(favorites.length)importButton=button(ui.body,'Import visible favorites',async()=>{
    importButton.disabled=true;
    importing=new AbortController();
    const {signal}=importing;
    let count=0;
    for(const path of favorites){
      try{
        const r=await fetch('/Bookmarklets/'+path,{redirect:'error',signal});
        if(!r.ok)continue;
        const template=document.createElement('template');
        template.innerHTML=await r.text();
        if(signal.aborted)return;
        const a=template.content.querySelector('#bm-link');
        add(a.textContent,a.getAttribute('href'),true);count++;
        out.value='';
        save();
      }catch{if(signal.aborted)return}
    }
    ui.status.textContent=count+' of '+favorites.length+' imported. Review before building.';
  });
}
function build(){
  out.value='';
  const chosen=entries.filter(e=>e.check.checked).map(e=>[e.name,e.url]);
  if(!chosen.length)throw Error('Select at least one trusted tool.');
  const helpers=[node,button,panel,launch].map(f=>f.toString()).join('\n');
  out.value=encode('(()=>{\n'+helpers+'\nlaunch('+JSON.stringify(chosen)+');})()');
  ui.status.textContent=chosen.length+' tools · '+out.value.length+' characters. Check browser bookmark size limits.';
}
ui.action('Build bundle',()=>{build();save()});
const out=result(ui,'Launcher URL');
function reset(){
  importing?.abort();
  if(importButton)importButton.disabled=false;
  title.value=code.value=out.value='';
  entries.length=0;
  list.replaceChildren();
  ui.status.textContent='';
}
button(ui.actions,'Clear',()=>{
  reset();
  suggestLinks();
  try{
    localStorage.removeItem(key);
    report('Draft cleared across websites in this browser.');
  }catch{report('Form cleared, but the saved draft could not be deleted.')}
  title.focus();
}).style.marginLeft='auto';

function restore(){
  try{
    const draft=JSON.parse(localStorage.getItem(key));
    if(draft){
      if(typeof draft.title!=='string'||typeof draft.code!=='string'||!Array.isArray(draft.tools))throw Error();
      title.value=draft.title;
      code.value=draft.code;
      for(const [name,url,selected] of draft.tools)add(name,url,selected===true);
      // Rebuild from the entries so the saved draft only needs one copy of each URL.
      if(draft.built===true)build();
      report('Draft restored. Review the source before using these tools.');
    }
  }catch{report('Could not restore the draft. Check site storage or clear the draft.')}
  suggestLinks();
}
restore();
window.addEventListener('storage',event=>{
  if(event.key!==null&&event.key!==key)return;
  reset();
  report('Draft cleared in another window.');
  restore();
},{signal:ui.signal});

// The opener supplies suggestions only. Never send it any part of the draft.
const sourceWindow=window.opener;
if(sourceWindow){
  function receive({source,origin,data}){
    if(source!==sourceWindow||data?.type!=='hc-bundle-suggestions')return;
    window.removeEventListener('message',receive);
    if(Array.isArray(data.links)){
      suggestions=data.links;
      suggestLinks();
    }
    if(!code.value&&typeof data.selection==='string'&&/^javascript:/i.test(data.selection))code.value=data.selection;
    if(origin===location.origin&&Array.isArray(data.favorites))offerFavorites(data.favorites);
  }
  window.addEventListener('message',receive,{signal:ui.signal});
  sourceWindow.postMessage('hc-bundle-ready','*');
  window.opener=null;
}
