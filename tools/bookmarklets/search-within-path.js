const {ui,run}=queryPanel('search-within-path','Search Within Path');
const path=node(node(ui.body,'label','Site section'),'select');
path.style.maxWidth='100%';
const parts=location.pathname.split('/').filter(Boolean);
let current=location.host+'/';
node(path,'option',current);
for(const part of parts){
  current+=part+'/';
  node(path,'option',current);
}
path.selectedIndex=Math.max(0,parts.length-(location.pathname.endsWith('/')?0:1));
button(ui.actions,'Search Google',()=>run(q=>['https://www.google.com/search?q='+encodeURIComponent('site:'+path.value+' '+q)]));
