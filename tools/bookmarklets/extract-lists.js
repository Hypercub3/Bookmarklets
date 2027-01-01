const ui=panel('extract-lists','Extract Lists');
const {field}=browse(ui,440);
const lists=pageLists();
if (!lists.length) {ui.status.textContent='No visible numbered or bulleted lists found.';return;}
const picker=field('Lists to extract','select');
node(picker,'option','All lists ('+lists.length+')');
lists.forEach((el,i)=>node(picker,'option',(i+1)+' · '+el.innerText.trim().replace(/\s+/g,' ').slice(0,60)));
const sel=getSelection();
if (sel && !sel.isCollapsed) picker.selectedIndex=lists.findIndex(el=>el.contains(sel.anchorNode))+1;
const tasks=field('Use Markdown checkboxes','checkbox');
const result=output(ui,'','Extracted lists');
result.field.rows=10;
function refresh() {
  const scope=picker.selectedIndex?[lists[picker.selectedIndex-1]]:lists;
  const groups=scope.map(el=>listLines(el,tasks.checked)).filter(lines=>lines.length);
  result.field.value=groups.map(lines=>lines.join('\n')).join('\n\n');
  ui.status.textContent=groups.flat().length+' items in '+groups.length+(groups.length===1?' list.':' lists.');
  ui.actions.firstChild.disabled=!groups.length;
}
picker.onchange=tasks.onchange=refresh;
refresh();
