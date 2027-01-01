const ui=panel('audio-equalizer','Audio Equalizer');
const players=[...document.querySelectorAll('audio,video')];
if(!players.length){ui.status.textContent='No audio or video player found in this document.';return}
const {choose,range,act,say,clean}=studio(ui);
const Context=window.AudioContext||window.webkitAudioContext;
if(!Context){say('Web Audio is unavailable in this browser.');return}
const key=Symbol.for('hc.media.equalizer');
const bands=[60,250,1000,4000,12000];
const presets={'Flat':[0,0,0,0,0],'Speech':[-5,-2,3,4,-2],'Bass boost':[5,3,0,0,0],'Treble boost':[0,0,0,3,5]};
let active=null;
const picker=choose('Player',players.map((p,i)=>(i+1)+' · '+(p.title||p.localName)+(p.paused?'':' · playing')),reset);
picker.selectedIndex=Math.max(0,players.findIndex(p=>!p.paused));
const menu=choose('Preset',[...Object.keys(presets),'Custom'],()=>{
  const values=presets[menu.value];
  if(values)sliders.forEach((el,i)=>{el.value=values[i];el.oninput()});
});
const sliders=bands.map((hz,i)=>{
  const el=range(hz+' Hz',0,-12,12,value=>{
    if(active)active.filters[i].gain.setTargetAtTime(value,active.ctx.currentTime,0.015);
  });
  el.addEventListener('input',()=>menu.value='Custom');
  return el;
});
node(ui.body,'small','Gain in dB. Web Audio stays connected until reload. Closing or changing players bypasses all filters.');
function reset(){
  if(active){
    active.source.disconnect();
    active.source.connect(active.ctx.destination);
    active=null;
  }
  toggle.textContent='Enable';
  say('Choose a preset or adjust bands, then enable.');
}
const toggle=act('Enable',async()=>{
  if(active){reset();return}
  const player=players[picker.selectedIndex];
  if(player.mediaKeys||player.srcObject||!player.currentSrc||player.readyState<1){
    say('Choose a loaded, unprotected media file.');return;
  }
  const url=new URL(player.currentSrc,location.href);
  if(url.protocol!=='data:'&&(url.origin==='null'||url.origin!==location.origin)&&!player.crossOrigin){
    say('This source lacks cross-origin audio access. Playback was left alone.');return;
  }
  toggle.disabled=picker.disabled=true;
  let graph=player[key],ctx;
  try{
    ctx=graph?.ctx||new Context();
    await ctx.resume();
    if(ui.signal.aborted){if(!graph)await ctx.close();return}
    if(!graph){
      const filters=bands.map((hz,i)=>{
        const filter=ctx.createBiquadFilter();
        filter.type=i===0?'lowshelf':i===bands.length-1?'highshelf':'peaking';
        filter.frequency.value=Math.min(hz,ctx.sampleRate*0.48);
        filter.Q.value=0.85;
        return filter;
      });
      filters.forEach((f,i)=>f.connect(filters[i+1]||ctx.destination));
      const source=ctx.createMediaElementSource(player);
      source.connect(ctx.destination);
      graph=player[key]={ctx,source,filters};
    }
    active=graph;
    sliders.forEach(el=>el.oninput());
    graph.source.disconnect();
    graph.source.connect(graph.filters[0]);
    toggle.textContent='Bypass';
    say('Equalizer enabled. Reduce gain if the audio distorts.');
  }catch{
    if(!graph&&ctx)await ctx.close();
    reset();say('Cannot connect this player. It may already use Web Audio.');
  }finally{toggle.disabled=picker.disabled=false}
});
clean(reset);reset();
