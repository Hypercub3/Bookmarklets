videoPanel('video-loop-a-b','Video Loop A-B',(ui,v)=>{
  let timer;
  function stop(){clearInterval(timer);ui.status.textContent='Loop off.'}
  function point(name,value){
    const row=node(ui.body,'p'), input=node(row,'input');
    input.type='number';input.min=0;input.step='0.01';input.value=value.toFixed(2);
    input.setAttribute('aria-label',name+' seconds');input.style.width='7em';
    input.oninput=stop;
    button(row,'Set '+name+' here',()=>{stop();input.value=v.currentTime.toFixed(2)});
    return input;
  }
  const a=point('A',v.currentTime),b=point('B',Math.min(v.currentTime+5,v.duration||Infinity));
  button(ui.actions,'Loop',async()=>{
    stop();
    const start=a.valueAsNumber,end=b.valueAsNumber;
    if(!(start>=0&&end>start&&end<=v.duration&&Number.isFinite(v.duration))){
      ui.status.textContent='Choose A before B within a loaded, seekable video.';return;
    }
    try{
      v.currentTime=start;
      timer=setInterval(()=>{
        if(!v.seeking&&(v.currentTime>=end||v.ended)){
          const restart=v.ended;v.currentTime=start;
          if(restart)v.play().catch(stop);
        }
      },40);
      ui.status.textContent='Looping '+start+' – '+end+' seconds.';
      await v.play();
    }catch{stop();ui.status.textContent='This player blocked playback or seeking.'}
  });
  button(ui.actions,'Stop loop',stop);
  ui.signal.onabort=stop;
});
