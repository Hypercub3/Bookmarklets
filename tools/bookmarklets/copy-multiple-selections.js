const ui=panel('copy-multiple-selections','Copy Multiple Selections');
const {field,results}=browse(ui,420);
const passages=[];
const separator=field('Separate passages with','select');
for (const option of ['Blank line','Line break','Space','Divider']) node(separator,'option',option);
const add=button(ui.body,'Add selection',capture);
add.onmousedown=e=>e.preventDefault();
const list=results();
const preview=node(ui.body,'details');
node(preview,'summary','Combined text');
const result=output(ui,'','Combined text');
preview.append(result.field);
const copy=ui.actions.firstChild;
const clear=button(ui.actions,'Clear all',()=>{passages.length=0;draw();});
function capture() {
  const sel=getSelection();
  if (!sel?.rangeCount || sel.isCollapsed || !document.body.contains(sel.anchorNode)) {
    ui.status.textContent='Select text on the page, then choose Add selection.';return;
  }
  const text=sel.toString().trim();
  if (!text) {ui.status.textContent='Select a passage containing text.';return;}
  passages.push(text);
  sel.removeAllRanges();
  draw();
  list.scrollTop=list.scrollHeight;
}
function draw() {
  list.replaceChildren();
  passages.forEach((text,i)=>{
    const row=node(list,'article');
    node(row,'div',(i+1)+'. '+text.slice(0,125)+(text.length>125?'…':'')).title=text;
    for (const delta of [-1,1]) {
      const j=i+delta;
      const move=button(row,delta<0?'↑':'↓',()=>{
        [passages[i],passages[j]]=[passages[j],passages[i]];
        draw();
        list.children[j].scrollIntoView({block:'nearest'});
        list.children[j].querySelector('button:enabled')?.focus({preventScroll:true});
      });
      move.disabled=j<0 || j>=passages.length;
      move.setAttribute('aria-label','Move passage '+(i+1)+(delta<0?' up':' down'));
    }
    button(row,'×',()=>{passages.splice(i,1);draw();}).setAttribute('aria-label','Remove passage '+(i+1));
  });
  result.field.value=passages.join(['\n\n','\n',' ','\n\n---\n\n'][separator.selectedIndex]);
  copy.disabled=clear.disabled=!passages.length;
  ui.status.textContent=passages.length?passages.length+' collected · Close discards the passages.':'Select text on the page, then choose Add selection.';
}
node(ui.root,'style','.results article{display:grid;grid-template-columns:1fr 34px 34px 34px;align-items:center;gap:5px;padding:8px 0;border-bottom:1px solid #d4deec}.results button{text-align:center;font-size:18px;padding:3px}summary{cursor:pointer}');
separator.onchange=draw;
copy.onclick=async()=>{
  const open=preview.open;
  preview.open=true;
  await result.copy();
  if (!open && ui.root.activeElement!==result.field) preview.open=false;
};
draw();
if (getSelection()?.toString().trim()) capture();
