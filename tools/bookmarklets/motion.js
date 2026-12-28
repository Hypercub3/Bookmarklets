function pauseMotion(ui,freeze){
  const style=node(document.head,'style','*,*::before,*::after{animation-play-state:paused!important;transition-property:none!important;transition-duration:0s!important}'+
    (freeze?'html,body,*{scroll-behavior:auto!important;scroll-snap-type:none!important;scroll-timeline-name:none!important}html,body{overflow:hidden!important;overscroll-behavior:none!important}':''));
  const media=new Set(),animations=new Set();
  function pause(player){
    if(player.paused||player.ended)return;
    media.add(player);player.pause();
  }
  function scan(){
    for(const player of document.querySelectorAll(freeze?'video,audio':'video'))pause(player);
    if(freeze)for(const a of document.getAnimations?.()||[]){
      if(a.playState==='running')try{a.pause();animations.add(a)}catch{}
    }
    ui.status.textContent=media.size+' media paused. Close to restore motion.';
  }
  document.addEventListener('play',e=>{
    if(e.target.matches?.(freeze?'video,audio':'video'))pause(e.target);
  },{signal:ui.signal,capture:true});
  if(freeze){
    const block=e=>{if(e.target!==ui.host)e.preventDefault()};
    for(const type of ['wheel','touchmove'])window.addEventListener(type,block,{signal:ui.signal,passive:false});
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape')ui.close();
      else if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))block(e);
    },{signal:ui.signal});
    button(ui.actions,'Pause new animations',scan);
  }
  ui.signal.onabort=()=>{
    style.remove();
    for(const a of animations)if(a.playState==='paused')try{a.play()}catch{}
    for(const player of media)if(player.isConnected&&player.paused&&!player.ended)player.play().catch(()=>{});
  };
  scan();
}
