const original=getSelection()?.toString().trim() || '';
const ui=panel('repair-line-breaks','Repair Line Breaks');
const {field}=browse(ui,440);
const source=node(node(ui.body,'label','Selected or pasted text'),'textarea');
source.rows=5;
source.value=original;
const hyphens=field('Join words split by line-end hyphens','checkbox');
const bullets=field('Keep list items on separate lines','checkbox');
bullets.checked=true;
node(ui.body,'strong','Repaired text');
const result=output(ui,'','Repaired text');
result.field.rows=6;
result.field.readOnly=false;
function repair() {
  const lines=source.value.replace(/\r\n?|\u2028/g,'\n').replace(/\u2029/g,'\n\n').split('\n');
  let text='',paragraph=false;
  for (const raw of lines) {
    const next=raw.trim();
    if (!next) {paragraph=true;continue;}
    if (!text) text=next;
    else if (paragraph) text+='\n\n'+next;
    else if (bullets.checked && /^(?:[-*+•◦▪‣]|\(?\d+[.)]|[a-zA-Z][.)])\s+/.test(next)) text+='\n'+next;
    else if (/\p{L}\u00ad$/u.test(text) || (hyphens.checked && /\p{L}[-‐]$/u.test(text) && /^\p{Ll}/u.test(next))) text=text.slice(0,-1)+next;
    else if (/\p{L}[-‐]$/u.test(text) && /^\p{L}/u.test(next)) text+=next;
    else text+=' '+next;
    paragraph=false;
  }
  result.field.value=text.replaceAll('\u00ad','');
  ui.actions.firstChild.disabled=!text;
  ui.status.textContent=text?'Check the editable result before copying.':'Select a passage before running or paste text above.';
}
source.oninput=hyphens.onchange=bullets.onchange=repair;
result.field.oninput=()=>{ui.actions.firstChild.disabled=!result.field.value.trim();};
repair();
