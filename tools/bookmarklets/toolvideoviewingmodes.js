function toolvideoviewingmodes(ui,mode,v){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  if(!mode)temporary(v)({position:'fixed',inset:'0',margin:'auto',width:'96vw',height:'92vh','max-width':'none','max-height':'none','object-fit':'contain',background:'black','box-shadow':'0 0 0 110vmax #000e','z-index':'2147483646'});
  else if(mode===2)temporary(v)({opacity:'0'});
  else{
   const shade=node(ui.root,'div');clean(()=>shade.remove());
   const level=range('Darkness',85,0,100,draw);
   function draw(){const r=v.getBoundingClientRect();shade.style.cssText='position:fixed;pointer-events:none;z-index:-1;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;box-shadow:0 0 0 110vmax rgba(0,0,0,'+level.value/100+')'}
   interval(draw,100)
  }
}
