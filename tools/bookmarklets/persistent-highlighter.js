const doc=scan(),range=selected(doc);
const ui=panel('persistent-highlighter','Persistent Highlighter');
const store=pageStore(ui);
if(!store)return;
const saved=Array.isArray(store.saved)?store.saved.filter(s=>typeof s?.text==='string'&&s.text):[];
if(range){
  const [a,b]=range,text=doc.text.slice(a,b);
  if(!saved.some(s=>s.a===a&&s.text===text)){
    saved.push({text,a,left:doc.text.slice(Math.max(0,a-36),a),right:doc.text.slice(b,b+36)});
    if(!store.write(saved))return;
  }
  getSelection().removeAllRanges();
}
function clear(){
  removeMarks(marks().filter(m=>m.first.dataset.hcSaved));
}
function restore(){
  clear();
  const page=scan(),jobs=[];
  for(const s of saved){
    let a=page.text.indexOf(s.text);
    if(a<0)continue;
    if(page.text.indexOf(s.text,a+1)>=0){
      const context=s.left+s.text+s.right;
      const at=page.text.indexOf(context);
      if(at<0)continue;
      a=at+s.left.length;
      if(page.text.indexOf(context,at+1)>=0){
        if(page.text.slice(s.a-s.left.length,s.a+s.text.length+s.right.length)!==context)continue;
        a=s.a;
      }
    }
    jobs.push({a,text:s.text});
  }
  for(const {a,text} of jobs){
    const current=scan();
    highlight(current,a,a+text.length,text,'#bbf7d0',true);
  }
  ui.status.textContent=jobs.length+' of '+saved.length+' saved passages restored. Select text and run again to save.';
}
button(ui.actions,'Restore',restore);
button(ui.actions,'Forget all',()=>{
  if(confirm('Delete all saved passages for this page?')&&store.write(null)){saved.length=0;clear();ui.close()}
});
restore();
