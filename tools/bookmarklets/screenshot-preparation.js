const old=document.getElementById('hc-screenshot-preparation');
if(old?.shadowRoot?.querySelector('.close')){old.shadowRoot.querySelector('.close').click();return}
const ui=panel('screenshot-preparation','Screenshot Preparation');
const {field}=browse(ui,430);
const rules=node(document.head,'style');
const floating=field('Hide floating and sticky controls','checkbox');
const scrollbars=field('Hide scrollbars','checkbox');
const motion=field('Pause CSS animations and transitions','checkbox');
const elements=new Map(),masks=[];
const layer=node(ui.root,'div');
ui.root.prepend(layer);
node(ui.root,'style','section{position:relative}section[hidden]{display:none!important}.cover{background:#000;position:fixed;pointer-events:none}');
node(ui.body,'p','Masks are visual only. Check the image before sharing. Press Escape or run again to restore the page.');
function apply(){
  rules.textContent=(scrollbars.checked?'html,body,body *{scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}':'')+
    (motion.checked?'html,body,body *,body *::before,body *::after{animation-play-state:paused!important;transition:none!important}':'');
  if(floating.checked){
    for(const el of document.body.querySelectorAll('*')){
      if(elements.has(el)||!el.getClientRects().length||el.closest('dialog[open],[role=dialog],[aria-modal=true]'))continue;
      if(!['fixed','sticky','-webkit-sticky'].includes(getComputedStyle(el).position))continue;
      elements.set(el,[el.style.display,el.style.getPropertyPriority('display')]);
      el.style.setProperty('display','none','important');
    }
  }else restore();
  paint();
}
function restore(){
  for(const [el,[value,priority]] of elements)el.style.setProperty('display',value,priority);
  elements.clear();
}
function paint(){
  const fragment=document.createDocumentFragment();
  for(const target of masks){
    for(const r of target.getClientRects()){
      if(!r.width||!r.height)continue;
      const mask=node(fragment,'div');mask.className='cover';
      Object.assign(mask.style,{left:(r.left-2)+'px',top:(r.top-2)+'px',width:(r.width+4)+'px',height:(r.height+4)+'px'});
    }
  }
  layer.replaceChildren(fragment);
  undo.disabled=!masks.length;
  ui.status.textContent=elements.size+' floating '+(elements.size===1?'item':'items')+' hidden · '+masks.length+(masks.length===1?' mask':' masks');
}
function maskSelection(){
  const selection=getSelection();
  if(!selection?.rangeCount||selection.isCollapsed||!document.body.contains(selection.anchorNode)){
    ui.status.textContent='Select text on the page first.';return;
  }
  masks.push(selection.getRangeAt(0).cloneRange());
  selection.removeAllRanges();paint();
}
button(ui.actions,'Mask selection',maskSelection).onmousedown=e=>e.preventDefault();
const undo=button(ui.actions,'Undo mask',()=>{masks.pop();paint()});
const pick=elementPicker(ui,el=>{masks.push(el);paint()});
button(ui.actions,'Hide panel',()=>{pick(false);ui.box.hidden=true;paint()});
for(const option of [floating,scrollbars,motion]){option.checked=true;option.onchange=apply}
for(const event of ['scroll','resize'])window.addEventListener(event,paint,{signal:ui.signal,passive:true,capture:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape')ui.close()},{capture:true,signal:ui.signal});
ui.signal.addEventListener('abort',()=>{rules.remove();restore()});
apply();
if(getSelection()?.toString().trim())maskSelection();
