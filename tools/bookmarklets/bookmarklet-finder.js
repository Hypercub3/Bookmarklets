const links=linksOnPage();
const ui=workbench('bookmarklet-finder','Bookmarklet Finder');
ui.status.textContent=links.length+' bookmarklet links found. Expand to inspect without running.';
for(const [name,url] of links){
  const row=node(ui.body,'details');
  node(row,'summary',name).style.cssText='padding:8px;cursor:pointer;overflow-wrap:anywhere';
  const field=node(row,'textarea');field.readOnly=true;field.value=url;
  field.setAttribute('aria-label',name+' URL');
  button(row,'Copy URL',async()=>{
    try{await navigator.clipboard.writeText(url);ui.status.textContent='Copied.'}
    catch{field.select();ui.status.textContent='Copy the selected URL manually.'}
  });
}
