const ui=panel('copy-all-headings','Copy All Headings');
const lines=[],stack=[];
for(const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')){
  if(!h.getClientRects().length||getComputedStyle(h).visibility==='hidden'||h.closest('[aria-hidden=true]'))continue;
  const text=h.innerText?.trim().replace(/\s+/g,' ');
  if(!text)continue;
  const level=Number(h.getAttribute('aria-level')||h.tagName[1])||2;
  while(stack.length&&stack.at(-1)>=level)stack.pop();
  lines.push('  '.repeat(stack.length)+'- '+text.replace(/[\\[\]*_]/g,'\\$&'));
  stack.push(level);
}
if(!lines.length){ui.status.textContent='No visible headings found.';return}
const result=output(ui,lines.join('\n'),'Markdown outline');
result.field.rows=10;result.copy();
