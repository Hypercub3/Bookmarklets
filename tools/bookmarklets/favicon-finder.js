const ui=panel('favicon-finder','Favicon Finder');
const {results}=browse(ui,510);
const {save}=studio(ui);
node(ui.root,'style',[
  'article{display:grid;grid-template-columns:68px 1fr;gap:12px}article img{width:64px;height:64px;object-fit:contain;background:#f0f4fa;border-radius:10px}',
  '.results article button{width:auto;display:inline-block;margin-right:8px}a{color:#164ea6}small{display:block}'
].join(''));
const list=results(),icons=new Set(),manifests=new Set();
function add(src,kind,sizes){
  const key=kind+' '+src+' '+sizes;
  if(!src||icons.has(key))return;
  icons.add(key);
  const row=node(list,'article');
  const image=assetPreview(node(row,'div'),src,kind);
  const info=node(row,'div');
  node(info,'b',kind);
  const dimensions=node(info,'small',sizes?'Declared '+sizes:'Size unspecified');
  image.onload=()=>dimensions.textContent=(sizes?'Declared '+sizes+' · ':'')+image.naturalWidth+' × '+image.naturalHeight+' px';
  const link=node(info,'a',src.startsWith('data:')?'Embedded image':src);
  link.href=src;link.target='_blank';link.rel='noopener noreferrer';
  const controls=node(info,'div');
  button(controls,'Download',async()=>{
    try{
      const response=await fetch(src,{signal:ui.signal,referrerPolicy:'no-referrer',credentials:'omit'});
      if(!response.ok)throw Error();
      const blob=await response.blob();
      const ext={'image/png':'png','image/jpeg':'jpg','image/svg+xml':'svg','image/webp':'webp','image/gif':'gif','image/avif':'avif','image/x-icon':'ico','image/vnd.microsoft.icon':'ico'}[blob.type.split(';')[0]];
      if(!ext)throw Error();
      save(blob,'icon-'+image.naturalWidth+'.'+ext);
    }catch{ui.status.textContent='Download unavailable. Open the image link and use Save image as.'}
  });
}
for(const tag of document.querySelectorAll('link[rel][href]')){
  const rel=tag.rel.toLowerCase().split(/\s+/),url=assetURL(tag.getAttribute('href'));
  if(rel.includes('manifest')&&/^https?:/.test(url))manifests.add(url);
  if(rel.includes('icon'))add(url,'Favicon',tag.sizes.value);
  else if(rel.some(r=>/^apple-touch-icon(-precomposed)?$/.test(r)))add(url,'Apple touch icon',tag.sizes.value);
  else if(rel.includes('mask-icon'))add(url,'Mask icon',tag.sizes.value);
}
ui.status.textContent=icons.size?icons.size+' declared icon'+(icons.size===1?'':'s')+'.':'No icons declared in the page HTML.';
if(manifests.size){
  const load=button(ui.actions,'Load web app icons',async()=>{
    load.disabled=true;
    let failed=0;
    for(const url of manifests){
      try{
        const res=await fetch(url,{signal:ui.signal,referrerPolicy:'no-referrer',credentials:'omit'});
        if(!res.ok)throw Error();
        const data=await res.json();
        if(Array.isArray(data?.icons))for(const icon of data.icons){
          if(typeof icon?.src==='string')add(assetURL(icon.src,res.url),'Web app icon',typeof icon.sizes==='string'?icon.sizes:'');
        }
      }catch{failed++}
    }
    ui.status.textContent=icons.size+' icon'+(icons.size===1?'':'s')+' found.'+(failed?' Some manifests were unavailable.':'');
    load.disabled=false;
  });
}
