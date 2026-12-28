const ui=panel('image-gallery','Image Gallery');
ui.host.style.cssText+=';inset:0!important;display:grid!important;place-items:center!important;background:#071322dd!important';
ui.box.style.cssText='width:min(96vw,1150px);background:#111c2b;color:white';
ui.host.onclick=e=>{if(e.composedPath()[0]===ui.host)ui.close()};
browseImages(ui,[...new Map(images.map(img=>[source(img),img])).entries()],(view,[url,img])=>{
  const photo=preview(view,url,img.alt);
  photo.style.cssText='width:100%;height:65dvh;object-fit:contain';
  if(img.alt)node(view,'p',img.alt).style.cssText='max-height:7dvh;overflow:auto';
});
ui.box.querySelector('.close').focus();
