videoPanel('video-frame-capture','Video Frame Capture',(ui,v)=>{
  button(ui.actions,'Save frame as PNG',()=>{
    if(v.readyState<2||!v.videoWidth){ui.status.textContent='Play the video to load a frame first.';return}
    try{
      const canvas=document.createElement('canvas');
      canvas.width=v.videoWidth;canvas.height=v.videoHeight;
      canvas.getContext('2d').drawImage(v,0,0);
      const time=v.currentTime.toFixed(2);
      canvas.toBlob(blob=>{
        if(!blob){ui.status.textContent='Could not encode this frame.';return}
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);a.download='frame-'+time+'s.png';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        ui.status.textContent='PNG requested at '+time+' seconds.';
      },'image/png');
    }catch{ui.status.textContent='Browser permissions prevent capture of this video.'}
  });
});
