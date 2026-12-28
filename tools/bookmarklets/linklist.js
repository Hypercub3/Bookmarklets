function linkList(id,title,items){
  const ui=panel(id,title);
  const search=node(ui.body,'input');
  search.type='search';
  search.placeholder='Filter by title or URL';
  search.setAttribute('aria-label',search.placeholder);
  search.style.cssText='width:100%;padding:9px;margin:10px 0';
  const tools=node(ui.body,'header'), list=node(ui.body,'div');
  list.style.cssText='max-height:40dvh;overflow:auto';
  const unique=new Map();
  for(const [url,label] of items) if(/^https?:\/\//i.test(url)&&!unique.has(url)) unique.set(url,label);
  const rows=Array.from(unique,([url,label])=>{
    const row=node(list,'div'), line=node(row,'label'), check=node(line,'input');
    row.style.cssText='padding:8px 0;overflow-wrap:anywhere;border-bottom:1px solid #ddd';
    check.type='checkbox';
    check.checked=true;
    check.onchange=update;
    line.append(label||new URL(url).hostname);
    const a=node(row,'a',url);
    a.style.display='block';
    a.target='_blank';
    a.rel='noopener noreferrer';
    a.href=url;
    return {url,row,check,text:(label+' '+url).toLowerCase()};
  });
  const selected=()=>rows.filter(r=>!r.row.hidden&&r.check.checked).map(r=>r.url);
  const data=()=>selected().join('\n');
  const copy=button(ui.actions,'Copy URLs',async()=>{
    const text=data();
    try{await navigator.clipboard.writeText(text);ui.status.textContent='Copied.'}
    catch{prompt('Copy these URLs',text)}
  });
  const save=button(ui.actions,'Save TXT',()=>{
    const a=document.createElement('a');
    a.download=id+'.txt';
    a.href=URL.createObjectURL(new Blob([data()],{type:'text/plain'}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  });
  for(const [name,on] of [['Select shown',true],['Clear shown',false]]) button(tools,name,()=>{
    for(const r of rows) if(!r.row.hidden) r.check.checked=on;
    update();
  });
  function update(){
    const n=selected().length;
    copy.disabled=save.disabled=!n;
    ui.status.textContent=rows.length?n+' selected of '+rows.filter(r=>!r.row.hidden).length+' shown.':'No matching links found.';
  }
  search.oninput=()=>{
    for(const r of rows) r.row.hidden=!r.text.includes(search.value.trim().toLowerCase());
    update();
  };
  update();
}
