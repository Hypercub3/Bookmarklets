function toolvideosleeptimer(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const minutes=field('Minutes',15,.01,1440,.01);
  let until;
  act('Start',()=>{if(!+minutes.value||!minutes.checkValidity())return say('Enter 0.01 to 1440 minutes.');until=Date.now()+minutes.value*60000;tick()});
  act('Cancel',()=>{until=0;say('Cancelled.')});
  function tick(){
   if(!until)return;
   if(Date.now()>=until){v.pause();until=0;say('Paused.')}
   else say('Pausing in '+clock(Math.ceil((until-Date.now())/1000)))
  }
  interval(tick,200)
}
videoPanel("video-sleep-timer","Video Sleep Timer",(ui,v)=>toolvideosleeptimer(ui,0,v));
