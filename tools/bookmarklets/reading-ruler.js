const ui=panel('reading-ruler','Reading Ruler');
ui.box.style.width='min(240px,100vw - 24px)';
const strip=node(ui.root,'div');
strip.style.cssText='position:fixed;left:0;right:0;pointer-events:none;box-shadow:0 0 0 100vmax #02061788;border-block:2px solid #60a5fa;z-index:-1';
const grip=node(strip,'button','↕');
grip.setAttribute('aria-label','Move ruler');
grip.style.cssText='position:absolute;right:4px;top:50%;transform:translateY(-50%);touch-action:none;pointer-events:auto;cursor:ns-resize';
const height=node(node(ui.body,'label','Strip height '),'input');
height.type='range';height.min=24;height.max=200;height.value=52;
let y=innerHeight/2;
function move(to){
  const h=Math.min(innerHeight,+height.value);
  y=Math.max(h/2,Math.min(innerHeight-h/2,to));
  strip.style.top=y-h/2+'px';strip.style.height=h+'px';
}
grip.onpointerdown=e=>grip.setPointerCapture(e.pointerId);
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId))move(e.clientY)};
grip.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(y+(e.key==='ArrowUp'?-12:12))}
};
height.oninput=()=>move(y);
window.addEventListener('resize',()=>move(y),{signal:ui.signal});
button(ui.actions,'Center',()=>move(innerHeight/2));
move(y);
