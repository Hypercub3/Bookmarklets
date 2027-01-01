// Rebuild readable content in an inert document without transferring page code or styles.
function portableContent(root,range=null,annotations=new Map()) {
  const doc=document.implementation.createHTMLDocument('');
  const content=doc.createElement('div');
  const skip='script,style,noscript,template,iframe,object,embed,canvas,svg,audio,video,button,input,select,textarea,dialog,[hidden],[inert],[aria-hidden=true],[data-hc-reading]';
  const clutter='nav,aside,footer,form,[role=navigation],[role=banner],[role=advertisement],.advertisement,.share-buttons,.sidebar,.newsletter';
  const tags='h1 h2 h3 h4 h5 h6 p div section article br hr strong b em i u s del mark small code pre sup sub blockquote ol ul li dl dt dd table thead tbody tfoot tr th td caption figure figcaption a'.split(' ');
  function visit(n,parent) {
    if (range && !range.intersectsNode(n)) return;
    if (n.nodeType===3) {
      const start=range?.startContainer===n?range.startOffset:0;
      const end=range?.endContainer===n?range.endOffset:n.length;
      parent.append(n.data.slice(start,end));
      return;
    }
    if (n.nodeType!==1 || n.matches(skip) || (!range && n.matches(clutter))) return;
    const style=getComputedStyle(n);
    if (style.display==='none' || style.visibility==='hidden' || style.contentVisibility==='hidden') return;
    const note=annotations.get(n);
    const tag=note?'mark':n.localName;
    if (tag==='img') {if(n.alt) parent.append('['+n.alt+']');return;}
    let dest=parent;
    if (tags.includes(tag)) {
      const el=doc.createElement(tag);
      if (tag==='a') {
        try {
          const url=new URL(n.getAttribute('href') || '',document.baseURI);
          if (n.getAttribute('href')?.trim() && /^(https?:|mailto:|tel:)$/.test(url.protocol) && !url.username && !url.password) {
            el.href=url.href;
            el.rel='noreferrer noopener';
          }
        } catch {}
      }
      if (tag==='td' || tag==='th') {el.colSpan=n.colSpan;el.rowSpan=n.rowSpan;}
      if (tag==='ol') {
        if(n.hasAttribute('start')) el.start=n.start;
        el.reversed=n.reversed;
      }
      if (tag==='li' && n.hasAttribute('value')) el.value=n.value;
      parent.append(el);
      dest=el;
    }
    for (const child of n.childNodes) visit(child,dest);
    if (note?.last) {
      const number=doc.createElement('sup');
      number.textContent='['+note.number+']';
      parent.append(number);
    }
  }
  visit(root,content);
  return content;
}
