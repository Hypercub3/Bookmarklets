const ui=panel('restore-scrolling','Restore Scrolling');
const html=document.documentElement,body=document.body;
const saved=[];
function set(el,key,value){
  saved.push([el,key,el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]);
  el.style.setProperty(key,value,'important');
}
const fixed=getComputedStyle(body).position==='fixed';
const top=fixed?Math.max(0,-body.getBoundingClientRect().top):scrollY;
for(const el of [html,body]){
  set(el,'overflow-y',el===html?'auto':'visible');
  set(el,'touch-action','auto');
  set(el,'scroll-snap-type','none');
  if(getComputedStyle(el).position==='fixed')set(el,'position','static');
  set(el,'height','auto');set(el,'max-height','none');
}
if(fixed)window.scrollTo({top,behavior:'instant'});
ui.status.textContent='Page scrolling enabled. Close to restore the original styles.';
ui.signal.onabort=()=>{
  for(const [el,key,value,priority] of saved.reverse())el.style.setProperty(key,value,priority);
};
