function toolimagecolors(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  const format=choose('Copy as',['HEX','RGB','HSL']);
  function color([r,g,b]){
   const rgb='rgb('+[r,g,b].join(', ')+')';
   const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/510;
   const h=d?((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0;
   const s=d?d/(255*(1-Math.abs(2*l-1))):0;
   return ['#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''),rgb,'hsl('+Math.round(h)+', '+Math.round(100*s)+'%, '+Math.round(l*100)+'%)'][format.selectedIndex]
  }
  pick((el,area)=>{
   if(!mode){
   const data=pixels(el),img=view(area,el);img.style.height='auto';img.style.cursor='crosshair';
   function sample(x,y){const i=4*(Math.min(el.naturalHeight-1,Math.floor(y*el.naturalHeight))*el.naturalWidth+Math.min(el.naturalWidth-1,Math.floor(x*el.naturalWidth)));return color(Array.from(data.slice(i,i+3)))}
   img.onclick=e=>copy(sample(e.offsetX/img.width,e.offsetY/img.height));
   act('Copy center pixel',()=>copy(sample(.5,.5)));say('Click a pixel to copy its color.');return
   }
   const data=pixels(el,80,80),bins=new Map();
   for(let i=0;i<data.length;i+=4){
   if(data[i+3]<100)continue;
   const rgb=Array.from(data.slice(i,i+3)),key=rgb.map(n=>n>>5).join('');
   const bin=bins.get(key)||[0,0,0,0];bin[3]++;rgb.forEach((n,j)=>bin[j]+=n);bins.set(key,bin)
   }
   for(const bin of [...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,12)){
   const rgb=bin.slice(0,3).map(n=>Math.round(n/bin[3]));
   const btn=act('Copy '+rgb.join(', '),()=>copy(color(rgb)),area);btn.style.borderLeft='34px solid rgb('+rgb.join(',')+')'
   }
   if(!bins.size)say('No opaque colors found.')
  })
}
