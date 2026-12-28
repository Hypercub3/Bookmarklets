const ui=panel('archive-comparison','Archive Comparison');
const date=node(node(ui.body,'label','Snapshot near '),'input');
date.type='date';
date.value=new Date(Date.now()-365*86400000).toISOString().slice(0,10);
node(ui.body,'p',location.href);
ui.status.textContent='Keep this tab open. Wayback will look for a snapshot near your date.';
button(ui.actions,'Open Wayback snapshot',()=>{
  if(!date.value){ui.status.textContent='Choose a date first.';return}
  window.open('https://web.archive.org/web/'+date.value.replaceAll('-','')+'/'+location.href,'_blank','noopener,noreferrer');
});
