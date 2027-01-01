const selection=getSelection()?.toString().trim();
const ui=panel('speed-reader','Speed Reader');
const {field}=browse(ui,540);
const words=(selection || readingRoot().innerText).match(/\S+/gu) || [];
if (!words.length) { ui.status.textContent='Select text or open a page with readable text.';return; }
node(ui.root,'style',[
  '.phrase{display:grid;place-items:center;min-height:135px;background:#152b4c;color:#fff;padding:18px;',
  'font:600 clamp(24px,5vw,36px)/1.35 system-ui;text-align:center;border-radius:12px;margin:12px 0}',
  '.settings{display:grid;grid-template-columns:1fr 1fr;gap:12px}label{min-width:0}'
].join(''));
const phrase=node(ui.body,'div');
phrase.className='phrase';
phrase.tabIndex=0;
phrase.setAttribute('aria-label','Reading pane. Space pauses or resumes. Arrow keys step through text.');
const settings=node(ui.body,'div');
settings.className='settings';
const wpm=field('Words per minute','number',settings);
wpm.min=50;wpm.max=1500;wpm.value=300;
const size=field('Words at once','select',settings);
for (let n=1;n<=6;n++) node(size,'option',n);
const seek=field('Position','range');
seek.min=1;seek.max=words.length;seek.value=1;
let index=0,timer,finished=false;
function pause() {
  clearTimeout(timer);
  timer=null;
  toggle.textContent=finished?'Replay':index===0?'Start':'Resume';
}
function show() {
  const end=Math.min(words.length,index+Number(size.value));
  phrase.textContent=words.slice(index,end).join(' ');
  seek.value=index+1;
  ui.status.textContent=(selection?'Selection':'Page')+' · '+(index+1)+(end>index+1?'–'+end:'')+' of '+words.length+' words';
  return end;
}
function play() {
  clearTimeout(timer);
  if (!wpm.value || !wpm.checkValidity()) {
    pause();ui.status.textContent='Enter 50 to 1,500 words per minute.';return;
  }
  if (finished) {finished=false;index=0;}
  const end=show();
  toggle.textContent='Pause';
  timer=setTimeout(()=>{
    if (end===words.length) {finished=true;pause();return;}
    index=end;
    play();
  },60000*(end-index)/wpm.valueAsNumber);
}
function move(to) {
  index=Math.max(0,Math.min(words.length-1,to));
  finished=false;
  pause();
  show();
}
const toggle=button(ui.actions,'Start',()=>timer?pause():play());
button(ui.actions,'Back',()=>move(index-Number(size.value)));
button(ui.actions,'Next',()=>move(index+Number(size.value)));
button(ui.actions,'Restart',()=>move(0));
seek.oninput=()=>move(seek.valueAsNumber-1);
size.onchange=()=>move(index);
wpm.oninput=()=>{if(timer) play();else show();};
phrase.onkeydown=e=>{
  if (![' ','ArrowRight','ArrowLeft'].includes(e.key)) return;
  e.preventDefault();
  if (e.key===' ') toggle.click();
  else move(index+(e.key==='ArrowRight'?1:-1)*Number(size.value));
};
ui.box.querySelector('.fold').addEventListener('click',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();},{signal:ui.signal});
ui.signal.onabort=pause;
show();
