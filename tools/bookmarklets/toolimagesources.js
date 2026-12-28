function toolimagesources(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const {src,all,loaded,name,size,labels,view,canvas,pixels,pick}=photos(ui);
  if(mode){
   const urls=new Set();
   say('Click page images to collect URLs.');
   document.addEventListener('click',e=>{
   const el=e.target.closest?.('img');if(!el||!all.includes(el))return;
   e.preventDefault();e.stopImmediatePropagation();urls.add(src(el));say(urls.size+' selected.');
   },{signal,capture:true});
   act('Copy URLs',()=>urls.size?copy([...urls].join('\n')):say('Select an image first.'))
  }else pick((el,area)=>{
   const seen=new Set();
   function link(value,label){
   if(!value)return;
   try{
   const url=new URL(value,document.baseURI);if(!/^https?:$/.test(url.protocol)||seen.has(url.href))return;
   seen.add(url.href);
   const a=node(node(area,'article'),'a',label+' · '+url.pathname.slice(-75));a.href=url.href;a.target='_blank';a.rel='noopener noreferrer'
   }catch{}
   }
   link(el.currentSrc,'Current');link(el.src,'Default');link(el.closest('a')?.href,'Linked destination');
   for(const s of [el,...el.closest('picture')?.querySelectorAll('source')||[]]){
   for(const part of s.srcset.split(/,\s*(?=[^,]+(?:\s+[\d.]+[wx])?(?:,|$))/)){
   const [url,d]=part.trim().split(/\s+/);link(url,d||'Candidate')
   }
   }
   if(!seen.size)say('No web links declared.')
  })
}
