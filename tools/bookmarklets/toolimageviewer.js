function toolimageviewer(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  pick((el,area)=>{
   const {range,choose}=studio({...ui,body:area});
   const frame=node(area,'div');frame.style.overflow='hidden';
   const img=view(frame,el);
   img.style.cssText='display:block;width:100%;height:auto';
   const bg=choose('Background',['Checkerboard','White','Black'],paint);
   function paint(){frame.style.background=['repeating-conic-gradient(#ddd 0 25%,white 0 50%) 0 0/24px 24px','white','black'][bg.selectedIndex]}
   paint();
   if(!mode){
   const zoom=range('Zoom',3,1,10,()=>{},.5);
   frame.style.touchAction='none';
   frame.onpointermove=e=>{const r=frame.getBoundingClientRect();img.style.transformOrigin=(e.clientX-r.left)+'px '+(e.clientY-r.top)+'px';img.style.transform='scale('+zoom.value+')'};
   frame.onpointerleave=()=>img.style.transform='';
   say('Move across the preview to zoom.');
   }
  })
}
