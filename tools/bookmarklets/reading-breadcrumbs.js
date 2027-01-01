const ui=panel('reading-breadcrumbs','Reading Breadcrumbs');
ui.host.style.setProperty('top','auto','important');
ui.host.style.setProperty('bottom','12px','important');
node(ui.root,'style',[
  'section{width:fit-content;max-width:min(790px,100vw - 24px);padding:7px;display:flex;align-items:center;gap:6px;border-radius:12px}',
  'header{order:2}header strong,footer,p:empty{display:none}p{margin:4px}',
  'nav{display:flex;align-items:center;flex-wrap:wrap;gap:4px;max-height:32dvh;overflow:auto}',
  'nav button{font-weight:500;max-width:min(230px,65vw);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  'button[aria-current]{background:#174992;color:white;font-weight:650}'
].join(''));
const trail=node(ui.body,'nav');
trail.setAttribute('aria-label','Current heading path');
let headings=[],active,frame,dirty=true;
function update() {
  frame=0;
  if (dirty) {
    headings=headingList(document.body);
    dirty=false;
  }
  const stack=[];
  const threshold=Math.min(48,innerHeight*.08);
  for (const h of headings) {
    if (!h.isConnected || !h.getClientRects().length || h.getBoundingClientRect().top>threshold) continue;
    while (stack.length && stack.at(-1).tagName>=h.tagName) stack.pop();
    stack.push(h);
  }
  const buttons=trail.querySelectorAll('button');
  if (active===stack.at(-1) && stack.length && stack.length===buttons.length &&
      stack.every((h,i)=>buttons[i].heading===h && buttons[i].textContent===h.innerText.trim())) return;
  active=stack.at(-1);
  trail.replaceChildren();
  if (!headings.length) {ui.status.textContent='No visible headings found.';return;}
  ui.status.textContent='';
  if (!active) {
    button(trail,'First heading ↓',()=>headings[0].scrollIntoView({block:'start'}));
    return;
  }
  for (const h of stack) {
    if (trail.childElementCount) node(trail,'span','›').setAttribute('aria-hidden','true');
    const b=button(trail,h.innerText.trim(),()=>h.scrollIntoView({block:'start'}));
    b.heading=h;
    b.title=b.textContent;
    if (h===active) b.setAttribute('aria-current','location');
  }
  trail.scrollTop=trail.scrollHeight;
}
function schedule() { if (!frame) frame=requestAnimationFrame(update); }
function refresh() {
  dirty=true;
  schedule();
}
const observer=new MutationObserver(refresh);
observer.observe(document.body,{childList:true,subtree:true,characterData:true});
document.addEventListener('scroll',schedule,{signal:ui.signal,capture:true,passive:true});
window.addEventListener('resize',refresh,{signal:ui.signal});
ui.signal.onabort=()=>{observer.disconnect();cancelAnimationFrame(frame);};
refresh();
