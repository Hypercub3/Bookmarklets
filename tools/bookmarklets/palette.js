function launch(items){
  const ui=panel('bookmarklet-launcher','Bookmarklet Launcher');
  const search=node(ui.body,'input');
  search.type='search';search.placeholder='Search tools or shortcuts';
  search.setAttribute('aria-label',search.placeholder);
  search.style.cssText='width:100%;padding:10px;margin:10px 0;border:1px solid #aabbd2;border-radius:8px;font:inherit';
  const list=node(ui.body,'div');
  function render(){
    list.replaceChildren();
    const q=search.value.toLowerCase().trim();
    for(const [name,url,alias=''] of items){
      if(!(name+' '+alias).toLowerCase().includes(q)||!/^javascript:/i.test(url))continue;
      const btn=button(list,name,()=>{
        ui.close();
        location.href=url;
      });
      btn.style.cssText='display:flex;justify-content:space-between;gap:6px;width:100%;margin:4px 0;text-align:left;overflow-wrap:anywhere';
      if(alias)node(btn,'kbd',alias);
    }
    ui.status.textContent=list.childElementCount?'Enter runs the first match · Esc closes':'No matching tools.';
  }
  search.oninput=render;
  ui.box.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape')ui.close();
    if(e.key==='Enter'&&e.target===search){e.preventDefault();list.firstChild?.click()}
  };
  render();search.focus();
}
