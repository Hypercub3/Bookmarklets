const selected=getSelection()?.toString().trim();
const main=document.querySelector('article')||document.querySelector('main')||document.body;
const ui=panel('concordance','Concordance');
const input=node(node(ui.body,'label','Word or phrase'),'input');
input.type='search';input.style.cssText='width:100%;font:inherit;padding:8px';
input.value=selected||'';
const results=node(ui.body,'div');
node(ui.root,'style','section{max-height:55dvh}main button{display:grid;grid-template-columns:1fr auto 1fr;gap:4px;width:100%;font:13px/1.4 system-ui;padding:8px 2px;border-radius:0;border-bottom:1px solid white}main span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}main span:first-child{text-align:right;direction:rtl}mark{max-width:105px;overflow-wrap:anywhere}');
function search(){
  results.replaceChildren();
  const term=input.value.trim().replace(/\s+/g,' ');
  if(!term){ui.status.textContent='Enter a word or phrase.';return}
  const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
  let text='',last;
  const runs=[];
  for(let t;t=walker.nextNode();){
    const p=t.parentElement;
    if(!p||p.closest('script,style,textarea,noscript,template,[hidden]')||!p.getClientRects().length||getComputedStyle(p).visibility==='hidden')continue;
    const block=p.closest('p,li,div,section,h1,h2,h3,h4,h5,h6,td,blockquote,pre');
    if(last!==block&&text&&!/\s$/.test(text))text+=' ';
    last=block;
    for(const part of t.data.matchAll(/\S+|\s+/g)){
      const blank=/^\s/.test(part[0]);
      if(blank&&text.endsWith(' '))continue;
      runs.push({at:text.length,t,offset:part.index});
      text+=blank?' ':part[0];
    }
  }
  const regex=new RegExp(term.replace(/[.*+?^$}{()|[\]\\]/g,'\\$&'),'giu');
  let count=0,r=0;
  const rows=node(results,'main');
  for(const m of text.matchAll(regex)){
    const start=m.index,end=start+m[0].length;
    while(r+1<runs.length&&runs[r+1].at<=start)r++;
    const a=runs[r];
    while(r+1<runs.length&&runs[r+1].at<end)r++;
    const b=runs[r];
    const row=button(rows,'',()=>{
      if(!a.t.isConnected||!b.t.isConnected){search();return}
      const range=document.createRange();
      range.setStart(a.t,a.offset+start-a.at);range.setEnd(b.t,b.offset+end-b.at);
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      window.scrollBy(0,range.getBoundingClientRect().top-innerHeight*.72);
      ui.status.textContent='Match '+index+' of '+count;
    });
    const index=++count;
    const before=text.slice(Math.max(0,start-55),start),after=text.slice(end,end+55);
    node(node(row,'span'),'bdi',before);
    node(row,'mark',m[0]);node(row,'span',after);
    row.title=before+m[0]+after;
  }
  ui.status.textContent=count+' matches · Choose a row to select the passage.';
}
button(ui.actions,'Find',search);
input.onkeydown=e=>{if(e.key==='Enter')search()};
if(selected)search();else input.focus();
