const ui=panel('keyboard-navigation','Keyboard Navigation');
browse(ui,365);
const kinds={
  p:['Paragraph','p'],
  h:['Heading',headingSelector],
  i:['Image','img'],
  t:['Table','table']
};
node(ui.body,'p','Press a letter to go forward. Hold Shift to go back. Escape closes the controls.');
const grid=node(ui.body,'div');
grid.style.cssText='display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:6px';
const outline=node(ui.root,'div');
outline.style.cssText='pointer-events:none;position:fixed;outline:3px solid #2166df;box-shadow:0 0 0 5px #fff;border-radius:3px;z-index:-1';
outline.hidden=true;
let current;
function draw() {
  if (!current?.isConnected) { outline.hidden=true;return; }
  const r=current.getBoundingClientRect();
  outline.hidden=false;
  Object.assign(outline.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
}
function navigate(key,step) {
  const [name,selector]=kinds[key];
  const items=[...document.querySelectorAll(selector)].filter(el=>
    readable(el) && (key==='i' || key==='t' || el.innerText.trim()));
  if (!items.length) {ui.status.textContent='No visible '+name.toLowerCase()+'s found.';return;}
  const visible=current?.isConnected && current.getBoundingClientRect().bottom>0 && current.getBoundingClientRect().top<innerHeight;
  let index;
  if (visible) {
    const flag=step>0 ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING;
    const matches=el=>!!(current.compareDocumentPosition(el)&flag);
    index=step>0?items.findIndex(matches):items.findLastIndex(matches);
  } else {
    index=step>0?items.findIndex(el=>el.getBoundingClientRect().bottom>0):
      items.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight);
  }
  const wrapped=index<0;
  if (wrapped) index=step>0?0:items.length-1;
  current=items[index];
  current.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  draw();
  ui.status.textContent=name+' '+(index+1)+' of '+items.length+(wrapped?' · Wrapped':'');
}
for (const [key,[name]] of Object.entries(kinds)) {
  node(grid,'strong',key.toUpperCase()+' · '+name);
  for (const step of [-1,1]) {
    const action=step<0?'Previous':'Next';
    const b=button(grid,action,()=>navigate(key,step));
    b.setAttribute('aria-label',action+' '+name.toLowerCase());
    b.setAttribute('aria-keyshortcuts',(step<0?'Shift+':'')+key.toUpperCase());
  }
}
const {signal}=ui;
window.addEventListener('keydown',e=>{
  if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  const target=e.composedPath()[0];
  if (target.isContentEditable || target.closest?.('input,textarea,select,[role=textbox],[role=combobox],[role=searchbox]')) return;
  const key=e.key.toLowerCase();
  if (key!=='escape' && !Object.hasOwn(kinds,key)) return;
  e.preventDefault();e.stopPropagation();
  if (key==='escape') ui.close();
  else navigate(key,e.shiftKey?-1:1);
},{capture:true,signal});
document.addEventListener('scroll',draw,{capture:true,passive:true,signal});
window.addEventListener('resize',draw,{signal});
