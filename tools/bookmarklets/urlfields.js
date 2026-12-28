function addressPanel(id,title){
  const ui=panel(id,title);
  node(ui.root,'style','input,select{width:100%;padding:8px;margin:4px 0 8px;border:1px solid #b7c5d6;border-radius:6px;font:14px system-ui}');
  const result=output(ui,location.href,'Preview');
  const fields=document.createElement('div');
  ui.body.prepend(fields);
  const go=button(ui.actions,'Go',()=>location.assign(result.field.value));
  function show(url){
    result.field.value=url;
    ui.status.textContent=url?'Review the destination before choosing Go.':'Enter a valid web address.';
    go.disabled=ui.actions.firstChild.disabled=!url;
  }
  return {ui,fields,show};
}
