function usable(el) {
  return !el.closest('script,style,noscript,template,button,select,textarea,[hidden],[aria-hidden=true],svg') &&
    getComputedStyle(el).display!=='none' && getComputedStyle(el).visibility==='visible';
}
function pageLists() {
  return [...document.querySelectorAll('ol,ul')].filter(el=>usable(el) && el.getClientRects().length &&
    !el.parentElement.closest('ol,ul') && el.querySelector('li'));
}
// Collect only a list item's own text. Children are formatted separately.
function listLines(list,checklist,range=null,depth=0) {
  const lines=[];
  const items=[...list.children].filter(el=>el.tagName==='LI');
  const step=list.reversed?-1:1;
  let number=list.reversed && !list.hasAttribute('start')?items.length:list.start;
  for (const li of items) {
    if (li.hasAttribute('value')) number=li.value;
    const prefix=list.tagName==='OL'?number+'. ':'- ';
    number+=step;
    if (!usable(li) || (range && !range.intersectsNode(li))) continue;
    let label='',checked=false,selected=false;
    const children=[];
    function collect(n) {
      if (n.nodeType===3) {
        label+=n.data;
        if (range && range.intersectsNode(n) && n.data.trim()) selected=true;
        return;
      }
      if (n.nodeType!==1 || !usable(n)) return;
      if (n.matches('ul,ol')) {children.push(n);return;}
      if (n.matches('input[type=checkbox]')) checked=n.checked;
      if (n.matches('br,p,div')) label+=' ';
      for (const child of n.childNodes) collect(child);
      if (n.matches('p,div')) label+=' ';
    }
    collect(li);
    label=label.replace(/\s+/g,' ').trim();
    const include=label && (!range || selected);
    if (include) {
      if (checklist) {
        if (/^\[[xX]\]\s/.test(label)) checked=true;
        label=label.replace(/^\[[ xX]\]\s+/,'');
      }
      lines.push('  '.repeat(depth)+(checklist?(checked?'- [x] ':'- [ ] '):prefix)+label);
    }
    for (const child of children) lines.push(...listLines(child,checklist,range,depth+(include?1:0)));
  }
  return lines;
}
