function toolimagecomparison(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  if(loaded.length<2)return say('Two loaded images are needed.');
  const a=choose('First',labels,draw),b=choose('Second',labels,draw);
  b.selectedIndex=1;
  const type=choose('Compare',['Divider','Side by side','Blend','Difference'],draw);
  const frame=node(body,'div');frame.style.cssText='position:relative;height:32dvh;overflow:hidden;isolation:isolate;background:#222';
  const pics=[view(frame,loaded[0]),view(frame,loaded[1])];
  const split=range('Divider / blend',50,0,100,draw),zoom=range('Zoom',1,1,8,draw,.1),x=range('Horizontal',0,-100,100,draw),y=range('Vertical',0,-100,100,draw);
  function draw(){
   const i=type.selectedIndex;
   pics.forEach((p,j)=>{
   const url=src(loaded[(j?b:a).selectedIndex]);if(p.src!==url)p.src=url;
   const wrap=p.parentNode===frame?node(frame,'div'):p.parentNode;
   if(p.parentNode!==wrap)wrap.append(p);wrap.style.cssText='position:absolute;inset:0;overflow:hidden';
   if(i===1)Object.assign(wrap.style,{width:'50%',left:j?'50%':'0'});
   if(j&&i===0)wrap.style.clipPath='inset(0 0 0 '+split.value+'%)';
   if(j&&i===2)wrap.style.opacity=split.value/100;
   if(j&&i===3)wrap.style.mixBlendMode='difference';
   p.style.transform='translate('+x.value+'%,'+y.value+'%) scale('+zoom.value+')';
   });
  }
  draw()
}
toolimagecomparison(panel("image-comparison","Image Comparison"),0);
