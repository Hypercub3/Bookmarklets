const ui=workbench('bookmarklet-maker','Bookmarklet Maker');
const field=ui.field('JavaScript',ui.selection,7);
ui.action('Make bookmarklet',()=>{out.value=bookmark(field.value);ui.status.textContent=out.value.length+' characters. Review before installing.'});
const out=result(ui,'Bookmarklet URL');
field.oninput=()=>out.value='';
