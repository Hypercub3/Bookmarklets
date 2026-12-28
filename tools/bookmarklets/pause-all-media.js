const ui=panel('pause-all-media','Pause All Media');
const playing=[...document.querySelectorAll('audio,video')].filter(m=>!m.paused&&!m.ended);
for(const m of playing)m.pause();
ui.status.textContent=playing.length+' media players paused.';
if(playing.length)button(ui.actions,'Resume',async()=>{
  const results=await Promise.allSettled(playing.map(m=>m.play()));
  ui.status.textContent=results.filter(r=>r.status==='fulfilled').length+' players resumed.';
});
