const ui=panel('highlight-navigator','Highlight Navigator');
node(ui.root,'style','article{border-top:1px solid #dbe3ee;margin-top:10px;padding-top:9px}strong{overflow-wrap:anywhere}input{width:32px;height:32px;padding:0;border:0}header{margin:5px 0}button{padding:6px 9px}');
function refresh(){
  ui.body.replaceChildren();
  const terms=byTerm();
  ui.status.textContent=terms.size?terms.size+' terms · '+marks().length+' matches':'No labeled highlights found.';
  for(const [name,items] of terms){
    let i=-1;
    const box=node(ui.body,'article');
    node(box,'strong',name);
    const row=node(box,'header'),color=node(row,'input');
    color.type='color';color.setAttribute('aria-label','Color for '+name);
    const rgb=getComputedStyle(items[0].first).backgroundColor.match(/\d+/g);
    if(rgb)color.value='#'+rgb.slice(0,3).map(x=>Number(x).toString(16).padStart(2,'0')).join('');
    const move=step=>{
      i=i<0?(step>0?0:items.length-1):(i+items.length+step)%items.length;
      counter.textContent=(i+1)+' / '+items.length;
      jump(items[i]);
    };
    button(row,'←',()=>move(-1)).setAttribute('aria-label','Previous '+name);
    const counter=node(row,'span','0 / '+items.length);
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
    button(tools,'Remove',()=>{removeMarks(items);refresh()});
  }
}
button(ui.actions,'Refresh',refresh);refresh();
