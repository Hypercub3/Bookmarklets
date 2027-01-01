function watchScope(ignore){
  const ui=panel(ignore?'changes-ignore':'changes-section',ignore?'Page changes · Ignore elements':'Page changes · Selected section');
  const store=pageStore(ui);if(!store)return;
  const {field,results}=browse(ui,490);
  const selector=field(ignore?'CSS selectors to ignore':'Section CSS selector','text');
  selector.placeholder=ignore?'.advert, #clock':'#story';
  const live=field('Compare every 5 seconds while open','checkbox');
  const view=results();
  let saved=store.saved?.lines&&Array.isArray(store.saved.lines)?store.saved:null;
  function path(el){
    const parts=[];
    while(el&&el!==document.body){
      if(el.id){parts.unshift('#'+CSS.escape(el.id));break}
      const siblings=[...el.parentNode.children].filter(n=>n.localName===el.localName);
      parts.unshift(CSS.escape(el.localName)+(siblings.length>1?':nth-of-type('+(siblings.indexOf(el)+1)+')':''));
      el=el.parentElement;
    }
    return parts.join(' > ');
  }
  const sel=getSelection();
  const parent=sel?.rangeCount&&!sel.isCollapsed?sel.getRangeAt(0).commonAncestorContainer:null;
  const section=(parent?.nodeType===1?parent:parent?.parentElement)?.closest('p,article,section,main,div,li,table,pre,blockquote');
  selector.value=saved?.selector||(!ignore&&section?path(section):'');
  const pick=elementPicker(ui,el=>{
    const key=path(el);
    selector.value=ignore&&selector.value.trim()?selector.value.trim()+', '+key:key;
    compare();
  });
  function snapshot(){
    const query=selector.value.trim();
    if(!query)throw Error('Pick an element or enter a CSS selector.');
    let matches;
    try{matches=document.body.querySelectorAll(query)}catch{throw Error('Check your CSS selector.')}
    if(!ignore&&matches.length!==1)throw Error(matches.length?'Choose a selector matching just one section.':'Section not found. The saved snapshot was kept.');
    const blocked=ignore?new Set(matches):new Set();
    const root=ignore?document.body:matches[0];
    const chunks=[];
    function read(el){
      if(blocked.has(el)||el.matches('script,style,noscript,template,textarea,select,[hidden]'))return;
      const s=getComputedStyle(el);
      if(s.display==='none'||s.visibility==='hidden'||s.contentVisibility==='hidden')return;
      const block=!s.display.startsWith('inline')&&s.display!=='contents'||el.tagName==='BR';
      if(block)chunks.push('\n');
      for(const child of el.childNodes){
        if(child.nodeType===3)chunks.push(child.data.replace(/\s+/g,' '));
        else if(child.nodeType===1)read(child);
      }
      if(block)chunks.push('\n');
    }
    read(root);
    const lines=chunks.join('').split('\n').map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
    if(!lines.length)throw Error('No visible text in this scope.');
    return {lines,selector:query,time:Date.now(),matches:matches.length};
  }
  function compare(){
    view.replaceChildren();save.disabled=true;forget.disabled=!saved;
    let current;
    try{current=snapshot()}catch(e){ui.status.textContent=e.message;return}
    save.disabled=false;
    const same=saved&&current.selector===saved.selector;
    save.textContent=same?'Update snapshot':saved?'Replace snapshot':'Save snapshot';
    if(!same){
      node(view,'p',current.lines.slice(0,6).join('\n')).style.whiteSpace='pre-line';
      ui.status.textContent=current.lines.length+' lines'+(ignore?' · '+current.matches+' ignored elements':'')+'. This site can read saved text. Avoid sensitive pages.';
      return;
    }
    const positions=new Map();
    saved.lines.forEach((line,i)=>{
      if(!positions.has(line))positions.set(line,[]);
      positions.get(line).push(i);
    });
    const tails=[];
    for(let j=current.lines.length-1;j>=0;j--){
      const i=positions.get(current.lines[j])?.pop();
      if(i===undefined)continue;
      let lo=0,hi=tails.length;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(tails[mid].i>i)lo=mid+1;else hi=mid;
      }
      tails[lo]={i,j,next:tails[lo-1]};
    }
    function line(value,add){
      const p=node(view,'p',(add?'+ ':'− ')+value);
      p.style.cssText='padding:6px;margin:3px 0;'+(add?'background:#dcfce7;color:#14532d':'background:#fee2e2;color:#881337');
    }
    let i=0,j=0;
    for(let match=tails.at(-1);;match=match.next){
      while(i<(match?.i??saved.lines.length))line(saved.lines[i++],false);
      while(j<(match?.j??current.lines.length))line(current.lines[j++],true);
      if(!match)break;
      i++;j++;
    }
    const added=current.lines.length-tails.length,removed=saved.lines.length-tails.length;
    ui.status.textContent=(added||removed?added+' added · '+removed+' removed':'No text changes.')+' · '+new Date(saved.time).toLocaleString();
  }
  button(ui.actions,'Compare',compare);
  const save=button(ui.actions,'Save snapshot',()=>{
    try{
      const now=snapshot();
      if(saved&&saved.selector!==now.selector&&!confirm('Replace the saved snapshot for this mode?'))return;
      if(store.write(now)){saved=now;compare();ui.status.textContent='Snapshot saved. Run again or choose Compare.'}
    }catch(e){ui.status.textContent=e.message}
  });
  const forget=button(ui.actions,'Delete snapshot',()=>{
    if(confirm('Delete this snapshot?')&&store.write(null)){saved=null;compare()}
  });
  selector.oninput=compare;
  const timer=setInterval(()=>{if(live.checked&&!document.hidden)compare()},5000);
  ui.signal.addEventListener('abort',()=>clearInterval(timer));
  compare();
}
