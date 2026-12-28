const ui=panel('focus-on-highlights','Focus on Highlights');
const all=marks();
if(!all.length){ui.status.textContent='Highlight some text first.';return}
const matched=new Set(all.flatMap(m=>m.parts.map(el=>el.closest('p'))).filter(Boolean));
if(!matched.size){ui.status.textContent='No highlighted paragraphs found.';return}
const other=[...document.querySelectorAll('p')].filter(p=>!matched.has(p));
const saved=other.map(el=>[el,el.style.cssText]);
function apply(hide){
  for(const [el,style] of saved){el.style.cssText=style;el.style.setProperty(hide?'display':'opacity',hide?'none':'.16','important')}
}
ui.status.textContent=matched.size+' highlighted paragraphs. Close to restore.';
button(ui.actions,'Dim others',()=>apply(false));
button(ui.actions,'Hide others',()=>apply(true));
ui.signal.onabort=()=>{for(const [el,style] of saved)el.style.cssText=style};
apply(false);
