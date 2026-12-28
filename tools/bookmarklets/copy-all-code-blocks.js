const ui=panel('copy-all-code-blocks','Copy All Code Blocks');
const blocks=[];
for(const el of document.querySelectorAll('pre,code')){
  if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden'||el.parentElement.closest('pre,code'))continue;
  if(el.localName==='code'&&!['block','flex','grid'].includes(getComputedStyle(el).display))continue;
  const text=el.innerText;
  if(!text.trim())continue;
  const info=(el.className+' '+(el.querySelector('code')?.className||'')).match(/(?:lang|language)-([\w+#.-]+)/)?.[1]||'';
  const fence=String.fromCharCode(96).repeat(Math.max(3,...(text.match(/\x60+/g)||[]).map(s=>s.length+1)));
  blocks.push(fence+info+'\n'+text.replace(/\n$/,'')+'\n'+fence);
}
if(!blocks.length){ui.status.textContent='No visible code blocks found.';return}
const result=output(ui,blocks.join('\n\n'),'Fenced code blocks');
result.field.rows=10;result.copy();
