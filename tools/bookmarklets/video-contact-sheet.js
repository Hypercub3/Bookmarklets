function toolvideocontactsheet(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const count=field('Frames',9,2,48),cols=field('Columns',3,1,8);
  const run=act('Open sheet',async()=>{
   if(!Number.isFinite(v.duration)||!v.videoWidth)return say('Load a finite video first.');
   const n=Math.min(48,Math.max(2,Math.floor(+count.value)));
   const s=sheet(document.title+' · Frames',Math.min(8,Math.max(1,+cols.value)));
   const time=v.currentTime,playing=!v.paused;
   run.disabled=s.print.disabled=true;v.pause();
   try{
   for(let i=0;i<n;i++){
   if(signal.aborted||s.win.closed)break;
   const t=v.duration*(i+.5)/n;
   await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>finish(true),5000);
   const finish=fail=>{clearTimeout(timer);v.removeEventListener('seeked',done);signal.removeEventListener('abort',cancel);fail?reject(Error('Sampling interrupted.')):resolve()};
   const done=()=>finish(false),cancel=()=>finish(true);
   signal.addEventListener('abort',cancel);v.addEventListener('seeked',done);v.currentTime=t
   });
   const c=document.createElement('canvas');c.width=480;c.height=Math.min(960,Math.round(480*v.videoHeight/v.videoWidth));
   const ctx=c.getContext('2d');ctx.drawImage(v,0,0,c.width,c.height);ctx.getImageData(0,0,1,1);
   s.append(c,clock(t)+' · '+t.toFixed(2)+' s');say((i+1)+' of '+n+' frames.')
   }
   }finally{run.disabled=s.print.disabled=false;v.currentTime=time;if(playing)await v.play()}
  })
}
videoPanel("video-contact-sheet","Video Contact Sheet",(ui,v)=>toolvideocontactsheet(ui,0,v));
