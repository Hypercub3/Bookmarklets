const prior=document.getElementById('hc-selective-redaction');
if (prior) { prior.shadowRoot?.querySelector('.close')?.click(); return; }
const ui=panel('selective-redaction','Selective Redaction');
const {field}=browse(ui,360);
node(ui.body,'p','Visual masks only. Original content remains recoverable. Check the screenshot or print preview before sharing.');
node(ui.root,'style','@media print{section{display:none!important}}');
const picking=field('Click page elements to cover','checkbox');
const stack=[];
function mask(width,height,inline) {
  const cover=document.createElement('span');
  cover.setAttribute('aria-label','Covered');
  cover.setAttribute('role','img');
  cover.style.cssText='all:initial!important;box-sizing:border-box!important;display:'+(inline?'inline-block':'block')+'!important;vertical-align:middle!important;max-width:100%!important;width:'+width+'px!important;height:'+height+'px!important;background:#000!important;border-left:'+width+'px solid black!important;print-color-adjust:exact!important;overflow:hidden!important';
  return cover;
}
function update() {
  undo.disabled=restore.disabled=!stack.length;
  ui.status.textContent=stack.length+' masks · Close or press Escape to restore everything.';
}
function record(parts) {
  if (!parts.length) {ui.status.textContent='Select visible text on the page first.';return;}
  stack.push(parts);
  update();
}
function revert() {
  for (const {cover,original} of stack.pop().reverse()) cover.replaceWith(original);
  update();
}
function clear() {while (stack.length) revert();}
function coverText() {
  const selection=getSelection();
  if (!selection?.rangeCount || selection.isCollapsed || !document.body.contains(selection.anchorNode)) {
    ui.status.textContent='Select text on the page, then choose Cover selection.';return;
  }
  const range=selection.getRangeAt(0);
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const parts=[];
  for (let n;n=walker.nextNode();) {
    if (!range.intersectsNode(n) || n.parentElement.closest('script,style,select,textarea,svg,[hidden]')) continue;
    const start=range.startContainer===n?range.startOffset:0;
    const end=range.endContainer===n?range.endOffset:n.length;
    if (end<=start || !n.data.slice(start,end).trim()) continue;
    const slice=document.createRange();
    slice.setStart(n,start);slice.setEnd(n,end);
    const rects=[...slice.getClientRects()].filter(r=>r.width && r.height);
    if (rects.length) parts.push({n,start,end,rects});
  }
  selection.removeAllRanges();
  const changes=[];
  for (const {n,start,end,rects} of parts) {
    if (end<n.length) n.splitText(end);
    const original=start?n.splitText(start):n;
    const cover=document.createElement('span');
    cover.style.cssText='all:initial!important;display:inline!important';
    for (const r of rects) cover.append(mask(r.width,r.height,true));
    original.replaceWith(cover);
    changes.push({cover,original});
  }
  record(changes);
}
const apply=button(ui.actions,'Cover selection',coverText);
apply.onmousedown=e=>e.preventDefault();
const undo=button(ui.actions,'Undo',revert);
const restore=button(ui.actions,'Restore all',clear);
button(ui.actions,'Print',()=>window.print());
const hide=button(ui.actions,'Hide panel',()=>{
  picking.checked=false;
  ui.box.hidden=true;
});
hide.title='Run the bookmark again or press Escape to restore the page';
node(ui.body,'p','Hide the panel for a screenshot. Run again or press Escape to restore the page.');
const {signal}=ui;
window.addEventListener('click',e=>{
  if (!picking.checked || e.composedPath().includes(ui.host)) return;
  let el=e.target;
  if (el.ownerSVGElement) el=el.ownerSVGElement;
  if (!el || el===document.body || !document.body.contains(el) ||
      stack.some(group=>group.some(part=>part.cover.contains(el)))) return;
  e.preventDefault();e.stopImmediatePropagation();
  const r=el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const cover=mask(r.width,r.height,getComputedStyle(el).display.startsWith('inline'));
  el.replaceWith(cover);
  record([{cover,original:el}]);
},{capture:true,signal});
window.addEventListener('keydown',e=>{if(e.key==='Escape') ui.close();},{signal,capture:true});
signal.onabort=clear;
update();
if (getSelection()?.toString().trim()) coverText();
