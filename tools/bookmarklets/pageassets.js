function assetURL(value,base=document.baseURI){
  if(!value?.trim())return '';
  try{
    const u=new URL(value,base);
    if((/^https?:$/.test(u.protocol)&&!u.username&&!u.password)||/^data:image\//i.test(u.href))return u.href;
  }catch{}
  return '';
}
function assetPreview(parent,url,description){
  const img=node(parent,'img');
  img.alt=description;
  img.referrerPolicy='no-referrer';
  img.onerror=()=>{img.hidden=true;node(parent,'small','Image unavailable.')};
  img.src=url;
  return img;
}
