const ui=panel('page-minimap','Page Minimap');
ui.host.style.setProperty('right','4px','important');
ui.box.querySelector('strong').remove();
const close=ui.box.querySelector('.close');
close.textContent='×';
close.setAttribute('aria-label','Close page minimap');
node(ui.root,'style',[
  'section{width:clamp(52px,9vw,120px);padding:4px;border-radius:9px}',
  'header{justify-content:center}button{padding:3px;min-height:28px;width:100%}',
  'canvas{display:block;width:100%;height:min(76dvh,100dvh - 112px);cursor:crosshair;touch-action:none;background:#f8fafc}',
  'p,footer{display:none}.map{position:relative;margin:4px 0}.thumb{position:absolute;left:0;right:0;pointer-events:none;border:2px solid #1458d1;background:#528dff30;border-radius:3px}'
].join(''));
ui.body.className='map';
const canvas=node(ui.body,'canvas');
const thumb=node(ui.body,'div');
thumb.className='thumb';
canvas.tabIndex=0;
canvas.setAttribute('role','slider');
canvas.setAttribute('aria-label','Page position');
canvas.setAttribute('aria-orientation','vertical');
canvas.setAttribute('aria-valuemin','0');
canvas.setAttribute('aria-valuemax','100');
const page=document.scrollingElement || document.documentElement;
function ratio() {return Math.max(0,Math.min(1,scrollY/Math.max(1,page.scrollHeight-innerHeight)));}
function position() {
  const h=Math.min(canvas.clientHeight,Math.max(9,canvas.clientHeight*innerHeight/page.scrollHeight));
  thumb.style.height=h+'px';
  thumb.style.top=(canvas.clientHeight-h)*ratio()+'px';
  canvas.setAttribute('aria-valuenow',String(Math.round(ratio()*100)));
}
function draw() {
  canvas.width=canvas.clientWidth*2;
  canvas.height=canvas.clientHeight*2;
  const ctx=canvas.getContext('2d');
  const sx=canvas.width/page.scrollWidth,sy=canvas.height/page.scrollHeight;
  function paint(r,color) {
    if (!r.width || !r.height) return;
    ctx.fillStyle=color;
    ctx.fillRect((r.left+scrollX)*sx,(r.top+scrollY)*sy,r.width*sx,Math.max(1,r.height*sy*.82));
  }
  for (const el of document.body.querySelectorAll('img,svg,video,canvas,figure,table')) paint(el.getBoundingClientRect(),'#aadad2');
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const range=document.createRange();
  for (let n; n=walker.nextNode();) {
    if (!n.data.trim() || n.parentElement?.closest('script,style,noscript,svg,textarea,select,[hidden]')) continue;
    range.selectNodeContents(n);
    const color=n.parentElement?.closest('h1,h2,h3,h4,h5,h6')?'#174791':'#94a8c2';
    for (const rect of range.getClientRects()) paint(rect,color);
  }
  position();
}
let offset=0;
function seek(e) {
  const height=thumb.offsetHeight;
  const y=e.clientY-canvas.getBoundingClientRect().top-offset;
  const f=Math.max(0,Math.min(1,y/Math.max(1,canvas.clientHeight-height)));
  window.scrollTo({top:f*(page.scrollHeight-innerHeight),behavior:'instant'});
}
canvas.onpointerdown=e=>{
  const r=thumb.getBoundingClientRect();
  offset=e.clientY>=r.top && e.clientY<=r.bottom ? e.clientY-r.top : r.height/2;
  canvas.setPointerCapture(e.pointerId);
  seek(e);
};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)) seek(e);};
canvas.onkeydown=e=>{
  const steps={ArrowDown:0.15,ArrowUp:-0.15,PageUp:-1,PageDown:1,Home:-Infinity,End:Infinity};
  if (!(e.key in steps)) return;
  e.preventDefault();
  window.scrollTo(0,Math.max(0,Math.min(page.scrollHeight,scrollY+steps[e.key]*innerHeight)));
};
const {signal}=ui;
window.addEventListener('scroll',position,{signal,passive:true});
let timer;
function schedule(){clearTimeout(timer);timer=setTimeout(draw,150);}
const observer=new ResizeObserver(schedule);
observer.observe(document.body);
window.addEventListener('resize',schedule,{signal});
signal.onabort=()=>{observer.disconnect();clearTimeout(timer);};
draw();
