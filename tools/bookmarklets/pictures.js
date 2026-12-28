const source=img=>img.currentSrc||img.src;
const images=[...document.images].filter(img=>/^(https?:|blob:|data:image\/)/i.test(source(img)));
function browseImages(ui,items,render){
  if(!items.length){ui.status.textContent='No matching images found.';return}
  let i=0;
  const view=node(ui.body,'div');
  const bar=node(ui.body,'header');
  function show(step){
    i=(i+step+items.length)%items.length;
    view.replaceChildren();
    counter.textContent=(i+1)+' / '+items.length;
    render(view,items[i]);
  }
  button(bar,'Previous',()=>show(-1)).disabled=items.length===1;
  const counter=node(bar,'span');
  button(bar,'Next',()=>show(1)).disabled=items.length===1;
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape')ui.close();
    if(['ArrowLeft','ArrowRight'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();show(e.key==='ArrowLeft'?-1:1);
    }
  },{signal:ui.signal});
  show(0);
}
function preview(view,url,alt=''){
  const img=node(view,'img');
  img.style.cssText='display:block;width:100%;height:24dvh;object-fit:contain;margin:10px auto;background:#eef2f6';
  img.alt=alt||'Image preview';
  img.referrerPolicy='no-referrer';
  img.src=url;
  return img;
}
function address(view,url){
  const a=node(view,'a','Open image ↗');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  if(url.startsWith('data:')){a.textContent='Save embedded image';a.download='image'}
  const field=node(view,'textarea');
  field.readOnly=true;field.value=url;field.setAttribute('aria-label','Image URL');
  field.onfocus=()=>field.select();
}
