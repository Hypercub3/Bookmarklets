function toolvideobookmarks(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const source=v.currentSrc||v.src;
  const key='hc-video-'+mode+location.href+'|'+(/^https?:/.test(source)?source:[...document.querySelectorAll('video')].indexOf(v));
  let list=[],active;
  try{const data=JSON.parse(localStorage.getItem(key));if(Array.isArray(data))list=data.filter(p=>Number.isFinite(p?.start)&&typeof p.label==='string'&&(!mode||p.end>p.start))}catch{}
  const label=field('Name','',null,null,1,'text');
  const start=mode&&field('Start',v.currentTime,0,1e9,.01),end=mode&&field('End',Math.min(v.duration||Infinity,v.currentTime+5),0,1e9,.01);
  if(mode){
   act('Set start',()=>start.value=v.currentTime,body);act('Set end',()=>end.value=v.currentTime,body);
   act('Stop loop',()=>{active=null;say('Loop off.')});
   interval(()=>{if(active&&(v.currentTime>=active.end||v.currentTime<active.start-.1)){const resume=v.ended;v.currentTime=active.start;if(resume)v.play().catch(()=>{})}},60)
  }
  const area=node(body,'div');
  function persist(){
   try{localStorage.setItem(key,JSON.stringify(list));say('Saved for this video.')}catch{say('Storage unavailable. Changes are temporary.')}
   draw()
  }
  function draw(){
   area.replaceChildren();
   for(const p of list){
   const row=node(area,'article');
   act(p.label+' · '+clock(p.start)+(mode?' – '+clock(p.end):''),async()=>{
   v.currentTime=p.start;if(mode){active=p;say('Looping '+p.label);await v.play()}
   },row);
   act('Remove',()=>{if(active===p)active=null;list=list.filter(item=>item!==p);persist()},row)
   }
  }
  act('Save',()=>{
   const a=mode?+start.value:v.currentTime,b=mode?+end.value:0;
   if(mode&&(!(a>=0&&b>a)||b>v.duration+.001))return say('Choose an end after the start within this video.');
   list.push({label:label.value.trim()||(mode?'Loop':'Bookmark'),start:a,end:b});persist()
  });
  draw()
}
