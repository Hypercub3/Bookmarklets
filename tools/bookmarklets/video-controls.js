const ui=panel('video-controls','Video Controls');
const videos=[...document.querySelectorAll('video')];
const changed=videos.filter(v=>!v.controls);
for(const v of changed)v.controls=true;
ui.status.textContent=videos.length?'Enabled controls on '+changed.length+' of '+videos.length+' videos. Close to keep them.':'No videos found.';
if(changed.length)button(ui.actions,'Undo',()=>{for(const v of changed)v.controls=false;ui.close()});
