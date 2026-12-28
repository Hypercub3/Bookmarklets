const ui=panel('highlight-heatmap','Highlight Heatmap');
ui.host.style.setProperty('right','24px','important');
ui.box.style.width='min(235px,100vw - 40px)';
const rail=node(ui.root,'div');
rail.style.cssText='position:fixed;right:0;top:0;height:100dvh;width:16px;background:#64748b38';
function draw(){
  rail.replaceChildren();
  const all=marks();
  ui.status.textContent=all.length+' matches · Click a marker to jump.';
  const height=Math.max(document.documentElement.scrollHeight,innerHeight);
  for(const m of all){
    const pos=(m.first.getBoundingClientRect().top+scrollY)/height;
    const pin=button(rail,'',()=>jump(m));
    pin.title=m.term;pin.setAttribute('aria-label',m.term);
    pin.style.cssText='position:absolute;left:0;width:100%;height:7px;min-height:0;padding:0;border:1px solid #475569;border-radius:2px;top:'+Math.max(0,Math.min(innerHeight-7,pos*innerHeight))+'px;background:'+getComputedStyle(m.first).backgroundColor;
  }
}
window.addEventListener('resize',draw,{signal:ui.signal});
button(ui.actions,'Refresh',draw);draw();
