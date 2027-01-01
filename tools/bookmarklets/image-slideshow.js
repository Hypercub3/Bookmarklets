const ui = panel('image-slideshow','Image Slideshow');
if (!needPhotos(ui)) return;
const {field} = browse(ui,1800);
node(ui.root,'style',[
  'section:not(.folded){background:#111827;color:white;display:flex;flex-direction:column;height:calc(100dvh - 24px);width:calc(100vw - 24px)}',
  ':host(:fullscreen) section:not(.folded){width:100vw;height:100dvh;max-height:none;border:0;border-radius:0}',
  'section:not(.folded)>div{flex:1;min-height:80px;position:relative;margin:10px 0}',
  'img{position:absolute;width:100%;height:100%;object-fit:contain;inset:0}',
  'footer{justify-content:center}footer label{display:flex;gap:6px;align-items:center;margin:0}',
  'footer input[type=number]{width:68px}footer select{width:auto}footer select,footer input{color:#162439}',
  'p{text-align:center;margin:0;max-height:3em;overflow:auto}'
].join(''));
let index=0, timer, playing=photos.length>1;
const pause=button(ui.actions,'Pause',()=>{playing=!playing; schedule()});
button(ui.actions,'Previous',()=>show(-1));
button(ui.actions,'Next',()=>show(1));
const delay=field('Seconds','number',ui.actions);
Object.assign(delay,{min:1,max:300,value:4});
const effect=field('Transition','select',ui.actions);
for(const name of ['Fade','Slide','None']) node(effect,'option',name);
if(matchMedia('(prefers-reduced-motion: reduce)').matches) effect.value='None';
delay.onchange=()=>{delay.value=Math.round(Math.min(300,Math.max(1,+delay.value||4)));schedule()};
const full=button(ui.actions,'Full screen',async()=>{
  try{
    if(document.fullscreenElement===ui.host) await document.exitFullscreen();
    else await ui.host.requestFullscreen();
  }catch{ui.status.textContent='Full screen unavailable. The show will continue in this window.'}
});
full.hidden=!ui.host.requestFullscreen;
document.addEventListener('fullscreenchange',()=>{
  full.textContent=document.fullscreenElement===ui.host?'Exit full screen':'Full screen';
},{signal:ui.signal});
function schedule(){
  clearTimeout(timer);
  pause.textContent=playing?'Pause':'Play';
  pause.disabled=photos.length===1;
  if(playing && !document.hidden && !ui.box.classList.contains('folded')) timer=setTimeout(()=>show(1),Math.max(1,+delay.value)*1000);
}
function show(step){
  index=(index+step+photos.length)%photos.length;
  ui.body.replaceChildren();
  const img=photos[index], copy=photoCopy(ui.body,img);
  ui.status.textContent=(index+1)+' / '+photos.length+' · '+photoName(img);
  copy.onerror=()=>{if(copy.isConnected)ui.status.textContent='Could not display image '+(index+1)};
  if(step && copy.animate && effect.value!=='None')copy.animate([{opacity:0,transform:effect.value==='Slide'?'translateX('+Math.sign(step)*8+'%)':'none'},{opacity:1,transform:'none'}],350);
  schedule();
}
ui.root.querySelector('.fold').addEventListener('click',schedule);
document.addEventListener('visibilitychange',schedule,{signal:ui.signal});
ui.signal.onabort=()=>clearTimeout(timer);
ui.box.addEventListener('keydown',e=>{
  if(e.target.matches('input,select'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(e.key==='ArrowLeft'?-1:1)}
});
show(0);
(pause.disabled?ui.root.querySelector('.close'):pause).focus();
