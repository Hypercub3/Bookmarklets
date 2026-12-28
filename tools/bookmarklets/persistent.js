function persistent(palette,requested){
const doc=scan(),range=requested?null:selected(doc);
const ui=panel('persistent-highlighter','Persistent Highlighter');
const store=pageStore(ui);
if(!store)return;
const saved=Array.isArray(store.saved)?store.saved.filter(s=>typeof s?.text==='string'&&s.text):[];
let active=saved.length-1;
const colorOf=s=>/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#bbf7d0';

if(requested)active=Math.max(0,saved.findIndex(s=>s.a===requested.a&&s.text===requested.text));
function add(page,selection,tint){
  const [a,b]=selection,text=page.text.slice(a,b);
  let i=saved.findIndex(s=>s.a===a&&s.text===text);
  const next=saved.slice();
  if(i<0){
    i=next.length;
    next.push({text,a,left:page.text.slice(Math.max(0,a-36),a),right:page.text.slice(b,b+36)});
  }
  if(tint)next[i]={...next[i],color:tint};
  if(!store.write(next))return false;
  saved[i]=next[i];active=i;
  getSelection().removeAllRanges();
  return true;
}
if(range&&!add(doc,range))return;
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
    for(const el of document.querySelectorAll('span[data-hc-saved="1"]')){
      el.dataset.hcSaved='passage';
      el.style.cursor='pointer';
      el.title='Open saved note';
      el.onclick=e=>{
        if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!getSelection().isCollapsed)return;
        e.preventDefault();e.stopPropagation();
        if(!ui.host.isConnected){persistent(palette,s);return}
        active=saved.indexOf(s);
        show();expand(true);
        note.focus({preventScroll:true});
        ui.box.scrollTop=0;
      };
    }
  }
  ui.status.textContent=jobs.length+' of '+saved.length+' saved passages restored. '+(palette?'Select text and tap a color.':'Select text and run again to save.');
}

node(ui.root,'style',`
  select{width:100%;margin:4px 0}label{display:block;margin:8px 0;font-weight:600}
  input{vertical-align:middle;width:52px;height:32px}p.quote{max-height:5em;overflow:auto;border-left:5px solid;padding-left:8px}
  .colors{display:flex;gap:5px;margin-top:8px;align-items:center;flex-wrap:wrap}
  .colors button{padding:4px 7px}.colors .chip{width:32px;min-height:32px;border:1px solid #0003;border-radius:50%}
  .chip:hover{box-shadow:0 0 0 2px #38547a}button.delete{color:#932121}
`);
let toggle;
function expand(open){
  ui.body.hidden=!open;ui.actions.hidden=!open;
  ui.actions.style.display=open?'flex':'none';
  if(toggle){
    toggle.textContent=open?'Minimize':'Notes';
    toggle.setAttribute('aria-expanded',String(open));
  }
}
if(palette){
  const bar=node(ui.box,'div');bar.className='colors';ui.body.before(bar);
  for(const [name,tint] of Object.entries({Yellow:'#ffed92',Mint:'#bbf7d0',Sky:'#bce4ff',Lavender:'#ddd0ff',Rose:'#ffc8d9',Peach:'#ffce9f'})){
    const chip=button(bar,'',()=>{
      const page=scan(),selection=selected(page);
      if(!selection){ui.status.textContent='Select text first, then tap a color.';return}
      if(add(page,selection,tint)){show();restore()}
    });
    chip.className='chip';chip.title=name;chip.style.background=tint;
    chip.setAttribute('aria-label','Highlight in '+name);
    chip.onmousedown=e=>e.preventDefault();
  }
  toggle=button(bar,'Notes',()=>expand(ui.body.hidden));
}
const list=node(node(ui.body,'label','Saved passage'),'select');
const quote=node(ui.body,'p');quote.className='quote';
const color=node(node(ui.body,'label','Highlight color '),'input');color.type='color';
const note=node(node(ui.body,'label','Personal note'),'textarea');
note.rows=3;note.placeholder='Notes save automatically on this site';
function show(){
  list.replaceChildren();
  saved.forEach((s,i)=>node(list,'option',(i+1)+'. '+s.text.slice(0,80)));
  const s=saved[active];
  for(const el of [list,color,note,del,forget])el.disabled=!s;
  list.selectedIndex=active;
  quote.textContent=s?s.text:'No saved passages yet.';
  quote.style.borderColor=color.value=s?colorOf(s):'#bbf7d0';
  note.value=typeof s?.note==='string'?s.note:'';
}
function save(){
  const next=saved.slice();
  next[active]={...saved[active],color:color.value,note:note.value};
  if(!store.write(next))return false;
  Object.assign(saved[active],next[active]);
  quote.style.borderColor=color.value;
  ui.status.textContent='Saved on this site.';
  return true;
}
list.onchange=()=>{active=list.selectedIndex;show()};
note.oninput=save;
color.onchange=()=>{if(save())restore()};
button(ui.actions,'Restore',restore);
const del=button(ui.actions,'Delete passage',()=>{
  if(!confirm('Delete this saved highlight and its note?'))return;
  const next=saved.filter((_,i)=>i!==active);
  if(!store.write(next.length?next:null))return;
  saved.splice(active,1);active=Math.min(active,saved.length-1);
  show();restore();
});
del.className='delete';
const forget=button(ui.actions,'Forget all',()=>{
  if(confirm('Delete all saved passages and notes for this page?')&&store.write(null)){saved.length=0;clear();ui.close()}
});
show();expand(!palette||!!requested);
restore();
function fit(){
  ui.host.toggleAttribute('data-paired',!!document.getElementById('hc-highlight-navigator'));
}
fit();
const panels=new MutationObserver(fit);
panels.observe(document.documentElement,{childList:true});
ui.signal.addEventListener('abort',()=>panels.disconnect());
node(ui.root,'style','@media(max-width:770px){:host([data-paired]) section{max-height:calc(65dvh - 18px)}}');

}
