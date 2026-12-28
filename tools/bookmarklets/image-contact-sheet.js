function toolimagecontactsheet(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  if(!loaded.length)return say('No loaded images.');
  const cols=field('Columns',3,1,8),limit=field('Image limit',Math.min(60,loaded.length),1,loaded.length);
  act('Open sheet',()=>{
   const s=sheet(document.title+' · Images',Math.min(8,Math.max(1,+cols.value)));
   for(const el of loaded.slice(0,Math.max(1,+limit.value))){
   const img=new Image();img.referrerPolicy='no-referrer';img.src=src(el);s.append(img,name(el)+' · '+size(el))
   }
  })
}
toolimagecontactsheet(panel("image-contact-sheet","Image Contact Sheet"),0);
