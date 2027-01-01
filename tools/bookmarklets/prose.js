const heading='h1,h2,h3,h4,h5,h6';
function readBlocks(root) {
  const blocks=[];
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let block;
  for (let n;n=walker.nextNode();) {
    const parent=n.parentElement;
    if (!visible(parent)) continue;
    const el=parent.closest(heading+',p,li,div,section,article,blockquote,pre,td,th,dt,dd,figcaption') || root;
    if (block?.el!==el) {
      block={el,text:'',runs:[],isHeading:el.matches(heading)};
      blocks.push(block);
    }
    if (n.previousSibling?.nodeName==='BR') block.text+='\n';
    block.runs.push({n,start:block.text.length});
    block.text+=n.data;
  }
  return blocks.filter(b=>b.text.trim());
}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'sentence'}):null;
function sentences(block) {
  const pieces=segmenter ? segmenter.segment(block.text) : [...block.text.matchAll(/[^.!?。！？\n]+[.!?。！？]*/gu)].map(m=>({index:m.index,segment:m[0]}));
  const result=[];
  for (const {segment,index} of pieces) {
    const text=segment.trim();
    if (text) result.push({block,text,index:index+segment.indexOf(text)});
  }
  return result;
}
function words(text) {
  return [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:[’'-][\p{L}\p{N}\p{M}]+)*/gu)];
}
function selectPassage(ui,{block,text,index}) {
  const end=index+text.length;
  const first=block.runs.findLast(r=>r.start<=index);
  const last=block.runs.findLast(r=>r.start<end);
  if (!first?.n.isConnected || !last?.n.isConnected || last.n.length<end-last.start || first.n.length<index-first.start) {
    ui.status.textContent='The page changed. Run the tool again.';return;
  }
  const range=document.createRange();
  range.setStart(first.n,index-first.start);
  range.setEnd(last.n,end-last.start);
  ui.locate(block.el);
  const sel=getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  window.scrollBy(0,range.getBoundingClientRect().top-innerHeight*.56);
}
