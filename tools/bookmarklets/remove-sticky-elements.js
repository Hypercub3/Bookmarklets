const ui=panel('remove-sticky-elements','Remove Sticky Elements');
const saved=new Map();
function scan(){
  const candidates=[...document.body.querySelectorAll('*')].filter(el=>
    !saved.has(el)&&!el.closest('dialog[open],[role=dialog],[aria-modal=true]')&&
    el.getClientRects().length&&['fixed','sticky','-webkit-sticky'].includes(getComputedStyle(el).position));
  for(const el of candidates){
    saved.set(el,[el.style.display,el.style.getPropertyPriority('display')]);
    el.style.setProperty('display','none','important');
  }
  ui.status.textContent=saved.size+' fixed or sticky elements hidden. Close to restore.';
}
button(ui.actions,'Scan again',scan);
ui.signal.onabort=()=>{
  for(const [el,[value,priority]] of saved)el.style.setProperty('display',value,priority);
};
scan();
