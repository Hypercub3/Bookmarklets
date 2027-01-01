const ui=panel('page-checklist','Page Checklist');
const {field}=browse(ui);
const lists=[...document.querySelectorAll('ul,ol')].filter(el=>el.getClientRects().length && el.querySelector('li'));
if (!lists.length) { ui.status.textContent='No visible bulleted or numbered lists found.'; return; }
const picker=field('List','select');
lists.forEach((el,i)=>node(picker,'option',(i+1)+' · '+el.innerText.trim().slice(0,65)));
const selected=getSelection()?.anchorNode;
picker.selectedIndex=Math.max(0,lists.findIndex(el=>el.contains(selected)));
const progress=node(ui.body,'progress');
progress.style.cssText='width:100%;height:18px';
progress.setAttribute('aria-label','Checklist progress');
const save=field('Remember on this site','checkbox');
const storage=pageStore(ui);
save.disabled=!storage;
let states=storage?.saved;
if (!states || typeof states!=='object' || Array.isArray(states)) states={};
const session=new Map();
let checks=[],key;
function clear() {
  for (const check of checks) check.remove();
  checks=[];
}
function update(write) {
  const done=checks.map(c=>c.checked);
  progress.max=checks.length || 1;
  progress.value=done.filter(Boolean).length;
  ui.status.textContent=progress.value+' of '+checks.length+' complete.'+(storage?'':' Storage unavailable.');
  if (write) session.set(key,done);
  if (storage && write) {
    if (save.checked) states[key]=done;
    else delete states[key];
    storage.write(Object.keys(states).length?states:null);
  }
}
function display() {
  clear();
  const list=lists[picker.selectedIndex];
  const items=[...list.querySelectorAll('li')].filter(li=>li.getClientRects().length);
  let hash=0;
  for (const char of list.innerText) hash=(Math.imul(31,hash)+char.charCodeAt(0))|0;
  key=picker.selectedIndex+'-'+hash;
  save.checked=Array.isArray(states[key]);
  const current=session.get(key) || states[key];
  items.forEach((li,i)=>{
    const c=document.createElement('input');
    c.type='checkbox';
    c.style.cssText='all:revert!important;display:inline-block!important;width:18px!important;height:18px!important;margin:0 8px 0 0!important;vertical-align:middle!important;accent-color:#175bb8!important';
    c.checked=!!current?.[i];
    c.setAttribute('aria-label',li.innerText.trim().slice(0,100) || 'Item '+(i+1));
    c.onclick=e=>e.stopPropagation();
    c.onchange=()=>update(true);
    li.prepend(c);
    checks.push(c);
  });
  update(false);
}
picker.onchange=()=>{display();lists[picker.selectedIndex].scrollIntoView({block:'center'});};
save.onchange=()=>update(true);
button(ui.actions,'Show list',()=>lists[picker.selectedIndex].scrollIntoView({block:'center'}));
button(ui.actions,'Reset',()=>{for (const c of checks) c.checked=false;update(true);});
ui.signal.onabort=clear;
display();
