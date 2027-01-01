videoPanel('subtitles','Dual-language captions',(ui,video)=>{
  const {field}=browse(ui,425);
  const tracks=[...video.textTracks].filter(t=>['subtitles','captions'].includes(t.kind));
  if(tracks.length<2){ui.status.textContent='This video needs two accessible caption tracks. Enable the tracks and try again.';return}
  const before=tracks.map(t=>t.mode);
  const select=['First language','Second language'].map(label=>{
    const picker=field(label,'select');
    tracks.forEach((t,i)=>node(picker,'option',t.label||t.language||'Track '+(i+1)));
    return picker;
  });
  select[0].selectedIndex=Math.max(0,before.indexOf('showing'));
  const first=tracks[select[0].selectedIndex];
  select[1].selectedIndex=tracks.findIndex(t=>t!==first&&t.language!==first.language);
  if(select[1].selectedIndex<0)select[1].selectedIndex=first===tracks[0]?1:0;
  const size=field('Text size','range');Object.assign(size,{min:12,max:48,value:22});
  const overlay=node(ui.root,'div');
  overlay.style.cssText='position:fixed;pointer-events:none;text-align:center;transform:translate(-50%,-100%);font:600 22px/1.4 system-ui;overflow-wrap:anywhere;z-index:-1';
  const lines=select.map((_,i)=>{
    const line=node(overlay,'div');
    line.style.cssText='white-space:pre-line;background:#000d;padding:2px 8px;color:'+(i?'#ffe899':'white');
    return line;
  });
  function show(){
    const r=video.getBoundingClientRect();
    overlay.style.left=r.left+r.width/2+'px';overlay.style.top=r.bottom-0.12*r.height+'px';
    overlay.style.width=Math.max(0,r.width*.94)+'px';overlay.style.fontSize=size.value+'px';
    const same=select[0].selectedIndex===select[1].selectedIndex;
    const chosen=select.map(p=>tracks[p.selectedIndex]);
    chosen.forEach((track,i)=>{
      const text=Array.from(track.activeCues||[],c=>c.getCueAsHTML?.().textContent||c.text||'').join('\n');
      lines[i].hidden=!text||same;lines[i].textContent=text;
    });
    ui.status.textContent=same?'Choose two different tracks.':chosen.every(t=>t.cues?.length)?'Both tracks ready. Minimize to watch.':'Waiting for readable cues in both tracks.';
  }
  function change(){
    tracks.forEach((t,i)=>t.mode=select.some(p=>p.selectedIndex===i)?'hidden':'disabled');
    show();
  }
  for(const p of select)p.onchange=change;
  for(const track of tracks)track.addEventListener('cuechange',show,{signal:ui.signal});
  size.oninput=show;change();
  const timer=setInterval(show,200);
  ui.signal.addEventListener('abort',()=>{
    clearInterval(timer);overlay.remove();
    tracks.forEach((t,i)=>t.mode=before[i]);
  });
});
