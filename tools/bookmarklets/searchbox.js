function queryPanel(id,title){
  const selected=getSelection()?.toString().trim();
  const ui=panel(id,title);
  const field=node(node(ui.body,'label','Search terms'),'textarea');
  field.value=selected||'';
  if(!selected)field.focus();
  function run(build){
    const q=field.value.trim().replace(/\s+/g,' ');
    if(!q){ui.status.textContent='Enter search terms.';return}
    for(const url of build(q))window.open(url,'_blank','noopener,noreferrer');
  }
  return {ui,run};
}
