function articleText() {
  const root = document.querySelector('article') || document.querySelector('main') || document.body;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const runs = [];
  let text = '', previous;
  for (let n; n=walker.nextNode();) {
    const el = n.parentElement;
    if (!el || el.closest('script,style,template,noscript,select,textarea,button,svg,[hidden]') ||
        !el.getClientRects().length || getComputedStyle(el).visibility!=='visible') continue;
    const block = el.closest('p,li,div,h1,h2,h3,h4,h5,h6,section,td,th,blockquote,pre,dt,dd,figcaption');
    if (block!==previous && text) text+='\n';
    previous = block;
    runs.push({n,start:text.length});
    text+=n.data;
  }
  function jump(start, length) {
    const a = runs.findLast(r => r.start<=start);
    const b = runs.findLast(r => r.start<start+length);
    if (!a?.n.isConnected || !b?.n.isConnected) return;
    const range = document.createRange();
    range.setStart(a.n, Math.min(a.n.length,start-a.start));
    range.setEnd(b.n, Math.min(b.n.length,start+length-b.start));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    a.n.parentElement.scrollIntoView({block:'center'});
    window.scrollBy(0,range.getBoundingClientRect().top-innerHeight*.75);
  }
  return {text,root,jump};
}
