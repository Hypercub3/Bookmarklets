const ui=panel('page-stopwatch','Page Stopwatch');
browse(ui,365);
const display=node(ui.body,'output');
node(ui.root,'style','output{font:600 clamp(24px,8vw,39px)/1.6 ui-monospace,monospace;display:block;margin:12px auto;text-align:center;background:#eef4fd;color:#174992;border-radius:12px;font-variant-numeric:tabular-nums}');
let elapsed=0,since=null,timer,enabled=true,away=false;
const title=ui.box.querySelector('strong');
const pause=button(ui.actions,'Pause',()=>{enabled=!enabled;sync()});
button(ui.actions,'Reset',()=>{elapsed=0;since=null;sync()});
button(ui.actions,'Copy time',async()=>{
  const stamp=display.textContent;
  try{await navigator.clipboard.writeText(stamp);ui.status.textContent='Copied '+stamp+'.'}
  catch{prompt('Copy elapsed time',stamp)}
});
function draw(){
  const ms=elapsed+(since===null?0:performance.now()-since);
  const s=Math.floor(ms/1000);
  display.textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')+'.'+Math.floor(ms/100)%10;
  title.textContent=ui.box.classList.contains('folded')?display.textContent.slice(0,-2):'Page Stopwatch';
}
function sync(){
  const now=performance.now();
  if(since!==null)elapsed+=now-since;
  clearInterval(timer);
  since=enabled&&!document.hidden&&!away?now:null;
  if(since!==null)timer=setInterval(draw,100);
  pause.textContent=enabled?'Pause':'Resume';
  ui.status.textContent=!enabled?'Paused.':since===null?'Tab hidden · paused automatically.':'Counting while this tab is visible.';
  draw();
}
const signal=ui.signal;
document.addEventListener('visibilitychange',sync,{signal});
window.addEventListener('pagehide',()=>{away=true;sync()},{signal});
window.addEventListener('pageshow',()=>{away=false;sync()},{signal});
ui.root.querySelector('.fold').addEventListener('click',draw);
signal.onabort=()=>clearInterval(timer);
sync();
