function paintChip(parent,color){
  const chip=node(parent,'span');
  chip.style.cssText='display:inline-block;vertical-align:middle;width:22px;height:22px;margin-right:8px;border:1px solid #8895ad;border-radius:6px';
  chip.style.backgroundColor=color;
  return chip;
}
const pixel=document.createElement('canvas');
pixel.width=pixel.height=1;
const pen=pixel.getContext('2d',{willReadFrequently:true});
function rgba(css){
  pen.clearRect(0,0,1,1);pen.fillStyle=css;pen.fillRect(0,0,1,1);
  return Array.from(pen.getImageData(0,0,1,1).data);
}
function hexColor(values){
  return '#'+values.slice(0,values[3]===255?3:4).map(n=>Math.round(n).toString(16).padStart(2,'0')).join('').toUpperCase();
}
function backdrop(el){
  let alpha=1,channels=[0,0,0],uncertain=false;
  for(let n=el;n;n=n.parentElement){
    const s=getComputedStyle(n);
    if(+s.opacity<1||s.mixBlendMode!=='normal'||s.filter!=='none')uncertain=true;
    if(alpha<=0)continue;
    if(s.backgroundImage!=='none')uncertain=true;
    const bg=rgba(s.backgroundColor);
    for(let i=0;i<3;i++)channels[i]+=bg[i]*alpha*bg[3]/255;
    alpha*=1-bg[3]/255;
  }
  return {rgb:channels.map(c=>c+255*alpha),uncertain,white:alpha>0};
}
