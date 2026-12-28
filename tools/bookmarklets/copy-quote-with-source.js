const quote=getSelection()?.toString().trim();
const ui=panel('copy-quote-with-source','Copy Quote with Source');
if(!quote){ui.status.textContent='Select a passage first.';return}
const result=output(ui,'“'+quote+'”\n\n— '+[authors,pageTitle,published].filter(Boolean).join(', ')+'\n'+location.href,'Attributed quotation');
result.field.rows=8;result.copy();
