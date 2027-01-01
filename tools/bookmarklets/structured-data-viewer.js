const ui=panel('structured-data-viewer','Structured Data Viewer');
const {field}=browse(ui,610);
const blocks=[...document.querySelectorAll('script[type]')].filter(s=>s.type.split(';')[0].trim().toLowerCase()==='application/ld+json');
if(!blocks.length){ui.status.textContent='No embedded JSON-LD found in this document.';return}
node(ui.root,'style',[
  '.tree{max-height:52dvh;overflow:auto;overscroll-behavior:contain;padding:6px 0;font:13px/1.5 ui-monospace,monospace}',
  '.tree details>div{border-left:1px solid #bfd0e7;padding-left:12px;margin-left:4px}',
  '.tree summary{cursor:pointer;background:#eef4fc;border-radius:6px;padding:5px;margin:3px 0}',
  '.tree p{margin:0;padding:5px;border-bottom:1px solid #e3e8ef;white-space:pre-wrap}',
  '.tree b{color:#174a91}.tree span{color:#16604c}.tree button{font:600 12px system-ui;min-height:26px;padding:4px 7px;margin:3px 4px}',
  '.tree small{color:#52647e}'
].join(''));
const select=field('JSON-LD block','select');
const data=blocks.map((el,i)=>{
  const text=el.textContent.trim();
  try{
    const value=JSON.parse(text);
    const type=value?.['@type'];
    const label=typeof type==='string'?type:Array.isArray(value)?'Array':value?.['@graph']?'Graph':'JSON-LD';
    node(select,'option',(i+1)+' · '+label);
    return {value};
  }catch(error){
    node(select,'option',(i+1)+' · Invalid JSON');
    return {error:error.message,text};
  }
});
const tree=node(ui.body,'div');tree.className='tree';
const manual=node(ui.body,'textarea');manual.hidden=true;manual.readOnly=true;
manual.setAttribute('aria-label','Text to copy');
async function copy(text){
  manual.hidden=true;
  try{await navigator.clipboard.writeText(text);ui.status.textContent='Copied.'}
  catch{manual.hidden=false;manual.value=text;manual.select();ui.status.textContent='Copy the selected text manually.'}
}
function branch(parent,key,value,path,open=false){
  if(value===null||typeof value!=='object'){
    const row=node(parent,'p');
    node(row,'b',key+'  ');node(row,'span',JSON.stringify(value));
    return;
  }
  const keys=Object.keys(value),group=node(parent,'details'),head=node(group,'summary');
  node(head,'b',key+'  ');
  node(head,'small',(Array.isArray(value)?'Array':'Object')+' · '+keys.length);
  const content=node(group,'div');
  let loaded=false;
  function fill(){
    if(loaded||!group.open)return;
    loaded=true;
    button(content,'Copy JSON',()=>{
      try{copy(JSON.stringify(value,null,2))}catch{ui.status.textContent='This branch is too deep to serialize.'}
    });
    button(content,'Copy path',()=>copy(path));
    let offset=0;
    function more(){
      const end=Math.min(offset+100,keys.length);
      while(offset<end){
        const child=keys[offset++];
        branch(content,child,value[child],path+'['+(Array.isArray(value)?child:JSON.stringify(child))+']');
      }
      if(offset<keys.length){
        const next=button(content,'Show more',()=>{next.remove();more()});
      }
    }
    more();
  }
  group.ontoggle=fill;
  group.open=open;fill();
}
function render(){
  tree.replaceChildren();manual.hidden=true;
  const record=data[select.selectedIndex];
  if(record.error){
    ui.status.textContent='Invalid JSON · '+record.error;
    node(tree,'p',record.text);
  }else{
    branch(tree,'$',record.value,'$',true);
    ui.status.textContent='Block '+(select.selectedIndex+1)+' of '+blocks.length+' · Expand an object or array to inspect it.';
  }
}
select.onchange=render;
button(ui.actions,'Reset tree',render);
render();
