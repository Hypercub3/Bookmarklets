videoPanel('picture-in-picture','Picture-in-Picture',(ui,v)=>{
  button(ui.actions,'Toggle floating video',async()=>{
    try{
      if(document.pictureInPictureElement===v)await document.exitPictureInPicture();
      else if(document.pictureInPictureEnabled&&v.requestPictureInPicture&&!v.disablePictureInPicture)await v.requestPictureInPicture();
      else if(v.webkitSupportsPresentationMode?.('picture-in-picture'))v.webkitSetPresentationMode(v.webkitPresentationMode==='picture-in-picture'?'inline':'picture-in-picture');
      else throw Error();
      ui.status.textContent='Floating view updated.';
    }catch{ui.status.textContent='Play the video first. This browser or page may block floating playback.'}
  });
});
