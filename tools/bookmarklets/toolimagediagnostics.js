function toolimagediagnostics(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  function show(el){
   const row=node(body,'article');node(row,'small',src(el).slice(0,150));
   act('Locate '+name(el),()=>{el.scrollIntoView({block:'center'});el.animate([{outline:'5px solid orange'},{outline:'5px solid transparent'}],2200)},row)
  }
  if(mode){
   const broken=all.filter(el=>el.complete&&!el.naturalWidth);broken.forEach(show);say(broken.length+' failed images.')
  }else{
   const urls=new Map(),groups=new Map();let skipped=0;
   for(const el of all){if(!urls.has(src(el)))urls.set(src(el),[]);urls.get(src(el)).push(el)}
   async function scan(){
   for(const [url,els] of urls){
   if(signal.aborted)return;
   let key=url;
   try{const el=els[0];key=size(el)+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels(el)))).join('-')}catch{skipped++}
   if(!groups.has(key))groups.set(key,[]);groups.get(key).push(...els)
   }
   let count=0;
   for(const els of groups.values())if(els.length>1){node(body,'strong','Group '+(++count)+' · '+els.length+' copies');els.forEach(show)}
   say(count+' duplicate groups. '+skipped+' sources checked by URL only.')
   }
   say('Checking images…');scan()
  }
}
