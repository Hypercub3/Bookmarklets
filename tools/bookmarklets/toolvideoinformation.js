function toolvideoinformation(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  interval(()=>{
   if(mode)return say(v.playbackRate>0?'Time remaining · '+clock((v.duration-v.currentTime)/v.playbackRate):'Playback speed is zero.');
   const q=v.getVideoPlaybackQuality?.();let ahead=0;
   for(let i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=v.currentTime&&v.buffered.end(i)>=v.currentTime)ahead=v.buffered.end(i)-v.currentTime;
   say(v.videoWidth+' × '+v.videoHeight+' · '+clock(v.currentTime)+' / '+clock(v.duration)+' · '+v.playbackRate+'× · '+ahead.toFixed(1)+' s buffered'+(q?' · '+q.droppedVideoFrames+' dropped of '+q.totalVideoFrames+' frames':''))
  })
}
