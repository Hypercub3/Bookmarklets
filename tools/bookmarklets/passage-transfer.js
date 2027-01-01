const ui=panel('persistent-highlighter','Persistent Highlighter · Transfer');
const store=pageStore(ui);if(!store)return;
const {field}=browse(ui,455);
const {save}=studio(ui);
const page=location.origin+location.pathname+location.search+(/^#!?\//.test(location.hash)?location.hash:'');
const saved=Array.isArray(store.saved)?store.saved:[];
node(ui.body,'p','Back up the passages, nearby text, colors and notes for this page. The file contains the page address. Keep it private.');
const file=field('Import a JSON backup for this page','file');
file.accept='.json,application/json';
const exportButton=button(ui.actions,'Export JSON',()=>{
  const data={format:'saved-passages-v1',page,passages:saved};
  save(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'saved-passages.json');
});
exportButton.disabled=!saved.length;
let pending=[];
function key(s){return JSON.stringify([s?.a,s?.text])}
file.onchange=async()=>{
  pending=[];merge.disabled=true;
  const f=file.files[0];if(!f)return;
  try{
    if(f.size>10000000)throw Error('Choose a backup under 10 MB.');
    const data=JSON.parse(await f.text());
    if(data?.format!=='saved-passages-v1'||!Array.isArray(data.passages))throw Error('Choose a saved passages JSON backup.');
    if(data.page!==page)throw Error('This backup belongs to another page.');
    const seen=new Set(saved.map(key));
    const additions=[];
    for(const s of data.passages){
      if(!Number.isSafeInteger(s?.a)||s.a<0||typeof s.text!=='string'||!s.text.trim()||
        typeof s.left!=='string'||typeof s.right!=='string'||(s.note!=null&&typeof s.note!=='string')||
        (s.color!=null&&!/^#[\da-f]{6}$/i.test(s.color)))throw Error('Invalid passage. Nothing was imported.');
      if(seen.has(key(s)))continue;
      seen.add(key(s));
      additions.push({a:s.a,text:s.text,left:s.left,right:s.right,note:s.note||'',color:s.color||'#bbf7d0'});
    }
    if(file.files[0]!==f)return;
    pending=additions;merge.disabled=!pending.length;
    ui.status.textContent=pending.length+' new · '+(data.passages.length-pending.length)+' duplicates skipped. Existing notes are kept.';
  }catch(e){ui.status.textContent=e instanceof SyntaxError?'Invalid JSON. Nothing was imported.':e.message}
};
const merge=button(ui.actions,'Import new passages',()=>{
  const current=pageStore(ui);
  if(!current)return;
  if(JSON.stringify(current.saved)!==JSON.stringify(store.saved)){ui.status.textContent='Saved passages changed. Reopen before importing.';return}
  if(pending.length&&store.write([...saved,...pending])){
    getSelection()?.removeAllRanges();ui.close();persistent(false);
  }
});
merge.disabled=true;
ui.status.textContent=saved.length+' saved passages. Imported passages are readable by this site.';
