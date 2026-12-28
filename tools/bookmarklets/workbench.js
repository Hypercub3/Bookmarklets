function workbench(id,title){
  const selection=getSelection()?.toString().trim();
  const ui=panel(id,title);
  ui.box.style.width='min(540px,100vw - 24px)';
  node(ui.root,'style','textarea{display:block;margin:5px 0 12px;font:13px/1.5 monospace}label{display:block;margin-top:8px;font-weight:600}pre{white-space:pre-wrap;overflow-wrap:anywhere}input[type=text]{width:100%;padding:8px}');
  function field(name,value='',rows=4){
    const el=node(node(ui.body,'label',name),'textarea');
    el.rows=rows;el.value=value;el.spellcheck=false;
    return el;
  }
  function action(name,fn){
    button(ui.actions,name,async()=>{
      ui.status.textContent='';
      try{await fn()}catch(e){ui.status.textContent=e.message||'Unable to process that input.'}
    });
  }
  return {...ui,field,action,selection};
}
function decode(value){
  const s=value.trim();
  if(!s)throw Error('Enter code first.');
  if(!/^javascript:/i.test(s))return s;
  const raw=s.slice(11).trim();
  if(!raw)throw Error('Empty bookmarklet.');
  try{return decodeURIComponent(raw.replace(/%(?![0-9a-f]{2})/gi,'%25'))}
  catch{throw Error('Invalid URL encoding. Check your pasted code.')}
}
function encode(code){
  return 'javascript:'+encodeURIComponent(code).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16));
}
function bookmark(value){
  return /^javascript:/i.test(value.trim())?encode(decode(value)):encode('void (async () => {\n'+decode(value)+'\n})();');
}
function linksOnPage(){
  return [...document.querySelectorAll('a[href]')].filter(a=>/^javascript:/i.test(a.getAttribute('href').trim()))
    .map(a=>[a.textContent.trim()||a.title||'Unnamed bookmarklet',a.getAttribute('href').trim()]);
}
function result(ui,label){
  const field=ui.field(label,'',5);field.readOnly=true;
  ui.action('Copy result',async()=>{
    if(!field.value)throw Error('Generate a result first.');
    try{await navigator.clipboard.writeText(field.value);ui.status.textContent='Copied.'}
    catch{field.select();ui.status.textContent='Copy the selected result manually.'}
  });
  return field;
}
