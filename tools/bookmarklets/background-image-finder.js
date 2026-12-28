const ui=panel('background-image-finder','Background Image Finder');
const found=new Map();
for(const el of document.body.querySelectorAll('*').values()){
  inspect(el);
}
inspect(document.body);inspect(document.documentElement);
function inspect(el){
  for(const pseudo of [null,'::before','::after']){
    const css=getComputedStyle(el,pseudo).backgroundImage;
    if(!css||css==='none')continue;
    for(const [,url] of css.matchAll(/url\("([^"]+)"\)/gi)){
      if(/^(https?:|blob:|data:image\/)/i.test(url)&&!found.has(url))found.set(url,{el,pseudo});
    }
  }
}
browseImages(ui,[...found],(view,[url,{el,pseudo}])=>{
  preview(view,url);
  node(view,'p',el.localName+(el.id?'#'+el.id:'')+(pseudo||''));
  address(view,url);
  button(view,'Locate on page',()=>el.scrollIntoView({block:'center'}));
});
