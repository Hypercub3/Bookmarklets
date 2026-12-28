videoPanel('copy-video-timestamp','Copy Video Timestamp',(ui,v)=>{
  const url=new URL(location.href),t=Math.floor(v.currentTime);
  if(/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)&&(/^(\/watch|\/shorts\/|\/live\/|\/embed\/)/.test(url.pathname)||url.hostname==='youtu.be')){
    url.searchParams.delete('start');url.searchParams.set('t',t+'s');url.hash='';
  }else if(/(^|\.)vimeo\.com$/.test(url.hostname))url.hash='t='+Math.floor(t/60)+'m'+t%60+'s';
  else if(v.currentSrc===location.href||/\.(mp4|webm|ogv|mov)$/i.test(url.pathname))url.hash='t='+t;
  else{ui.status.textContent='Supported links: YouTube, Vimeo and direct video pages.';return}
  output(ui,url.href,'Timestamped URL').copy();
});
