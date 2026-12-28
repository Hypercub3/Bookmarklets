const doc=scan(),range=selected(doc);
const ui=panel('persistent-highlighter','Persistent Highlighter');
const store=pageStore(ui);
if(!store)return;
const saved=Array.isArray(store.saved)?store.saved.filter(s=>typeof s?.text==='string'&&s.text):[];
let active=saved.length-1;
const colorOf=s=>/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#bbf7d0';
if(range){
  const [a,b]=range,text=doc.text.slice(a,b);
  active=saved.findIndex(s=>s.a===a&&s.text===text);
  if(active<0){
    active=saved.length;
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
    jobs.push({a,s});
  }
  for(const {a,s} of jobs){
    const current=scan();
    highlight(current,a,a+s.text.length,s.text,colorOf(s),true);
  }
  ui.status.textContent=jobs.length+' of '+saved.length+' saved passages restored. Select text and run again to save.';
}
if(saved.length){
  node(ui.root,'style','select{width:100%;margin:4px 0}label{display:block;margin:8px 0;font-weight:600}input{vertical-align:middle;width:52px;height:32px}p.quote{max-height:6em;overflow:auto;border-left:5px solid;padding-left:8px}');
  const list=node(node(ui.body,'label','Saved passage'),'select');
  saved.forEach((s,i)=>node(list,'option',(i+1)+'. '+s.text.slice(0,80)));
  const quote=node(ui.body,'p');quote.className='quote';
  const color=node(node(ui.body,'label','Highlight color '),'input');color.type='color';
  const note=node(node(ui.body,'label','Personal note'),'textarea');
  note.rows=3;note.placeholder='Notes save automatically on this site';
  function show(){
    const s=saved[active];
    list.selectedIndex=active;
    quote.textContent=s.text;
    quote.style.borderColor=color.value=colorOf(s);
    note.value=typeof s.note==='string'?s.note:'';
  }
  function save(){
    const s=saved[active];
    s.note=note.value;s.color=color.value;
    quote.style.borderColor=color.value;
    if(store.write(saved))ui.status.textContent='Saved on this site.';
    else return false;
    return true;
  }
  list.onchange=()=>{active=list.selectedIndex;show()};
  note.oninput=save;
  color.onchange=()=>{if(save())restore()};
  show();
}
button(ui.actions,'Restore',restore);
button(ui.actions,'Forget all',()=>{
  if(confirm('Delete all saved passages and notes for this page?')&&store.write(null)){saved.length=0;clear();ui.close()}
});
restore();

function fit(){
  ui.host.toggleAttribute('data-paired',!!document.getElementById('hc-highlight-navigator'));
}
fit();
const panels=new MutationObserver(fit);
panels.observe(document.documentElement,{childList:true});
ui.signal.addEventListener('abort',()=>panels.disconnect());
node(ui.root,'style','@media(max-width:770px){:host([data-paired]) section{max-height:calc(65dvh - 18px)}}');
