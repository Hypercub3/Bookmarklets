const {fields,show}=addressPanel('url-editor','URL Editor');
const u=new URL(location.href);
function input(parent,title,value){
  const el=node(node(parent,'label',title),'input');
  el.value=value;
  el.oninput=refresh;
  return el;
}
const protocol=node(node(fields,'label','Protocol'),'select');
for(const p of ['https:','http:']) node(protocol,'option',p);
protocol.value=u.protocol;
protocol.onchange=refresh;
const host=input(fields,'Host and port',u.host),path=input(fields,'Path',u.pathname),hash=input(fields,'Fragment',u.hash.slice(1));
const params=node(fields,'div');
function add(k,v){
  const row=node(params,'div');
  row.style.cssText='display:grid;grid-template-columns:1fr 1fr auto;gap:6px;align-items:center';
  const key=input(row,'Name',k),value=input(row,'Value',v);
  row.pair=[key,value];
  button(row,'Remove',()=>{row.remove();refresh()});
}
u.searchParams.forEach((v,k)=>add(k,v));
button(fields,'Add parameter',()=>{add('','');refresh();params.lastChild.pair[0].focus()});
function refresh(){
  try{
    if(!host.value||/[\s\\/?#@]/.test(host.value)||!protocol.value) throw Error();
    const url=new URL(protocol.value+'//'+host.value);
    url.pathname=path.value;
    for(const row of params.children) url.searchParams.append(...row.pair.map(el=>el.value));
    url.hash=hash.value;
    show(url.href);
  }catch{show('')}
}
refresh();
