const ui=panel('back-to-previous-position','Back to Previous Position');
ui.box.style.width='min(290px,100vw - 24px)';
let previous=scrollY,anchor=scrollY,timer;
function label(){ui.status.textContent='Previous position: '+Math.round(previous)+' px'}
function remember(){previous=anchor=scrollY;clearTimeout(timer);label()}
window.addEventListener('scroll',()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>{
    if(Math.abs(scrollY-anchor)>10){previous=anchor;anchor=scrollY;label()}
  },500);
},{signal:ui.signal,passive:true});
button(ui.actions,'Jump back',()=>{
  clearTimeout(timer);
  const target=Math.abs(scrollY-anchor)>10?anchor:previous;
  previous=scrollY;
  window.scrollTo({top:target,behavior:'instant'});
  anchor=scrollY;label();
});
button(ui.actions,'Remember here',remember);
ui.signal.onabort=()=>clearTimeout(timer);
label();
