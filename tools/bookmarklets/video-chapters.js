videoPanel('video-chapters','Video Chapters',(ui,v)=>{
  const {results}=browse(ui,475);
  const {clock,listen}=studio(ui);
  const list=results();
  const stamp=/\b(?:(\d+):)?(\d{1,3}):([0-5]\d)\b/;
  function seconds(str){
    const m=stamp.exec(str);
    if(m)return (+m[1]||0)*3600+(+m[2])*60+(+m[3]);
    if(/^\d+(?:\.\d+)?s?$/.test(str))return parseFloat(str);
    const units=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(str);
    if(str&&units)return (+units[1]||0)*3600+(+units[2]||0)*60+(+units[3]||0);
  }
  let chapters=[];
  function mark(){
    const current=chapters.filter(c=>c.t<=v.currentTime).pop();
    for(const c of chapters)c.btn.setAttribute('aria-current',String(c===current));
  }
  function scan(){
    const found=new Map(),page=new URL(location.href);
    function add(t,label){
      if(!Number.isFinite(t)||t<0||(v.duration>0&&t>v.duration))return;
      const name=label.replace(/[(\[]?(\b(?:\d+:)?\d{1,3}:[0-5]\d\b)[)\]]?/,'').replace(/^[\s–—|:·-]+|[\s–—|:·-]+$/g,'').trim().slice(0,180);
      if(!found.has(t)||!found.get(t))found.set(t,name);
    }
    for(const a of document.links){
      let u;
      try{u=new URL(a.href,location.href)}catch{continue}
      if(u.origin!==location.origin||u.pathname!==location.pathname||u.searchParams.get('v')!==page.searchParams.get('v'))continue;
      const time=u.searchParams.get('t')||u.searchParams.get('start')||new URLSearchParams(u.hash.slice(1)).get('t');
      if(time) add(seconds(time),a.innerText||a.getAttribute('aria-label')||a.title||'');
    }
    for(const line of document.body.innerText.split('\n')){
      const s=line.trim(), m=stamp.exec(s);
      if(!m||s.length>200||(!/^[•*#\s–—(\[-]*$/.test(s.slice(0,m.index))&&!/^[\s)\]]*$/.test(s.slice(m.index+m[0].length))))continue;
      add(seconds(s),s);
    }
    list.replaceChildren();
    chapters=[...found].sort(([a],[b])=>a-b).map(([t,label])=>{
      const btn=button(list,clock(t)+' · '+(label||'Jump here'),()=>{
        try{v.currentTime=t;mark()}catch{ui.status.textContent='This player cannot seek to that time.'}
      });
      return {t,btn};
    });
    ui.status.textContent=chapters.length?chapters.length+' possible chapters · Select a time to jump.':'No timestamps found. Expand the description and scan again.';
    mark();
  }
  button(ui.actions,'Scan again',scan);
  listen(v,'timeupdate',mark);listen(v,'loadedmetadata',scan);
  scan();
});
