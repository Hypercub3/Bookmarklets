function toolimagedetails(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  if(!mode)return pick((el,area)=>{
   view(area,el);
   node(area,'p',name(el)+' · '+size(el)+' · displayed '+el.width+' × '+el.height);
   node(area,'p','Alt text — '+(el.getAttribute('alt')??'Missing'));
   node(area,'p',src(el).slice(0,400));act('Copy URL',()=>copy(src(el)));
   act('Read file details',async()=>{
   const r=await fetch(src(el),{signal,referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error('File unavailable.');
   const blob=await r.blob();
   node(area,'p',(blob.type||'Unknown type')+' · '+blob.size+' bytes · Modified '+(r.headers.get('last-modified')||'unknown'))
   })
  });
  const layer=node(ui.root,'div');layer.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:-1';
  function draw(){
   layer.replaceChildren();
   for(const el of all){
   const r=el.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.right<0||r.left>innerWidth||r.top>innerHeight)continue;
   const text=mode===1?size(el):!el.hasAttribute('alt')?'Missing alt':el.alt||'Empty alt';
   node(layer,'span',text).style.cssText='position:absolute;background:#10233cee;color:white;font:13px system-ui;padding:3px;max-width:260px;overflow-wrap:anywhere;top:'+Math.max(0,r.top)+'px;left:'+Math.max(0,r.left)+'px'
   }
   say(layer.childElementCount+' images in view.')
  }
  interval(draw,350)
}
