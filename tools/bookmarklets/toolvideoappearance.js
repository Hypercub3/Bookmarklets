function toolvideoappearance(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const apply=temporary(v);
  if(!mode){
   const z=range('Zoom',1,1,6,draw,.1),x=range('Horizontal',0,-100,100,draw),y=range('Vertical',0,-100,100,draw);
   function draw(){apply({transform:'translate('+x.value+'%,'+y.value+'%) scale('+z.value+')'})}
  }else if(mode===1){
   const b=range('Brightness',100,0,250,draw),c=range('Contrast',100,0,250,draw),s=range('Saturation',100,0,300,draw),h=range('Hue',0,-180,180,draw);
   function draw(){apply({filter:'brightness('+b.value+'%) contrast('+c.value+'%) saturate('+s.value+'%) hue-rotate('+h.value+'deg)'})}
  }else if(mode===2){
   const r=range('Rotation',0,-180,180,draw,90),flip=range('Mirror',0,0,1,draw);
   function draw(){apply({transform:'rotate('+r.value+'deg) scaleX('+(flip.value==1?-1:1)+')'})}
  }else{
   choose('Layout',['Original','Fit','Fill','4:3','16:9'],i=>apply(!i?{}:i<3?{'object-fit':i===1?'contain':'cover'}:{'aspect-ratio':i===3?'4/3':'16/9',width:'100%',height:'auto','object-fit':'fill'}))
  }
}
