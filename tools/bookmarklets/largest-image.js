const ui=panel('largest-image','Largest Image');
const area=img=>img.naturalWidth*img.naturalHeight;
const largest=images.filter(area).sort((a,b)=>area(b)-area(a))[0];
if(!largest){ui.status.textContent='No loaded images found.';return}
const url=source(largest);
preview(ui.body,url,largest.alt);
node(ui.body,'p',largest.naturalWidth+' × '+largest.naturalHeight+' · largest loaded image');
address(ui.body,url);
if(!url.startsWith('data:'))window.open(url,'_blank','noopener,noreferrer');
