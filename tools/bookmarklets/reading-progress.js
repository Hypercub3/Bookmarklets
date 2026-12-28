const ui=panel('reading-progress','Reading Progress');
ui.box.style.cssText='width:auto;padding:3px 7px;border-radius:10px';
ui.body.hidden=ui.status.hidden=ui.actions.hidden=true;
const value=ui.box.querySelector('strong');
const track=node(ui.root,'div');
track.style.cssText='position:fixed;top:0;left:0;right:0;height:5px;background:#94a3b866;pointer-events:none';
const bar=node(track,'div');
bar.style.cssText='height:100%;background:#2563eb';
function update(){
  const max=document.scrollingElement.scrollHeight-innerHeight;
  const percent=max>0?Math.min(100,Math.max(0,Math.round(scrollY/max*100))):100;
  value.textContent=bar.style.width=percent+'%';
}
for(const event of ['scroll','resize'])window.addEventListener(event,update,{passive:true,signal:ui.signal});
const observer=new ResizeObserver(update);
observer.observe(document.body);
ui.signal.onabort=()=>observer.disconnect();
update();
