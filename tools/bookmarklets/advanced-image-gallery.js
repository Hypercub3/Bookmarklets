function tooladvancedimagegallery(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  const rows=loaded.map(el=>{
   const w=el.naturalWidth,h=el.naturalHeight;
   return {el,w,h,area:w*h,shape:w===h?'Square':w>h?'Landscape':'Portrait',format:(src(el).match(/^data:image\/([^;,]+)/i)?.[1]||new URL(src(el)).pathname.match(/\.([a-z0-9]{2,5})$/i)?.[1]||'unknown').toUpperCase(),bytes:performance.getEntriesByName(src(el)).at(-1)?.encodedBodySize||0}
  });
  const shape=choose('Shape',['All','Landscape','Portrait','Square'],draw),fmt=choose('Format',['All',...new Set(rows.map(r=>r.format))],draw),sort=choose('Largest first',['Resolution','Bytes','Aspect ratio','Format'],draw);
  const min=field('Minimum width',0,0,100000),bytes=field('Minimum KB',0,0,1000000);
  min.oninput=bytes.oninput=draw;
  const preview=node(body,'div'),grid=node(body,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
  function draw(){
   preview.replaceChildren();grid.replaceChildren();
   const matches=rows.filter(r=>(!shape.selectedIndex||shape.value===r.shape)&&(!fmt.selectedIndex||fmt.value===r.format)&&r.w>=min.value&&r.bytes>=bytes.value*1024);
   matches.sort((a,b)=>[b.area-a.area,b.bytes-a.bytes,b.w/b.h-a.w/a.h,a.format.localeCompare(b.format)][sort.selectedIndex]);
   for(const r of matches){
   const btn=act(size(r.el)+' · '+r.format+' · '+(r.bytes?Math.ceil(r.bytes/1024)+' KB':'? KB'),()=>{preview.replaceChildren();view(preview,r.el);preview.scrollIntoView({block:'nearest'})},grid);
   view(btn,r.el).style.height='95px'
   }
   say(matches.length+' matches.')
  }
  draw()
}
tooladvancedimagegallery(panel("advanced-image-gallery","Advanced Image Gallery"),0);
