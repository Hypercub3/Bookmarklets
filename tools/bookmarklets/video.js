function videoPanel(id,title,setup){
  const ui=panel(id,title);
  const videos=[...document.querySelectorAll('video')];
  if(!videos.length){ui.status.textContent='No video found in this document. Open the video page directly.';return}
  const picker=node(node(ui.body,'label','Video '),'select');
  picker.style.maxWidth='100%';
  videos.forEach((v,i)=>node(picker,'option',(i+1)+' · '+(v.title||v.getAttribute('aria-label')||v.videoWidth+' × '+v.videoHeight)+(v.paused?'':' · playing')));
  picker.selectedIndex=Math.max(0,videos.findIndex(v=>!v.paused));
  const area=node(ui.body,'div');
  let session;
  function change(){
    session?.abort();
    session=new AbortController();
    area.replaceChildren();ui.actions.replaceChildren();ui.status.textContent='';
    setup({...ui,body:area,signal:session.signal},videos[picker.selectedIndex]);
  }
  picker.onchange=change;
  ui.signal.onabort=()=>session?.abort();
  change();
}
