const ui=panel('persistent-highlighter','Persistent Highlighter · Review');
const store=pageStore(ui);if(!store)return;
const {field}=browse(ui,460);
const saved=Array.isArray(store.saved)?store.saved.filter(s=>typeof s?.text==='string'&&s.text):[];
if(!saved.length){ui.status.textContent='No saved passages for this page yet.';return}
const picker=field('Saved passage','select');
saved.forEach((s,i)=>node(picker,'option','Passage '+(i+1)));
const hint=node(ui.body,'p'),answer=node(ui.body,'p'),note=node(ui.body,'p');
answer.style.cssText='border-left:6px solid;padding:8px 12px;white-space:pre-wrap;max-height:32dvh;overflow:auto';
note.style.whiteSpace='pre-wrap';
let open=false;
function show(){
  const s=saved[picker.selectedIndex];
  const annotated=typeof s.note==='string'&&s.note.trim();
  hint.textContent=(s.left||'')+' […] '+(s.right||'');
  answer.textContent=open?s.text:'Passage hidden';
  answer.style.borderColor=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#bbf7d0';
  note.textContent=open&&annotated?s.note:'';
  reveal.textContent=open?'Hide passage':'Reveal passage';
  ui.status.textContent=(picker.selectedIndex+1)+' of '+saved.length+' saved on this page.';
}
function next(step){
  picker.selectedIndex=(picker.selectedIndex+saved.length+step)%saved.length;
  open=false;show();
}
const reveal=button(ui.actions,'Reveal passage',()=>{open=!open;show()});
button(ui.actions,'Previous',()=>next(-1));button(ui.actions,'Next',()=>next(1));
button(ui.actions,'Locate',()=>{
  const s=saved[picker.selectedIndex],doc=scan();
  const before=String(s.left||''),full=before+s.text+(s.right||'');
  const found=doc.text.indexOf(full);
  const unique=doc.text.indexOf(s.text);
  let a=-1;
  if(found>=0&&found===doc.text.lastIndexOf(full))a=found+before.length;
  else if(unique>=0&&unique===doc.text.lastIndexOf(s.text))a=unique;
  else if(Number.isInteger(s.a)&&doc.text.slice(s.a-before.length,s.a+s.text.length+(s.right||'').length)===full)a=s.a;
  if(a<0){ui.status.textContent='Could not uniquely locate this saved passage.';return}
  const start=doc.runs.find(r=>r.start<=a&&r.end>a),b=a+s.text.length;
  const end=doc.runs.find(r=>r.start<b&&r.end>=b);
  if(!start||!end)return;
  const range=document.createRange();range.setStart(start.node,a-start.start);range.setEnd(end.node,b-end.start);
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
  start.node.parentElement.scrollIntoView({block:'center'});
  open=true;show();
});
picker.onchange=()=>next(0);
show();
