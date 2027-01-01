const sel=getSelection();
const range=sel?.rangeCount && !sel.isCollapsed?sel.getRangeAt(0).cloneRange():null;
const ui=panel('copy-as-checklist','Copy as Checklist');
browse(ui,390);
const lists=pageLists().filter(el=>range?.intersectsNode(el));
let lines=lists.flatMap(el=>listLines(el,true,range));
if (!lines.length && range) {
  lines=sel.toString().split(/\r?\n/).map(line=>line.trim().replace(/^(?:[-+*•◦▪]|\d+[.)])\s+/,'')).filter(Boolean)
    .map(line=>'- '+(/^\[[xX]\]\s/.test(line)?'[x] ':'[ ] ')+line.replace(/^\[[ xX]\]\s+/,''));
}
if (!lines.length) {ui.status.textContent='Select list items or lines of text, then run again.';return;}
const result=output(ui,lines.join('\n'),'Markdown checklist');
result.field.rows=9;
result.field.readOnly=false;
result.copy();
