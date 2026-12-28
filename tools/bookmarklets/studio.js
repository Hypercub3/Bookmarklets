function studio(ui){
  const {body,actions,signal}=ui;
  const say=text=>ui.status.textContent=text;
  if(!ui.root.querySelector('style + section ~ style'))node(ui.root,'style','section{width:min(430px,100vw - 24px)}label{display:flex;align-items:center;gap:8px;justify-content:space-between;margin:9px 0}input,select{font:inherit;min-width:0;max-width:65%;padding:6px;border:1px solid #bed0e2;border-radius:6px}input[type=number]{width:95px}input[type=range]{width:55%}canvas,img{max-width:100%}article{border-top:1px solid #d8e2ee;padding:9px 0;overflow-wrap:anywhere}footer{margin-top:8px}small{display:block;color:#50617a}button{overflow-wrap:anywhere;max-width:100%}');
  function field(name,value,min,max,step=1,type='number'){
    const el=node(node(body,'label',name),'input');
    el.type=type;el.setAttribute('aria-label',name);
    if(min!=null)Object.assign(el,{min,max,step});
    if(type==='checkbox')el.checked=value;else el.value=value;
    return el;
  }
  function range(name,value,min,max,change,step=1){
    const el=field(name,value,min,max,step,'range');
    const out=node(el.parentNode,'small',value);
    el.oninput=()=>{out.textContent=el.value;change(+el.value)};
    return el;
  }
  function choose(name,labels,change){
    const el=node(node(body,'label',name),'select');
    el.setAttribute('aria-label',name);
    labels.forEach(label=>node(el,'option',label));
    el.onchange=()=>change?.(el.selectedIndex);
    return el;
  }
  function act(name,fn,parent=actions){
    return button(parent,name,async e=>{
      try{await fn(e)}catch(err){say(err.name==='SecurityError'?'This site prevents pixel access.':err.message||'Unavailable on this page.')}
    });
  }
  function listen(target,type,fn){target.addEventListener(type,fn,{signal})}
  function clean(fn){signal.addEventListener('abort',fn,{once:true})}
  function interval(fn,ms=400){const id=setInterval(fn,ms);clean(()=>clearInterval(id));fn()}
  function temporary(el){
    const old=new Map();
    function restore(){
      for(const [key,[value,priority]] of old)el.style.setProperty(key,value,priority);
      old.clear();
    }
    clean(restore);
    return (styles={})=>{
      restore();
      for(const [key,value] of Object.entries(styles)){
        old.set(key,[el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]);
        el.style.setProperty(key,value,'important');
      }
    };
  }
  async function copy(value){
    try{await navigator.clipboard.writeText(value);say('Copied.')}
    catch{const t=node(body,'textarea');t.value=value;t.select();say('Copy the selected text manually.')}
  }
  function save(blob,name){
    if(!blob)throw Error('Could not encode this file.');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function clock(t){
    if(!Number.isFinite(t))return 'Live or unknown';
    const s=Math.floor(Math.max(0,t));
    return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');
  }
  return {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock};
}
