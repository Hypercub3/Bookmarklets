function elementPicker(ui,onPick){
  let active=false;
  const overlay=node(ui.root,'div');
  overlay.style.cssText='position:fixed;pointer-events:none;outline:3px solid #236dff;background:#236dff18;display:none';
  function target(e){
    if(!active||e.composedPath().includes(ui.host))return;
    const el=e.target;
    if(el?.style&&document.body.contains(el)&&el!==document.body)return el;
  }
  function set(on){
    active=on;
    overlay.style.display='none';
    toggle.textContent=on?'Cancel picking':'Pick element';
    if(on)ui.status.textContent='Click a page element. Minimize the panel to reach content behind it.';
    else ui.status.textContent='';
  }
  const toggle=button(ui.actions,'Pick element',()=>set(!active));
  const opts={signal:ui.signal,capture:true};
  window.addEventListener('pointermove',e=>{
    const el=target(e);
    if(!el){overlay.style.display='none';return}
    const r=el.getBoundingClientRect();
    Object.assign(overlay.style,{display:'block',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  },opts);
  window.addEventListener('click',e=>{
    const el=target(e);
    if(!el)return;
    e.preventDefault();e.stopImmediatePropagation();
    set(false);
    if(ui.box.classList.contains('folded'))ui.root.querySelector('.fold').click();
    onPick(el);
  },opts);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&active){e.stopPropagation();set(false)}
  },opts);
  return set;
}
