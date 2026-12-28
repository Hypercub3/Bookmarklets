const ui=panel('highlight-external-links','Highlight External Links');
const kinds={External:'#ffd2a5',Internal:'#c6e5ff',Email:'#eccaff',Download:'#a9f1ce'};
const counts={},undo=[];
for(const a of document.querySelectorAll('a[href]')){
  const kind=a.protocol==='mailto:'?'Email':!/^https?:$/.test(a.protocol)?null:
    a.hasAttribute('download')||/\.(pdf|zip|gz|docx?|xlsx?|pptx?|csv|epub|7z)$/i.test(a.pathname)?'Download':
    a.hostname===location.hostname?'Internal':'External';
  if(!kind) continue;
  counts[kind]=(counts[kind]||0)+1;
  for(const [key,value] of [['background-color',kinds[kind]],['color','#172033']]){
    const old=a.style.getPropertyValue(key), priority=a.style.getPropertyPriority(key);
    a.style.setProperty(key,value,'important');
    undo.push(()=>a.style.setProperty(key,old,priority));
  }
}
for(const [kind,color] of Object.entries(kinds)){
  node(ui.body,'p',kind+' · '+(counts[kind]||0)).style.cssText='padding:7px;border-radius:6px;background:'+color;
}
ui.status.textContent='Close to remove highlighting.';
ui.signal.onabort=()=>undo.forEach(fn=>fn());
