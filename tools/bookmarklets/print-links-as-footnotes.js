const token='hc-print-'+Math.random().toString(36).slice(2);
const ui=printLayout('print-links-as-footnotes','Print Links as Footnotes',
  'body a[href]::after{content:none!important}body sup.'+token+'{display:inline!important;font:9pt system-ui!important;vertical-align:super}body div.'+token+'{display:block!important;overflow-wrap:anywhere;font:10pt/1.5 system-ui!important;color:#111!important}.'+token+' li{break-inside:avoid}');
const hidden=node(document.head,'style','@media screen{.'+token+'{display:none!important}}');
const links=new Map(),markers=[];
const notes=node(document.body,'div');notes.className=token;
node(notes,'h2','Link destinations');
const list=node(notes,'ol');
for(const a of document.querySelectorAll('a[href]')){
  if(!/^https?:$/.test(a.protocol)||!a.getClientRects().length||a.getAttribute('href').trim().startsWith('#')||a.username||a.password)continue;
  if(!links.has(a.href)){
    links.set(a.href,links.size+1);
    node(list,'li',a.href);
  }
  const mark=document.createElement('sup');
  mark.className=token;mark.textContent='['+links.get(a.href)+']';
  a.after(mark);markers.push(mark);
}
ui.status.textContent=links.size+' unique web addresses. Check the preview for private URLs before sharing.';
if(!links.size){notes.remove();ui.actions.firstChild.disabled=true}
ui.signal.addEventListener('abort',()=>{hidden.remove();notes.remove();for(const m of markers)m.remove()});
