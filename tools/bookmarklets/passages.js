function scan(root=document.body){
  let text='';
  const runs=[];
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n;n=walker.nextNode();){
    const p=n.parentElement;
    if(!p||p.closest('script,style,noscript,textarea,select,button,[hidden],svg,template')||p.isContentEditable||!p.getClientRects().length)continue;
    runs.push({node:n,start:text.length,end:text.length+n.length});
    text+=n.data;
  }
  return {text,runs};
}
function selected(doc){
  const sel=getSelection();
  if(!sel?.rangeCount||sel.isCollapsed)return;
  const r=sel.getRangeAt(0);
  let a,b;
  for(const {node,start,end} of doc.runs){
    if(!r.intersectsNode(node))continue;
    if(a===undefined)a=start+(node===r.startContainer?r.startOffset:0);
    b=node===r.endContainer?start+r.endOffset:end;
  }
  if(a===undefined||!doc.text.slice(a,b).trim())return;
  return [a,b];
}
function highlight(doc,a,b,term,color='#ffe680',saved=false){
  const id=Math.random().toString(36).slice(2);
  let count=0;
  for(const {node,start,end} of doc.runs){
    if(start>=b)break;
    if(end<=a||!node.isConnected)continue;
    const from=Math.max(0,a-start),to=Math.min(node.length,b-start);
    if(from>=to||!node.data.slice(from,to).trim())continue;
    if(to<node.length)node.splitText(to);
    const part=from?node.splitText(from):node;
    const el=document.createElement('span');
    if(saved)el.dataset.hcSaved='1';
    el.dataset.hcTerm=term;el.dataset.hcMatch=id;
    el.style.cssText='background-color:'+color+'!important;color:#111827!important;border-radius:2px';
    part.replaceWith(el);el.append(part);count++;
  }
  return count;
}
function blocks(){
  const groups=[];
  let prior,group;
  for(const {node} of scan().runs){
    const parent=node.parentElement.closest('p,li,blockquote,h1,h2,h3,h4,h5,h6,td,th,div,article,main,section,body,pre,figcaption,dt,dd');
    if(!group||prior!==parent){
      group={runs:[],text:''};groups.push(group);prior=parent;
    }
    const start=group.text.length;
    group.text+=node.data;
    group.runs.push({node,start,end:group.text.length});
  }
  return groups;
}
function phrase(){
  return getSelection()?.toString().trim()||prompt('Find a word or phrase')?.trim();
}
