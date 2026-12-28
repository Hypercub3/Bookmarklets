const ui=panel('image-inspector','Image Inspector');
browseImages(ui,images,(view,img)=>{
  const url=source(img), rect=img.getBoundingClientRect();
  const format=url.match(/^data:image\/([^;,]+)/i)?.[1]||new URL(url).pathname.match(/\.(jpe?g|webp|gif|avif|png|svg|bmp|ico|apng)$/i)?.[1];
  preview(view,url,img.alt);
  node(view,'p','Intrinsic: '+(img.naturalWidth?img.naturalWidth+' × '+img.naturalHeight:'not loaded'));
  node(view,'p','Displayed: '+Math.round(rect.width)+' × '+Math.round(rect.height)+' CSS px');
  node(view,'p','Format from URL: '+(format?.toUpperCase()||'unknown'));
  address(view,url);
  button(view,'Locate on page',()=>img.scrollIntoView({block:'center'}));
});
