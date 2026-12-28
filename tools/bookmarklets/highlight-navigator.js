const ui=panel('highlight-navigator','Highlight Navigator');
node(ui.root,'style','article{border-top:1px solid #dbe3ee;margin-top:10px;padding-top:9px}strong{overflow-wrap:anywhere}input{width:32px;height:32px;padding:0;border:0}header{margin:5px 0}button{padding:6px 9px}');
const current=new Map();
function refresh(){
  ui.body.replaceChildren();
  const terms=byTerm();
  for(const [name,first] of current)if(!first.isConnected||!terms.has(name))current.delete(name);
  ui.status.textContent=terms.size?terms.size+' terms · '+marks().length+' matches':'No labeled highlights found.';
  for(const [name,items] of terms){
    let i=items.findIndex(item=>item.first===current.get(name));
    const box=node(ui.body,'article');
    node(box,'strong',name);
    const row=node(box,'header'),color=node(row,'input');
    color.type='color';color.setAttribute('aria-label','Color for '+name);
    const rgb=getComputedStyle(items[0].first).backgroundColor.match(/\d+/g);
    if(rgb)color.value='#'+rgb.slice(0,3).map(x=>Number(x).toString(16).padStart(2,'0')).join('');
    const move=step=>{
      i=i<0?(step>0?0:items.length-1):(i+items.length+step)%items.length;
      counter.textContent=(i+1)+' / '+items.length;
      current.set(name,items[i].first);jump(items[i]);
    };
    button(row,'←',()=>move(-1)).setAttribute('aria-label','Previous '+name);
    const counter=node(row,'span',(i+1)+' / '+items.length);
    button(row,'→',()=>move(1)).setAttribute('aria-label','Next '+name);
    const tools=node(box,'footer');
    let hidden=!!items[0].first.dataset.hcHidden;
    function toggle(hide){
      for(const m of items)for(const el of m.parts){
        if(hide&&!el.dataset.hcHidden){
          el.dataset.hcHidden=JSON.stringify(el.style.cssText);
          el.style.cssText='background:transparent!important;color:inherit!important;box-shadow:none!important';
        }else if(!hide&&el.dataset.hcHidden){
          el.style.cssText=JSON.parse(el.dataset.hcHidden);delete el.dataset.hcHidden;
        }
      }
      hidden=hide;visibility.textContent=hidden?'Show':'Hide';
    }
    const visibility=button(tools,hidden?'Show':'Hide',()=>toggle(!hidden));
    color.oninput=()=>{toggle(false);paint(items,color.value)};
    button(tools,'Remove',()=>{removeMarks(items)});
  }
}
button(ui.actions,'Refresh',refresh);refresh();

const selector='span[data-hc-term],span[data-highlighted-term-bkmk],span[data-highlight-term]';
const relevant=n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector));
let pending=0;
const observer=new MutationObserver(records=>{
  if(records.some(r=>r.target===document.documentElement))pair();
  if(pending)return;
  if(!ui.host.isConnected){ui.close();return}
  if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(relevant))){
    pending=requestAnimationFrame(()=>{pending=0;refresh()});
  }
});
observer.observe(document.documentElement,{subtree:true,childList:true,
  attributeFilter:['data-hc-term','data-highlighted-term-bkmk','data-highlight-term','data-hc-match']});
ui.signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(pending)});


function pair(){
  ui.host.toggleAttribute('data-paired',!!document.getElementById('hc-persistent-highlighter'));
}
pair();
node(ui.root,'style',`
  :host([data-paired]){left:12px!important;right:auto!important}
  @media(max-width:770px){
    :host([data-paired]){top:auto!important;bottom:12px!important}
    :host([data-paired]) section{max-height:calc(35dvh - 18px)}
  }
`);
