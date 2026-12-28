const ui=panel('typography-controls','Typography Controls');
const root=document.querySelector('article')||document.querySelector('main')||document.body;
const cls='hc-type-'+Math.random().toString(36).slice(2);
root.classList.add(cls);
const css=node(document.head,'style');
node(ui.root,'style','label{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0;align-items:center}input,select{width:100%;min-width:0}');
const font=node(node(ui.body,'label','Font'),'select');
for(const name of ['Original','Georgia','Arial','Verdana','system-ui','monospace'])node(font,'option',name);
const ranges=[];
function range(title,min,max,value,step,unit){
  const row=node(ui.body,'label'),name=node(row,'span'),input=node(row,'input');
  Object.assign(input,{type:'range',min,max,value,step});
  input.setAttribute('aria-label',title);
  const update=()=>name.textContent=title+' '+input.value+unit;
  update();ranges.push(()=>{input.value=value;update()});
  input.oninput=()=>{update();apply()};
  return input;
}
const size=range('Size',12,40,20,1,'px'),line=range('Line height',1,2.5,1.6,.1,''),space=range('Paragraph gap',0,3,1,.1,'em'),width=range('Width',30,120,70,1,'ch');
function apply(){
  const scope='.'+cls;
  const family=font.selectedIndex?'font-family:'+font.value+'!important;':'';
  css.textContent=scope+'{max-width:min(100%,'+width.value+'ch)!important;margin-inline:auto!important;box-sizing:border-box!important}'+
    scope+','+scope+' :is(p,li,blockquote,dd,td){'+family+'font-size:'+size.value+'px!important;line-height:'+line.value+'!important}'+
    scope+' p{margin-block:0 '+space.value+'em!important}';
}
font.onchange=apply;
button(ui.actions,'Apply',apply);
button(ui.actions,'Reset',()=>{font.selectedIndex=0;ranges.forEach(fn=>fn());css.textContent=''});
ui.signal.onabort=()=>{css.remove();root.classList.remove(cls)};
apply();
