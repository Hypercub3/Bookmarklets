const ui=workbench('bookmarklet-decoder','Bookmarklet Decoder');
const field=ui.field('Bookmarklet URL',ui.selection);
ui.action('Decode',()=>{out.value='';out.value=decode(field.value);ui.status.textContent=out.value.length+' characters. Nothing was run.'});
const out=result(ui,'Decoded JavaScript');
field.oninput=()=>out.value='';
