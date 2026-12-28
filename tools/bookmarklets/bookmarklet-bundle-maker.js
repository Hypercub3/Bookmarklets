const ui=workbench('bookmarklet-bundle-maker','Bookmarklet Bundle Maker');
const title=ui.field('Tool name','',1),code=ui.field('Bookmarklet URL',ui.selection);
const list=node(ui.body,'div'),entries=[];
function add(name,url,selected){
  if(!name.trim()||!/^javascript:.+/is.test(url.trim()))throw Error('Supply a name and a javascript: URL.');
  const decoded=decode(url);
  const label=node(list,'label'),check=node(label,'input');
  check.type='checkbox';check.checked=selected;
  label.append(name);
  const details=node(list,'details');
  node(details,'summary','Review source');
  node(details,'pre',decoded);
  entries.push({name,url:url.trim(),check});
  check.onchange=()=>out.value='';
}
button(ui.body,'Add tool',()=>{
  try{add(title.value,code.value,true);title.value=code.value=out.value='';ui.status.textContent='Added.'}
  catch(e){ui.status.textContent=e.message}
});
for(const [name,url] of linksOnPage())try{add(name,url,false)}catch{ui.status.textContent='Skipped a malformed link.'}
if(location.origin==='https://hypercub3.github.io'&&location.pathname.startsWith('/Bookmarklets/')){
  const favorites=[...document.querySelectorAll('button[data-path][aria-pressed="true"]')].map(el=>el.dataset.path).filter(path=>/^Bookmarklets\/[\w-]+\.html$/.test(path));
  if(favorites.length)button(ui.body,'Import visible favorites',async e=>{
    e.currentTarget.disabled=true;
    let count=0;
    for(const path of favorites){
      try{
        const r=await fetch('/Bookmarklets/'+path,{redirect:'error'});
        if(!r.ok)continue;
        const template=document.createElement('template');
        template.innerHTML=await r.text();
        const a=template.content.querySelector('#bm-link');
        add(a.textContent,a.getAttribute('href'),true);count++;
      }catch{}
    }
    out.value='';
    ui.status.textContent=count+' of '+favorites.length+' imported. Review before building.';
  });
}
ui.action('Build bundle',()=>{
  out.value='';
  const chosen=entries.filter(e=>e.check.checked).map(e=>[e.name,e.url]);
  if(!chosen.length)throw Error('Select at least one trusted tool.');
  const helpers=[node,button,panel,launch].map(f=>f.toString()).join('\n');
  out.value=encode('(()=>{\n'+helpers+'\nlaunch('+JSON.stringify(chosen)+');})()');
  ui.status.textContent=chosen.length+' tools · '+out.value.length+' characters. Check browser bookmark size limits.';
});
const out=result(ui,'Launcher URL');
