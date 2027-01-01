const ui=panel('hide-repeated-elements','Hide Repeated Elements');
const {field}=browse(ui,460);
const {temporary}=studio(ui);
const chosen=node(ui.body,'p');
const scope=field('Match','select');
const stage=node(ui.root,'div');
ui.root.prepend(stage);
stage.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden';
node(ui.root,'style','section{position:relative}label[hidden]{display:none!important}.marker{position:absolute;outline:2px solid #d52f50;background:#dc26541a}');
const history=[];
let current,options=[],matches=[],frame=0;
function visible(el){
  return el.getClientRects().length&&getComputedStyle(el).visibility==='visible';
}
function select(el){
  current=el;
  chosen.textContent='Selected '+el.localName+[...el.classList].map(c=>'.'+c).join('');
  scope.replaceChildren();options=[];
  function offer(label,items){
    const candidates=items.filter(e=>visible(e)&&!e.contains(el.parentElement)&&!el.contains(e.parentElement));
    if(candidates.length<2||!candidates.includes(el))return;
    node(scope,'option',label+' · '+candidates.length);
    options.push(candidates);
  }
  const same=[...document.body.getElementsByTagName(el.localName)];
  const classes=[...el.classList];
  if(classes.length){
    offer('All selected classes',same.filter(e=>classes.every(c=>e.classList.contains(c))));
    if(classes.length>1)for(const c of classes)offer('Class .'+c,same.filter(e=>e.classList.contains(c)));
  }
  offer('Same tag under this parent',same.filter(e=>e.parentElement===el.parentElement));
  const parent=el.parentElement;
  if(parent?.parentElement&&parent!==document.body){
    const peers=[...parent.parentElement.children].filter(e=>e.localName===parent.localName&&[...parent.classList].every(c=>e.classList.contains(c)));
    const slot=[...parent.children].indexOf(el);
    offer('Same position in similar groups',peers.map(e=>e.children[slot]).filter(e=>e?.localName===el.localName));
  }
  scope.parentElement.hidden=!options.length;
  preview();
}
function paint(){
  frame=0;
  const fragment=document.createDocumentFragment();
  for(const el of matches){
    const r=el.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const mark=node(fragment,'div');mark.className='marker';
    Object.assign(mark.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  }
  stage.replaceChildren(fragment);
}
function preview(){
  matches=options[scope.selectedIndex]||[];
  hide.disabled=!matches.length;
  parent.disabled=!current||current.parentElement===document.body;
  undo.disabled=!history.length;
  ui.status.textContent=matches.length?matches.length+' matches outlined. Review before hiding.':current?'No similar elements. Try the parent or pick another element.':'Pick a repeated page element.';
  paint();
}
scope.onchange=preview;
const pick=elementPicker(ui,select);
const parent=button(ui.actions,'Select parent',()=>select(current.parentElement));
const hide=button(ui.actions,'Hide matches',()=>{
  pick(false);
  const restorers=matches.map(el=>{
    const apply=temporary(el);apply({display:'none'});return apply;
  });
  history.push(restorers);
  current=null;options=[];chosen.textContent='';scope.parentElement.hidden=true;
  preview();ui.status.textContent=restorers.length+' elements hidden. Close to restore all groups.';
});
const undo=button(ui.actions,'Undo',()=>{
  history.pop().forEach(restore=>restore());
  preview();ui.status.textContent='Last group restored.';
});
for(const type of ['scroll','resize'])window.addEventListener(type,()=>{
  if(matches.length&&!frame)frame=requestAnimationFrame(paint);
},{passive:true,capture:true,signal:ui.signal});
ui.signal.addEventListener('abort',()=>cancelAnimationFrame(frame));
scope.parentElement.hidden=true;preview();pick(true);
