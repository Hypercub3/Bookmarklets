const ui=panel('broken-anchor-finder','Broken Anchor Finder');
const {results}=browse(ui,460);
const list=results();
function scan(){
  const base=location.href.split('#')[0];
  const names=new Set([...document.querySelectorAll('a[name]')].map(a=>a.name));
  list.replaceChildren();
  let checked=0;
  for(const {a,url,label} of pageLinks(true)){
    if(url.href.split('#')[0]!==base)continue;
    const raw=url.hash.slice(1).split(':~:')[0];
    if(!raw)continue;
    let decoded=raw;
    try{decoded=decodeURIComponent(raw)}catch{}
    checked++;
    if(/^top$/i.test(decoded)||[raw,decoded].some(key=>document.getElementById(key)||names.has(key)))continue;
    const row=button(list,'',()=>showLink(ui,a));
    node(row,'b','#'+decoded);node(row,'span',label);
  }
  const missing=list.childElementCount;
  ui.status.textContent=checked?missing+' possible broken link'+(missing===1?'':'s')+' out of '+checked+' section link'+(checked===1?'':'s')+' checked.':'No same-page section links found.';
}
button(ui.actions,'Scan again',scan);
scan();
