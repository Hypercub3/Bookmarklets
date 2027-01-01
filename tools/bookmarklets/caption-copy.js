const transcript=document.getElementById('hc-searchable-video-transcript')?.shadowRoot;
if(transcript){
  const tools=transcript.querySelector('footer');
  function offerCopy(){
    if(!transcript.querySelector('.results'))return;
    button(tools,'Copy matching captions',async()=>{
      const entries=Array.from(transcript.querySelectorAll('.results button'),row=>[...row.childNodes].map(part=>part.textContent).join(' '));
      const status=transcript.querySelector('[role=status]');
      if(!entries.length){status.textContent='No captions to copy.';return}
      const text=entries.join('\n');
      try{await navigator.clipboard.writeText(text);status.textContent=entries.length+' captions copied.'}
      catch{prompt('Copy captions',text)}
    });
  }
  transcript.querySelector('select')?.addEventListener('change',offerCopy);
  offerCopy();
}
