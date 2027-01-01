function selectedText(){
  const el=document.activeElement;
  if(el?.matches('textarea,input:not([type=password])')&&typeof el.selectionStart==='number'&&el.selectionEnd>el.selectionStart){
    return el.value.slice(el.selectionStart,el.selectionEnd);
  }
  if(el?.matches('input[type=password]'))return '';
  return getSelection()?.toString()||'';
}
function utility(id,title,label,hint,rows=2){
  const initial=selectedText();
  const ui=panel(id,title);
  const {field}=browse(ui,465);
  const input=node(node(ui.body,'label',label),'textarea');
  input.value=initial;input.rows=rows;input.placeholder=hint;input.spellcheck=false;
  const controls=node(ui.body,'div');
  const result=output(ui,'','Result').field;
  result.rows=3;
  const copy=ui.actions.firstChild;
  node(ui.root,'style','textarea{display:block;margin:5px 0;resize:vertical}textarea[readonly]{background:#f2f6fc;color:#162439}textarea[hidden]{display:none}.options{display:flex;align-items:center;gap:4px 14px;flex-wrap:wrap}.options label{margin:3px 0}');
  function show(text,message=''){
    result.value=text;
    result.hidden=copy.disabled=!text;
    ui.status.textContent=message;
  }
  function start(convert){
    function update(){
      if(!input.value.trim()&&id!=='character-inspector'){
        controls.hidden=true;show('','Select text on the page or enter it above.');
        return;
      }
      controls.hidden=false;
      try{convert(input.value)}
      catch(e){show('',e.message)}
    }
    input.oninput=update;
    controls.addEventListener('change',update);
    const use=button(ui.actions,'Use selection',()=>{
      const text=selectedText();
      if(!text){ui.status.textContent='Select text on the page first.';return}
      input.value=text;update();
    });
    use.onmousedown=e=>e.preventDefault();
    update();
    if(!initial)input.focus();
    return update;
  }
  return {ui,field,controls,input,result,show,start};
}
function formatNumber(value){
  if(!Number.isFinite(value))throw Error('That result is outside the supported range.');
  return String(Number.isInteger(value)?value:Number(value.toPrecision(15)));
}
