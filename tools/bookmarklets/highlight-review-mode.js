const ui=panel('highlight-review-mode','Highlight Review Mode');
browse(ui,380);
const items=marks().filter(m=>!m.first.dataset.hcHidden && m.first.getClientRects().length);
if (!items.length) {ui.status.textContent='No visible labeled highlights. Highlight a passage first, then run again.';return;}
const key='data-hc-quiz';
const style=node(document.head || document.documentElement,'style',
  'span['+key+'],span['+key+'] *{background-image:linear-gradient(#36465f,#36465f)!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;box-shadow:none!important;cursor:pointer!important;user-select:none!important}');
const owners=new Map();
const revealed=new Set();
let index=0;
function cover(item,hide) {
  for (const part of item.parts) {
    part.toggleAttribute(key,hide);
    owners.set(part,item);
  }
  if (hide) revealed.delete(item);
  else revealed.add(item);
}
function update() {
  toggle.textContent=revealed.has(items[index])?'Hide answer':'Reveal answer';
  ui.status.textContent='Passage '+(index+1)+' of '+items.length+' · '+revealed.size+' revealed';
}
function go(i) {
  index=(i+items.length)%items.length;
  jump(items[index]);
  update();
}
function flip(item) {
  index=items.indexOf(item);
  cover(item,revealed.has(item));
  update();
}
node(ui.body,'p','Tap a covered passage to reveal it. Tap again to hide it. Close to finish reviewing.');
const toggle=button(ui.actions,'Reveal answer',()=>{flip(items[index]);jump(items[index]);});
button(ui.actions,'Previous',()=>go(index-1));
button(ui.actions,'Next',()=>go(index+1));
for (const hide of [true,false]) button(ui.actions,hide?'Hide all':'Reveal all',()=>{
  for (const item of items) cover(item,hide);
  update();
});
for (const item of items) cover(item,true);
window.addEventListener('click',e=>{
  const item=owners.get(e.composedPath().find(el=>owners.has(el)));
  if (!item) return;
  e.preventDefault();e.stopImmediatePropagation();
  flip(item);
},{capture:true,signal:ui.signal});
// Clear Highlights or a removed passage should never leave orphaned masks.
const observer=new MutationObserver(()=>{
  if (items.some(m=>m.parts.some(el=>!el.isConnected))) ui.close();
});
observer.observe(document.body,{subtree:true,childList:true});
ui.signal.onabort=()=>{
  observer.disconnect();
  style.remove();
  for (const part of owners.keys()) part.removeAttribute(key);
};
update();
