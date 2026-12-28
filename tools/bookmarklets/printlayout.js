function printLayout(id,title,css){
  const ui=panel(id,title);
  const style=node(document.head,'style','@media print{#hc-'+id+'{display:none!important}'+css+'}');
  node(ui.root,'style','@media print{section{display:none!important}}');
  ui.signal.addEventListener('abort',()=>style.remove());
  button(ui.actions,'Print / Save PDF',()=>window.print());
  window.addEventListener('afterprint',ui.close,{signal:ui.signal});
  return ui;
}
