const ui=panel('clean-text','Copy Clean Text · Remove hyphenation');
const {field}=browse(ui,445);
const source=node(node(ui.body,'label','Selected or pasted text'),'textarea');
source.rows=4;source.value=getSelection()?.toString()||'';
const lower=field('Only rejoin before lowercase letters','checkbox');
lower.checked=true;
const result=output(ui,'','Cleaned text');result.field.rows=6;result.field.readOnly=false;
function clean(){
  const text=source.value.replace(/[\u200b\u2060\ufeff]/g,'').replace(/\r\n?|\u2028/g,'\n').replace(/\u2029/g,'\n\n');
  const pattern=lower.checked?/(\p{L})[-‐\u00ad][ \t]*\n[ \t]*(?=\p{Ll})/gu:/(\p{L})[-‐\u00ad][ \t]*\n[ \t]*(?=\p{L})/gu;
  let count=0;
  result.field.value=text.replace(pattern,(_,letter)=>{count++;return letter}).replaceAll('\u00ad','').trim();
  ui.actions.firstChild.disabled=!result.field.value;
  ui.status.textContent=count+' line-end hyphens removed. Check compounds before copying.';
}
source.oninput=lower.onchange=clean;
result.field.oninput=()=>{ui.actions.firstChild.disabled=!result.field.value.trim()};
clean();
if(result.field.value)result.copy();
