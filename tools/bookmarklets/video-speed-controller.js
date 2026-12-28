videoPanel('video-speed-controller','Video Speed Controller',(ui,v)=>{
  function display(){ui.status.textContent='Playback speed: '+Number(v.playbackRate.toFixed(2))+'×'}
  function set(rate){
    try{v.playbackRate=Math.min(4,Math.max(.25,Math.round(rate*100)/100));display()}
    catch{ui.status.textContent='The player rejected that speed.'}
  }
  const presets=node(ui.body,'footer');
  presets.style.marginTop='12px';
  for(const rate of [.5,.75,1,1.25,1.5,1.75,2,3])button(presets,rate+'×',()=>set(rate));
  button(ui.actions,'−0.05',()=>set(v.playbackRate-.05));
  button(ui.actions,'+0.05',()=>set(v.playbackRate+.05));
  button(ui.actions,'Reset',()=>set(1));
  v.addEventListener('ratechange',display,{signal:ui.signal});
  display();
});
