imageBoard('image-annotation','Image Annotation',['Arrow','Circle','Box','Label'],({ui,canvas,ctx,mode,say,field})=>{
  const color=field('Color','color');color.value='#ee2444';
  const text=field('Label text','text');text.maxLength=100;
  mode.onchange=()=>{text.parentNode.hidden=mode.value!=='Label'};
  mode.onchange();
  const {act,save}=studio(ui);
  act('Save PNG',async()=>{
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    save(blob,'annotated.png');say('PNG ready.');
  });
  return {
    keep:true,
    hint:'Drag to draw a shape or tap to place a label. Save before closing.',
    start(tool){
      if(tool==='Label'&&!text.value.trim()){say('Enter the label text first.');text.focus();return}
      return {ink:color.value,label:text.value.trim()};
    },
    paint({a,b,tool,ink,label},size){
      ctx.fillStyle=ctx.strokeStyle=ink;
      const w=b.x-a.x,h=b.y-a.y;
      if(tool==='Label'){
        const font=Math.max(6,Math.round(size*6));
        ctx.font='bold '+font+'px sans-serif';
        ctx.textBaseline='top';
        const width=Math.min(canvas.width,ctx.measureText(label).width+size*4);
        const x=Math.max(0,Math.min(canvas.width-width,b.x)),y=Math.max(0,Math.min(canvas.height-font-size*4,b.y));
        ctx.fillStyle='white';ctx.fillRect(x,y,width,font+size*4);
        ctx.fillStyle=ink;ctx.fillText(label,x+2*size,y+2*size,Math.max(1,width-size*4));
        return;
      }
      ctx.beginPath();
      if(tool==='Box')ctx.rect(a.x,a.y,w,h);
      if(tool==='Circle')ctx.arc(a.x,a.y,Math.hypot(w,h),0,Math.PI*2);
      if(tool==='Arrow'){
        const angle=Math.atan2(h,w),len=Math.min(size*6,Math.hypot(w,h)*0.45);
        ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        for(const d of [-0.5,0.5]){
          ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-len*Math.cos(angle+d),b.y-len*Math.sin(angle+d));
        }
      }
      ctx.stroke();
    }
  };
});
