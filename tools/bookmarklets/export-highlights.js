const ui=panel('export-highlights','Export Highlights');
const select=node(node(ui.body,'label','Format '),'select');
for(const name of ['Markdown','HTML','JSON','Plain text'])node(select,'option',name);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
ui.status.textContent=marks().length+' highlights in page order.';
button(ui.actions,'Download',()=>{
  const items=marks().map(m=>({term:m.term,text:m.parts.map(el=>el.textContent).join(''),color:getComputedStyle(m.first).backgroundColor}));
  if(!items.length){ui.status.textContent='No labeled highlights found.';return}
  const title=document.title,url=location.href;
  const i=select.selectedIndex;
  const content=[
    ()=>['# '+title,url,...items.map(m=>'> '+m.text.replace(/\n/g,'\n> '))].join('\n\n'),
    ()=>'<!doctype html><meta charset="utf-8"><title>'+esc(title)+'</title><h1>'+esc(title)+'</h1><p>'+esc(url)+'</p>'+items.map(m=>'<blockquote>'+esc(m.text)+'</blockquote>').join(''),
    ()=>JSON.stringify({title,url,items},null,2),
    ()=>[title,url,...items.map(m=>m.text)].join('\n\n')
  ][i]();
  const a=document.createElement('a');
  a.download='highlights.'+['md','html','json','txt'][i];
  a.href=URL.createObjectURL(new Blob([content],{type:['text/markdown','text/html','application/json','text/plain'][i]+';charset=utf-8'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
});
