function toolimageexport(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  pick((el,area)=>{
   const {field,choose}=studio({...ui,body:area});
   const W=el.naturalWidth,H=el.naturalHeight;
   const x=mode===2&&field('Left',0,0,W-1),y=mode===2&&field('Top',0,0,H-1);
   const w=mode&&field('Width',W,1,mode===2?W:16384),h=mode&&field('Height',H,1,mode===2?H:16384);
   const lock=mode===1&&field('Lock aspect',true,null,null,1,'checkbox');
   const type=choose('Format',['PNG','JPEG','WebP']);
   const preview=node(area,'div');let result;
   function render(e){
   result=null;preview.replaceChildren();
   try{
   if(lock.checked){
   if(e?.target===w)h.value=Math.round(w.value*H/W);
   if(e?.target===h)w.value=Math.round(h.value*W/H)
   }
   const a=mode===2?+x.value:0,b=mode===2?+y.value:0;
   const c=canvas(mode?+w.value:W,mode?+h.value:H);
   if(mode===2&&(a<0||b<0||a+c.width>W||b+c.height>H))throw Error('Keep the crop inside the image.');
   const ctx=c.getContext('2d');if(type.selectedIndex===1){ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)}
   ctx.drawImage(el,a,b,mode===2?c.width:W,mode===2?c.height:H,0,0,c.width,c.height);
   preview.append(c);result=c;say('')
   }catch(err){say(err.message)}
   }
   area.onchange=render;render();
   act('Download',async()=>{if(!result)return;const mime='image/'+type.value.toLowerCase();const blob=await new Promise(resolve=>result.toBlob(resolve,mime,.94));if(blob?.type!==mime)throw Error('Format unavailable.');save(blob,'image.'+mime.slice(6))})
  })
}
