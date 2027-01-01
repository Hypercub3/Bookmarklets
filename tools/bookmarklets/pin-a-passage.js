const ui=panel('pin-a-passage','Pin a Passage');
browse(ui,390);
const quote=node(ui.body,'blockquote');
quote.style.cssText='margin:12px 0 0;border-left:3px solid #4275c0;background:#f2f6fc;padding:10px 12px;font:17px/1.55 Georgia,serif;white-space:pre-wrap;max-height:42dvh;overflow:auto;overscroll-behavior:contain';
let source;
function pin() {
  const sel=getSelection();
  const text=sel?.toString().trim();
  if (!text || !sel.rangeCount || !document.body.contains(sel.anchorNode)) {
    ui.status.textContent='Select text on the page, then choose Pin selection.';return;
  }
  source=sel.getRangeAt(0).cloneRange();
  quote.hidden=false;
  quote.textContent=text;
  quote.scrollTop=0;
  jump.disabled=false;
  ui.status.textContent='Drag the title to move the passage.';
}
quote.hidden=true;
const update=button(ui.actions,'Pin selection',pin);
update.onmousedown=e=>e.preventDefault();
const jump=button(ui.actions,'Go to source',()=>{
  if (!source?.startContainer.isConnected || source.toString().trim()!==quote.textContent) {
    ui.status.textContent='The original passage has changed or moved.';return;
  }
  const el=source.startContainer;
  (el.nodeType===1?el:el.parentElement).scrollIntoView({block:'center'});
  const sel=getSelection();
  sel.removeAllRanges();
  sel.addRange(source);
  const rect=ui.host.getBoundingClientRect();
  const target=rect.top<innerHeight/2 ? Math.min(innerHeight-40,rect.bottom+35) : Math.max(20,rect.top-70);
  window.scrollBy(0,source.getBoundingClientRect().top-target);
});
jump.disabled=true;
const handle=ui.box.querySelector('strong');
handle.style.cssText='cursor:move;touch-action:none;user-select:none';
function move(x,y) {
  const r=ui.host.getBoundingClientRect();
  const place=(key,val)=>ui.host.style.setProperty(key,Math.max(4,val)+'px','important');
  place('right',Math.min(innerWidth-r.width-4,innerWidth-r.width-x));
  place('top',Math.min(innerHeight-r.height-4,y));
}
let dx,dy;
handle.onpointerdown=e=>{
  const r=ui.host.getBoundingClientRect();
  dx=e.clientX-r.left;dy=e.clientY-r.top;
  handle.setPointerCapture(e.pointerId);
};
handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)) move(e.clientX-dx,e.clientY-dy);};
button(ui.actions,'Move',()=>{
  const r=ui.host.getBoundingClientRect();
  move(r.left,r.top<innerHeight/2?innerHeight-r.height-12:12);
});
const observer=new ResizeObserver(()=>{
  const r=ui.host.getBoundingClientRect();move(r.left,r.top);
});
observer.observe(ui.box);
window.addEventListener('resize',()=>move(innerWidth-ui.host.offsetWidth-12,12),{signal:ui.signal});
ui.signal.onabort=()=>observer.disconnect();
pin();
