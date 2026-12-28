const ui=panel('reading-time','Reading Time');
ui.box.style.width='min(270px,100vw - 24px)';
const summary=node(ui.body,'p');
const speed=node(node(ui.body,'label','Words per minute '),'input');
speed.type='number';speed.min=50;speed.max=1500;speed.value=225;speed.style.width='72px';
function duration(words){
  const seconds=Math.ceil(words*60/speed.valueAsNumber);
  return Math.floor(seconds/60)+'m '+seconds%60+'s';
}
let words=0;
function update(){
  if(!speed.value||!speed.checkValidity()){ui.status.textContent='Enter 50 to 1500 words per minute.';return}
  const max=document.scrollingElement.scrollHeight-innerHeight;
  const fraction=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
  summary.textContent=words.toLocaleString()+' words · '+duration(words)+' total';
  ui.status.textContent='About '+duration(words*(1-fraction))+' left';
}
function count(){
  words=(document.body.innerText.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
  update();
}
button(ui.actions,'Recount',count);
for(const type of ['resize','scroll'])window.addEventListener(type,update,{signal:ui.signal,passive:true});
speed.oninput=update;count();
