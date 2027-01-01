videoPanel('searchable-video-transcript','Searchable Video Transcript',(ui,video)=>{
  const {field,results}=browse(ui,460);
  const tracks=[...video.textTracks].filter(t=>['subtitles','captions'].includes(t.kind));
  if (!tracks.length) {ui.status.textContent='No readable caption or subtitle tracks. Try enabling captions and run again.';return;}
  const choose=field('Caption track','select');
  tracks.forEach((t,i)=>node(choose,'option',t.label || t.language || 'Track '+(i+1)));
  choose.selectedIndex=Math.max(0,tracks.findIndex(t=>t.mode==='showing'));
  const search=field('Search transcript');
  const follow=field('Follow playback','checkbox');
  follow.checked=true;
  const list=results();
  const {signal}=ui;
  let track,previous,shown=[],count=-1,current;
  function stamp(t) {
    const s=Math.floor(t);
    return (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  }
  function sync() {
    const t=video.currentTime;
    const hit=shown.find(row=>row.cue.startTime<=t && t<row.cue.endTime);
    if (hit===current) return;
    current?.button.removeAttribute('aria-current');
    current=hit;
    if (!hit) return;
    hit.button.setAttribute('aria-current','true');
    if (follow.checked) {
      const y=hit.button.getBoundingClientRect().top-list.getBoundingClientRect().top;
      list.scrollTop+=y-list.clientHeight/3;
    }
  }
  function render() {
    list.replaceChildren();
    shown=[];
    current=null;
    const cues=[...(track.cues || [])];
    count=cues.length;
    const term=search.value.trim().toLowerCase();
    for (const cue of cues) {
      const text=(cue.getCueAsHTML?.().textContent || cue.text || '').trim();
      if (!text || !text.toLowerCase().includes(term)) continue;
      const row=button(list,'',()=>{
        try {video.currentTime=cue.startTime;sync();}
        catch {ui.status.textContent='This video cannot seek to that time.';}
      });
      node(row,'b',stamp(cue.startTime));
      row.append(text);
      shown.push({cue,button:row});
    }
    ui.status.textContent=count?shown.length+' of '+count+' captions · Choose a line to seek.':'No readable captions yet. Waiting for the track to load.';
    sync();
  }
  function restore() {
    if (!track) return;
    track.removeEventListener('cuechange',sync);
    if (previous==='disabled' && track.mode==='hidden') track.mode=previous;
  }
  function change() {
    restore();
    track=tracks[choose.selectedIndex];
    previous=track.mode;
    if (previous==='disabled') track.mode='hidden';
    track.addEventListener('cuechange',sync);
    render();
  }
  search.oninput=render;
  follow.onchange=()=>{if (follow.checked) render();};
  choose.onchange=change;
  video.addEventListener('timeupdate',sync,{signal});
  change();
  const timer=setInterval(()=>{if((track.cues?.length || 0)!==count) render();},800);
  signal.addEventListener('abort',()=>{clearInterval(timer);restore();});
});
