const selection=getSelection();
const range=selection?.rangeCount && !selection.isCollapsed && document.body.contains(selection.anchorNode)
  ?selection.getRangeAt(0).cloneRange():null;
const ui=panel('export-article-as-html','Export Article as HTML');
const {field}=browse(ui,420);
const root=articleRoot();
const title=field('Document title','text');
title.value=root.querySelector('h1')?.innerText.trim() || document.title || 'Article';
const scope=field('Content','select');
node(scope,'option','Main article');
node(scope,'option','Whole page text');
if (range) node(scope,'option','Selected passage');
const source=field('Include the source URL','checkbox');
source.checked=true;
node(ui.body,'p','Keeps formatted text, lists, tables and links. Images use their alternative text. Review private URLs before sharing.');
function build() {
  const content=portableContent(scope.selectedIndex?document.body:root,scope.selectedIndex===2?range:null);
  if (!content.textContent.trim()) {ui.status.textContent='No readable content found. Try a different scope.';return;}
  const name=title.value.trim() || 'Article';
  const heading=content.querySelector('h1');
  if (heading && heading.textContent.trim()===name) heading.remove();
  return readingCopy(content,name,source.checked);
}
button(ui.actions,'Download HTML',()=>{
  const doc=build();
  if (!doc) return;
  const file=new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download=(doc.title.replace(/[\\/:*?"<>|]+/g,'-').slice(0,100).trim() || 'Article')+'.html';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  ui.status.textContent='Prepared '+link.download+' for offline reading.';
});
button(ui.actions,'Preview',()=>{const doc=build();if(doc) previewCopy(ui,doc);});
