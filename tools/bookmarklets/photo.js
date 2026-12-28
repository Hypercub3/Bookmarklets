function photos(ui){
  const {body,choose,say,listen,clean}=ui;
  const src=el=>el.currentSrc||el.src;
  const all=[...document.images].filter(el=>/^(https?:|blob:|data:image\/)/i.test(src(el)));
  const loaded=all.filter(el=>el.complete&&el.naturalWidth);
  const name=el=>src(el).startsWith('data:')?'Embedded image':new URL(src(el)).pathname.split('/').pop().slice(0,70)||'Image';
  const size=el=>el.naturalWidth+' × '+el.naturalHeight;
  const labels=loaded.map((el,i)=>(i+1)+' · '+size(el)+' · '+name(el));
  const view=(parent,el)=>{
    const image=node(parent,'img');
    image.alt=el.alt||name(el);image.referrerPolicy='no-referrer';image.src=src(el);
    image.style.cssText='display:block;width:100%;height:32dvh;object-fit:contain';
    return image;
  };
  function canvas(w,h){
    if(!(w>0&&h>0)||w*h>24000000||Math.max(w,h)>16384)throw Error('Choose dimensions up to 24 megapixels and 16,384 pixels per side.');
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function pixels(el,w=el.naturalWidth,h=el.naturalHeight){
    const c=canvas(w,h),ctx=c.getContext('2d');ctx.drawImage(el,0,0,w,h);
    return ctx.getImageData(0,0,w,h).data;
  }
  function pick(setup){
    if(!loaded.length){say('No loaded page images. Scroll to load images and try again.');return}
    const selector=choose('Image',labels,render);
    const area=node(body,'div');
    let undo;
    function render(){
      undo?.();undo=null;area.replaceChildren();ui.actions.replaceChildren();say('');
      try{undo=setup(loaded[selector.selectedIndex],area)}
      catch(e){say(e.name==='SecurityError'?'Pixel access blocked for this image. Try a different image.':e.message)}
    }
    clean(()=>undo?.());render();
  }
  return {src,all,loaded,name,size,labels,view,canvas,pixels,pick};
}
