// Keep page-order offsets across inline tags and separate unrelated text blocks.
function textBlocks() {
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const pages=[];
  let block,page;
  for (let n; n=walker.nextNode();) {
    const p=n.parentElement;
    if (!p || p.isContentEditable || p.closest('script,style,noscript,template,textarea,button,select,[hidden],[aria-hidden=true],svg,[data-hc-reading]') ||
        !p.getClientRects().length || getComputedStyle(p).visibility!=='visible') continue;
    const owner=p.closest('p,li,blockquote,h1,h2,h3,h4,h5,h6,td,th,div,article,main,section,body,pre,figcaption,dt,dd');
    if (!page || owner!==block) {
      page={text:'',runs:[],owner};
      pages.push(page);
      block=owner;
    }
    if (n.previousSibling?.nodeName==='BR') page.text+='\n';
    page.runs.push({n,at:page.text.length,original:n.data});
    page.text+=n.data;
  }
  return pages.filter(p=>p.text.trim());
}
function literal(s) { return s.replace(/[.*+?^$}{()|[\]\\]/g,'\\$&'); }
function highlighter(id,title) {
  const ui=panel(id,title);
  const controls=browse(ui,380);
  const owner='span[data-hc-tool="'+id+'"]';
  const erase=()=>{
    for (const span of document.querySelectorAll(owner)) span.replaceWith(...span.childNodes);
  };
  const say=text=>ui.status.textContent=text;
  const tint=()=>{
    const color=controls.field('Highlight color','color');
    color.value='#ffe680';
    color.style.cssText='width:65px;height:35px;padding:3px;cursor:pointer';
    return color;
  };
  // Each match has one ID even when inline markup splits it across spans.
  function render(jobs) {
    if (jobs.length>5000) {say('Over 5,000 matches. Narrow the search and try again.');return;}
    const pages=new Set(jobs.map(job=>job.page));
    if ([...pages].some(page=>page.runs.some(r=>!r.n.isConnected || r.n.data!==r.original))) {
      say('The text changed. Try again.');return;
    }
    erase();
    let count=0;
    const batch=Math.random().toString(36).slice(2);
    for (const {page,start,end,term,color} of jobs.reverse()) {
      let marked=false;
      // Matches arrive in page order. Work backwards so offsets stay valid.
      page.cursor ??= page.runs.length-1;
      while (page.cursor>0 && page.runs[page.cursor].at>=end) page.cursor--;
      for (let i=page.cursor;i>=0;i--) {
        const {n,at}=page.runs[i];
        if (at+n.length<=start) break;
        const a=Math.max(0,start-at),b=Math.min(n.length,end-at);
        if (a>=b) continue;
        if (b<n.length) n.splitText(b);
        const part=a?n.splitText(a):n;
        const span=document.createElement('span');
        span.dataset.hcTool=id;
        span.dataset.hcTerm=term;
        span.dataset.hcMatch=batch+'-'+count;
        span.style.cssText='background-color:'+color+'!important;color:#111827!important;border-radius:2px';
        part.replaceWith(span);
        span.append(part);
        marked=true;
      }
      if (marked) count++;
    }
    say(count ? count+(count===1?' match highlighted.':' matches highlighted.') : 'No matches found.');
    return count;
  }
  function actions(run,onClear) {
    const apply=button(ui.actions,'Highlight',run);
    const clear=button(ui.actions,'Clear mine',()=>{erase();onClear?.();say('Cleared highlights from this tool.');});
    return busy=>{apply.disabled=clear.disabled=busy;};
  }
  return {...controls,body:ui.body,signal:ui.signal,say,tint,render,actions};
}
