function contexts(pattern){
  const ui=panel('concordance',pattern?'Concordance · Regular expressions':'Concordance · Whole words');
  const {field,results}=browse(ui,535);
  const input=field(pattern?'JavaScript pattern without / delimiters':'Whole word or phrase');
  input.value=getSelection()?.toString().trim()||'';
  const exact=field('Match case','checkbox');
  const list=results();
  const {text,jump}=articleText();
  let worker,timeout;
  function stop(){clearTimeout(timeout);worker?.terminate();worker=null}
  ui.signal.onabort=stop;
  function display(hits){
    list.replaceChildren();
    for(const [start,length] of hits){
      const row=button(list,'',()=>jump(start,length));
      row.append(text.slice(Math.max(0,start-50),start));
      node(row,'mark',text.slice(start,start+length));
      row.append(text.slice(start+length,start+length+50));
    }
    ui.status.textContent=hits.length+(hits.length===500?'+':'')+' matches · Choose a passage to select it.';
  }
  function search(){
    stop();list.replaceChildren();
    const term=input.value;
    if(!term||(!pattern&&!term.trim())){ui.status.textContent='Enter a search term.';return}
    const flags=exact.checked?'gu':'giu';
    if(!pattern){
      const literal=term.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');
      const hits=[];
      for(const m of text.matchAll(new RegExp(literal,flags))){
        const at=m.index,end=at+m[0].length;
        if(!m[0]||/[\p{L}\p{M}\p{N}_]$/u.test(text.slice(Math.max(0,at-2),at))||/^[\p{L}\p{M}\p{N}_]/u.test(text.slice(end,end+2)))continue;
        hits.push([at,m[0].length]);if(hits.length===500)break;
      }
      display(hits);return;
    }
    // Run user-supplied regular expressions off the page thread with a deadline.
    function matchInWorker(){
      self.onmessage=({data:{text,term,flags}})=>{
        try{
          const hits=[];
          for(const m of text.matchAll(new RegExp(term,flags))){
            if(m[0])hits.push([m.index,m[0].length]);
            if(hits.length===500)break;
          }
          self.postMessage({hits});
        }catch(e){self.postMessage({error:e.message})}
      };
    }
    const url=URL.createObjectURL(new Blob(['('+matchInWorker.toString()+')()'],{type:'text/javascript'}));
    function unavailable(){stop();ui.status.textContent='This page blocks the background worker needed for pattern searches.'}
    try{worker=new Worker(url)}catch{unavailable();return}finally{URL.revokeObjectURL(url)}
    ui.status.textContent='Searching…';
    worker.onmessage=({data})=>{stop();if(data.error)ui.status.textContent=data.error;else display(data.hits)};
    worker.onerror=unavailable;
    timeout=setTimeout(()=>{stop();ui.status.textContent='Search timed out. Try a simpler pattern.'},2000);
    worker.postMessage({text,term,flags});
  }
  button(ui.actions,'Find',search);
  input.onkeydown=e=>{if(e.key==='Enter')search()};
  if(input.value)search();else input.focus();
}
