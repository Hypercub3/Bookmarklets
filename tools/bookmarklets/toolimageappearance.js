function toolimageappearance(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  pick((el,area)=>{
   const {range}=studio({...ui,body:area}),apply=temporary(el);
   if(mode){
   const r=range('Rotation',0,-180,180,draw),x=range('Flip horizontal',0,0,1,draw),y=range('Flip vertical',0,0,1,draw);
   function draw(){apply({transform:'rotate('+r.value+'deg) scale('+(x.value==1?-1:1)+','+(y.value==1?-1:1)+')'})}
   return ()=>apply()
   }
   function svg(parent,tag){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);parent.append(n);return n}
   const root=svg(document.body,'svg'),filter=svg(root,'filter'),kernel=svg(filter,'feConvolveMatrix');
   root.style.cssText='position:absolute;width:0;height:0';filter.id='hcsharp'+Date.now();kernel.setAttribute('preserveAlpha','true');
   const b=range('Brightness',100,0,250,update),c=range('Contrast',100,0,250,update),s=range('Saturation',100,0,300,update),h=range('Hue',0,-180,180,update),sharp=range('Sharpness',0,0,2,update,.1);
   function update(){const k=+sharp.value;kernel.setAttribute('kernelMatrix',[0,-k,0,-k,1+4*k,-k,0,-k,0].join(' '));apply({filter:'brightness('+b.value+'%) contrast('+c.value+'%) saturate('+s.value+'%) hue-rotate('+h.value+'deg)'+(k?' url(#'+filter.id+')':'')})}
   return ()=>{apply();root.remove()}
  })
}
