const initial=getSelection()?.toString().trim();
const ui=panel('side-by-side-reader','Side-by-Side Reader');
const {field}=browse(ui,1280);
node(ui.root,'style',[
  '.panes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
  '.pane{min-width:0}.text{height:58dvh;overflow:auto;overscroll-behavior:contain;white-space:pre-wrap;',
  'font:17px/1.65 Georgia,serif;border:1px solid #cad7e7;border-radius:10px;margin-top:10px;padding:16px;background:#fbfcfe}',
  '@media(max-width:620px){.panes{gap:6px}.text{font:15px/1.5 system-ui;padding:6px;height:48dvh}.pane button{padding:6px}}'
].join(''));
const main=document.querySelector('article') || document.querySelector('main') || document.body;
const headings=[...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h=>h.getClientRects().length && h.innerText.trim());
function read(index) {
  if (!headings[index]) return main.innerText;
  const start=headings[index];
  const end=headings.slice(index+1).find(h=>h.tagName<=start.tagName);
  const range=document.createRange();
  range.selectNodeContents(main);
  range.setStartBefore(start);
  if (end) range.setEndBefore(end);
  const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
  walker.currentNode=start;
  let text='',last;
  for (let n;n=walker.nextNode();) {
    if (!range.intersectsNode(n)) break;
    const el=n.parentElement;
    if (el.closest('script,style,noscript,textarea,select,svg,[hidden]') ||
        !el.getClientRects().length || getComputedStyle(el).visibility!=='visible') continue;
    const block=el.closest('p,li,div,blockquote,pre,h1,h2,h3,h4,h5,h6,td,th,figcaption');
    if (block!==last) text+='\n\n';
    else if (n.previousSibling?.nodeName==='BR') text+='\n';
    text+=n.data;
    last=block;
  }
  return text.trim().replace(/\n\s*\n/g,'\n\n');
}
const panes=node(ui.body,'div');
panes.className='panes';
for (const [i,label] of ['Left','Right'].entries()) {
  const pane=node(panes,'div');
  pane.className='pane';
  const picker=field(label+' section','select',pane);
  for (const h of headings) node(picker,'option',h.innerText.trim().slice(0,100));
  node(picker,'option','Whole article');
  const capture=node(picker,'option','Selected passage');
  capture.disabled=true;
  const use=button(pane,'Use selection',()=>{
    const selection=getSelection();
    const text=selection?.toString().trim();
    if (!text || !document.body.contains(selection.anchorNode)) {
      ui.status.textContent='Select text on the original page first.';return;
    }
    setPassage(text);
    ui.status.textContent=label+' passage updated.';
  });
  use.onmousedown=e=>e.preventDefault();
  use.setAttribute('aria-label','Use selection on the '+label.toLowerCase());
  const view=node(pane,'div');
  view.className='text';
  view.tabIndex=0;
  view.setAttribute('aria-label',label+' reading pane');
  let passage;
  function setPassage(text) {
    passage=text;
    capture.disabled=false;
    capture.selected=true;
    picker.onchange();
  }
  picker.onchange=()=>{
    view.textContent=capture.selected?passage:read(picker.selectedIndex);
    view.scrollTop=0;
  };
  picker.selectedIndex=Math.min(i,headings.length);
  if (!i && initial) setPassage(initial);
  else picker.onchange();
}
ui.status.textContent='Minimize to select a passage on the page, then expand and choose Use selection.';
