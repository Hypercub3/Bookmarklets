function toolmediacontrolpanel(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const players=[...document.querySelectorAll('audio,video')];
  if(!players.length)return say('No players found.');
  if(mode===1){
   const old=players.map(v=>v.muted);
   function mute(){players.forEach(v=>v.muted=true);say(players.length+' muted.')}
   mute();act('Mute all',mute);act('Restore',()=>{players.forEach((v,i)=>v.muted=old[i]);say('Mute settings restored.')})
  }else{
   if(!mode){
   act('Pause all',()=>players.forEach(v=>v.pause()));
   act('Play all',()=>Promise.all(players.map(v=>v.play())));
   }
   players.forEach((v,i)=>{
   const row=node(body,'article');node(row,'strong',v.localName+' '+(i+1));
   const url=v.currentSrc||v.src||v.querySelector('source')?.src;
   if(mode){
   node(row,'p',url?.slice(0,180)||'No source URL');
   act('Locate',()=>{v.scrollIntoView({block:'center'});v.animate([{outline:'4px solid orange'},{outline:'4px solid transparent'}],2000)},row);
   if(url)act('Copy URL',()=>copy(url),row)
   }else{
   act('Play / pause',()=>v.paused?v.play():v.pause(),row);
   act('Toggle mute',()=>v.muted=!v.muted,row);
   const controls=studio({...ui,body:row});controls.range('Volume',Math.round(v.volume*100),0,100,n=>v.volume=n/100);controls.range('Speed',v.playbackRate,.25,4,n=>v.playbackRate=n,.05)
   }
   })
  }
}
