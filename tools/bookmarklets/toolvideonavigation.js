function toolvideonavigation(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const n=field(mode?'Seconds':'Frames per second',mode?10:30,.01,1000,.01);
  for(const dir of [-1,1])act(dir<0?'Back':'Forward',()=>{
   if(!n.checkValidity()||!+n.value)return say('Enter a valid interval.');
   if(!mode)v.pause();
   v.currentTime=Math.max(0,Math.min(v.duration||Infinity,v.currentTime+dir*(mode?+n.value:1/n.value)))
  });
  interval(()=>say(v.currentTime.toFixed(3)+' s'+(mode?'':' · approximate stepping')))
}
