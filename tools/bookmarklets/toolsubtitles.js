function toolsubtitles(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const tracks=Array.from(v.textTracks).filter(t=>['subtitles','captions'].includes(t.kind));
  if(!tracks.length)return say('No subtitle or caption tracks found.');
  const initial=tracks.map(t=>t.mode);
  const select=choose('Track',tracks.map((t,i)=>t.label||t.language||'Track '+(i+1)),switchTrack);
  let track;
  function switchTrack(){track=tracks[select.selectedIndex];tracks.forEach((t,i)=>t.mode=t===track?'hidden':mode?initial[i]:'disabled')}
  switchTrack();clean(()=>tracks.forEach((t,i)=>t.mode=initial[i]));
  if(mode){
   const fmt=choose('Format',['Text','SRT','WebVTT']);
   function stamp(t){const ms=Math.round(t*1000);return clock(ms/1000)+(fmt.selectedIndex===1?',':'.')+String(ms%1000).padStart(3,'0')}
   act('Download',()=>{
   const cues=Array.from(track.cues||[]);if(!cues.length)return say('No readable cues yet.');
   const i=fmt.selectedIndex;
   const text=(i===2?'WEBVTT\n\n':'')+cues.map((c,j)=>(i?(i===1?j+1+'\n':'')+stamp(c.startTime)+' --> '+stamp(c.endTime)+'\n':'')+c.text).join(i?'\n\n':'\n');
   save(new Blob([text],{type:'text/plain;charset=utf-8'}),'subtitles.'+['txt','srt','vtt'][i])
   })
  }else{
   const overlay=node(ui.root,'div');clean(()=>overlay.remove());
   const size=range('Size',22,12,64,draw),position=range('Height %',12,0,90,draw);
   const fg=field('Text','#ffffff',null,null,1,'color'),bg=field('Background','#000000',null,null,1,'color');
   function draw(){
   const r=v.getBoundingClientRect();overlay.textContent=Array.from(track.activeCues||[],c=>c.text).join('\n');
   overlay.style.cssText='z-index:-1;pointer-events:none;position:fixed;text-align:center;white-space:pre-wrap;transform:translate(-50%,-100%);left:'+(r.left+r.width/2)+'px;top:'+(r.bottom-r.height*position.value/100)+'px;max-width:'+r.width+'px;color:'+fg.value+';background:'+bg.value+';font:'+size.value+'px system-ui';
   say(track.cues?.length?track.cues.length+' cues':'Waiting for readable cues.')
   }
   interval(draw,150)
  }
}
