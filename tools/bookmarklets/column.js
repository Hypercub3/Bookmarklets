function column(wide){
  const other=wide?'narrow-mode':'wide-mode';
  document.getElementById('hc-'+other)?.shadowRoot?.querySelector('.close')?.click();
  const ui=panel(wide?'wide-mode':'narrow-mode',wide?'Wide Mode':'Narrow Mode');
  const selection=getSelection();
  const selector='article,main,[role=main],.entry-content,.post-content';
  const selected=selection&&!selection.isCollapsed?selection.anchorNode?.parentElement?.closest(selector):null;
  const root=selected||document.querySelector('article')||document.querySelector('main,[role=main],.entry-content,.post-content')||document.body;
  const targets=[root];
  if(wide){
    for(let p=root.parentElement;p&&p!==document.documentElement;p=p.parentElement){
      const css=getComputedStyle(p);
      if(/flex|grid/.test(css.display))break;
      if(css.maxWidth!=='none'||p.clientWidth<innerWidth*.9)targets.push(p);
    }
    for(const el of root.querySelectorAll('p,.entry-content,.post-content,.prose'))if(getComputedStyle(el).maxWidth!=='none')targets.push(el);
  }
  const saved=[];
  const slider=node(ui.body,'input');
  slider.type='range';slider.style.width='100%';slider.min=wide?60:35;slider.max=100;slider.value=wide?96:65;
  slider.setAttribute('aria-label','Column width');
  function reset(){
    for(const [el,key,value,priority] of saved.splice(0).reverse())el.style.setProperty(key,value,priority);
  }
  function apply(){
    reset();
    const width=slider.value+(wide?'vw':'ch');
    for(const el of targets){
      const styles={'width':'100%','max-width':el===root?'min(100%, '+width+')':'100%','box-sizing':'border-box','margin-inline':'auto'};
      for(const [key,val] of Object.entries(styles)){
        saved.push([el,key,el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]);
        el.style.setProperty(key,val,'important');
      }
    }
    ui.status.textContent='Maximum width: '+width+'. Close to restore.';
  }
  slider.oninput=apply;ui.signal.onabort=reset;apply();
}
