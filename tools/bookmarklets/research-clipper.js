const selection=()=>getSelection()?.toString().trim();
const first=selection(), ui=panel('research-clipper','Research Clipper'), store=pageStore(ui);
if(!store)return;
const clips=Array.isArray(store.saved)?store.saved.filter(c=>typeof c?.quote==='string'):[];
const quote=node(node(ui.body,'label','Quotation'),'textarea');
quote.rows=4;
quote.value=first;
button(ui.body,'Use current selection',()=>{
  if(selection())quote.value=selection();
  else ui.status.textContent='Highlight a passage on the page first.';
}).onmousedown=e=>e.preventDefault();
const note=node(node(ui.body,'label','Your note'),'textarea');
const list=node(ui.body,'div');
function render(){
  list.replaceChildren();
  ui.status.textContent=clips.length+' saved on this page. This site can read saved clips.';
  clips.forEach((c,i)=>{
    const item=node(list,'div');
    node(item,'p',c.quote);
    if(c.note)node(item,'p',c.note).style.fontStyle='italic';
    node(item,'small',c.title+' · '+c.date);
    button(item,'Remove',()=>{
      const next=clips.filter((_,j)=>i!==j);
      if(store.write(next.length?next:null)){clips.splice(i,1);render()}
    }).setAttribute('aria-label','Remove clip '+(i+1));
  });
}
button(ui.actions,'Save clip',()=>{
  if(!quote.value.trim()){ui.status.textContent='Add a quotation first.';return}
  const clip={quote:quote.value.trim(),note:note.value.trim(),title:document.title,url:location.href,date:new Date().toISOString().slice(0,10)};
  if(store.write([...clips,clip])){clips.push(clip);quote.value=note.value='';render()}
});
button(ui.actions,'Copy all',async()=>{
  if(!clips.length){ui.status.textContent='Save a clip first.';return}
  const text=clips.map(c=>'“'+c.quote+'”\n'+c.title+'\n'+c.url+'\nAccessed '+c.date+(c.note?'\nNote: '+c.note:'')).join('\n\n');
  try{await navigator.clipboard.writeText(text);ui.status.textContent='Copied.'}
  catch{prompt('Copy clips',text)}
});
render();
