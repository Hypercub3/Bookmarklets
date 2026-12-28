const ui=panel('paced-auto-scroll','Paced Auto-Scroll');
ui.box.style.width='min(270px,100vw - 24px)';
const rate=node(ui.body,'input');
rate.type='range';rate.min=5;rate.max=180;rate.step=5;rate.value=30;
rate.style.width='100%';rate.setAttribute('aria-label','Pixels per second');
rate.oninput=()=>ui.status.textContent=rate.value+' pixels per second';
rate.oninput();
let frame=null,last=0,position=0;
function pause(){
  cancelAnimationFrame(frame);frame=null;
  toggle.textContent='Start';
}
function tick(now){
  const max=document.scrollingElement.scrollHeight-innerHeight;
  if(scrollY>=max-0.5){pause();return}
  if(Math.abs(scrollY-position)>2)position=scrollY;
  position+=Math.min(100,now-last)*Number(rate.value)/1000;
  last=now;
  window.scrollTo({top:position,behavior:'instant'});
  frame=requestAnimationFrame(tick);
}
const toggle=button(ui.actions,'Start',()=>{
  if(frame!==null){pause();return}
  last=performance.now();position=scrollY;
  toggle.textContent='Pause';frame=requestAnimationFrame(tick);
});
for(const type of ['wheel','touchstart','keydown'])window.addEventListener(type,e=>{
  if((type==='wheel'||e.target!==ui.host)&&(type!=='keydown'||['PageDown','PageUp','Home','End','ArrowUp','ArrowDown',' '].includes(e.key)))pause();
},{passive:true,signal:ui.signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},{signal:ui.signal});
ui.signal.onabort=pause;
