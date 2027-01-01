const ui=panel('bookmarklet-cheat-sheet','Bookmarklet Cheat Sheet');
const {field,results}=browse(ui,650);
node(ui.root,'style',[
  '.results label{font-weight:500;padding:7px;margin:2px 0;border-bottom:1px solid #d8e3ed}',
  '.results small{display:block;padding-left:24px;color:#4b637a}',
  '.summary{display:flex;gap:8px;flex-wrap:wrap}section [hidden]{display:none!important}',
  '.preview{overflow:auto;max-height:55dvh;overscroll-behavior:contain}',
  '.preview article{border-bottom:1px solid #cad6e7;padding:10px 0}.preview h3{margin:4px 0}',
  '.preview textarea{display:block;margin:4px 0}iframe{width:1px;height:1px;position:fixed;bottom:0;right:0;border:0}'
].join(''));
const choose=node(ui.body,'div');
const query=field('Find tools','search',choose);
const controls=node(choose,'div');controls.className='summary';
const list=results();choose.append(list);
const preview=node(ui.body,'div');preview.className='preview';preview.hidden=true;
const tools=[],seen=new Set();
function usage(root){
  const headers=[...root.querySelectorAll('h2,h3')];
  const heading=headers.find(h=>h.textContent.trim()==='Using this tool')||headers.find(h=>h.textContent.trim()==='Key Features');
  const p=heading?.nextElementSibling;
  return p?.matches('p,ul,ol')?p.textContent.trim():'';
}
function add(name,description,how,url=''){
  const key=url||name;
  if(!name||seen.has(key))return;
  seen.add(key);
  const box=field(name,'checkbox',list);
  if(description)node(box.parentNode,'small',description);
  const tool={name,description,how,url,box};
  tools.push(tool);box.onchange=update;
}
for(const link of document.querySelectorAll('#catalog a.row[href]')){
  const path=link.getAttribute('href');
  if(!/^Bookmarklets\/[\w-]+\.html$/.test(path))continue;
  const title=link.querySelector('strong')?.cloneNode(true);
  title?.querySelector('.pick')?.remove();
  add(title?.textContent.trim(),link.querySelector('p')?.textContent.trim()||'','',new URL(path,location.href).href);
}
if(!tools.length){
  for(const link of document.querySelectorAll('a[href]')){
    if(!/^javascript:/i.test(link.getAttribute('href').trim()))continue;
    const installer=link.id==='bm-link';
    const scope=installer?document:link.closest('article,li,section')||link.parentNode;
    const name=(installer&&document.querySelector('h1')?.textContent||link.textContent||link.title).trim();
    const description=link.title||scope.querySelector('.lead,p')?.textContent.trim()||'';
    add(name,description,usage(scope));
  }
}
function shown(){return tools.filter(t=>!t.box.parentNode.hidden)}
function selected(){return tools.filter(t=>t.box.checked)}
function update(){
  const n=selected().length;
  build.disabled=!n;
  ui.status.textContent=tools.length?n+' selected · '+shown().length+' shown. Choose Preview to edit notes.':'Run this on the catalog, an installer or a page containing bookmarklet links.';
}
query.oninput=()=>{
  const q=query.value.trim().toLowerCase();
  for(const tool of tools)tool.box.parentNode.hidden=!(tool.name+' '+tool.description).toLowerCase().includes(q);
  update();
};
button(controls,'Select shown',()=>{for(const t of shown())t.box.checked=true;update()});
button(controls,'Clear all',()=>{for(const t of tools)t.box.checked=false;update()});
function edit(tool){
  const item=node(preview,'article');
  node(item,'h3',tool.name);
  for(const [key,label] of [['description','Description'],['how','How to use']]){
    const box=node(node(item,'label',label),'textarea');
    box.rows=key==='how'?3:2;
    box.value=tool[key];box.placeholder='Add '+label.toLowerCase();
    box.oninput=()=>{tool[key]=box.value;tool.edited=true};
  }
}
async function load(tool){
  if(tool.edited||tool.how||!tool.url||!/^https?:$/.test(location.protocol))return;
  try{
    const response=await fetch(tool.url,{signal:ui.signal,credentials:'omit',mode:'same-origin',redirect:'error'});
    if(!response.ok)return;
    const template=document.createElement('template');
    template.innerHTML=await response.text();
    tool.how=usage(template.content);
  }catch{}
}
const build=button(ui.actions,'Preview',async()=>{
  const items=selected();
  if(!items.length)return;
  choose.hidden=build.hidden=true;preview.replaceChildren();
  let cursor=0,done=0;
  async function worker(){
    while(cursor<items.length&&!ui.signal.aborted){
      const tool=items[cursor++];
      await load(tool);
      ui.status.textContent='Preparing '+(++done)+' of '+items.length+'…';
    }
  }
  await Promise.all(Array.from({length:Math.min(items.length,4)},worker));
  if(ui.signal.aborted)return;
  const missing=items.filter(t=>!t.how&&!t.edited);
  for(const t of missing)t.how='Open the target page and choose '+t.name+' from your bookmarks.';
  items.forEach(edit);
  preview.hidden=back.hidden=print.hidden=false;
  preview.scrollTop=0;
  ui.status.textContent=missing.length?'General instructions supplied for '+missing.length+(missing.length===1?' tool':' tools')+'. Edit before printing.':'Review the notes below. Edits apply only to this sheet.';
});
const back=button(ui.actions,'Choose tools',()=>{
  preview.hidden=back.hidden=print.hidden=true;
  choose.hidden=build.hidden=false;update();
});
const print=button(ui.actions,'Print / Save PDF',()=>{
  ui.root.querySelector('iframe')?.remove();
  const frame=node(ui.root,'iframe');
  frame.title='Printable bookmarklet reference';
  const doc=frame.contentDocument;
  if(!doc){ui.status.textContent='This page prevents print preview.';frame.remove();return}
  doc.title='Bookmarklet Cheat Sheet';
  node(doc.head,'style',[
    '@page{margin:17mm}body{margin:0;color:#17293b;font:11pt/1.45 system-ui,sans-serif;overflow-wrap:anywhere}',
    'h1{font:700 23pt Georgia,serif;margin:0 0 4mm}article{padding:4mm 0;border-top:1pt solid #afbdcc;break-inside:avoid}',
    'h2{font-size:14pt;margin:0;color:#174775}p{white-space:pre-wrap;margin:1.5mm 0}b{font-size:10pt}'
  ].join(''));
  node(doc.body,'h1','Bookmarklet Cheat Sheet');
  for(const t of selected()){
    const article=node(doc.body,'article');
    node(article,'h2',t.name);
    if(t.description.trim())node(article,'p',t.description);
    if(t.how.trim()){
      const p=node(article,'p');node(p,'b','How to use  ');p.append(t.how);
    }
  }
  frame.contentWindow.focus();frame.contentWindow.print();
});
print.hidden=back.hidden=true;
if(tools.length===1)tools[0].box.checked=true;
update();
