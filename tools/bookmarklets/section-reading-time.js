const ui=panel('section-reading-time','Section Reading Time');
const {field}=browse(ui,360);
const speed=field('Words per minute','number');
speed.min=50; speed.max=1500; speed.value=225;
const nested=field('Include subsections','checkbox');
nested.checked=true;
let sections=[];
function clear() { for (const s of sections) s.label.remove(); }
function draw() {
  if (!speed.value || !speed.checkValidity()) {
    ui.status.textContent='Enter a speed from 50 to 1,500 words per minute.';return;
  }
  for (const section of sections) {
    const count=nested.checked?section.total:section.own;
    const seconds=Math.ceil(count*60/speed.valueAsNumber);
    const time=(seconds>=60?Math.floor(seconds/60)+'m ':'')+seconds%60+'s';
    section.label.shadowRoot.firstChild.textContent=time;
    section.label.title=count.toLocaleString()+' words';
  }
  ui.status.textContent=sections.length?sections.length+' headings · Hover over a time for the word count.':'No visible headings found.';
}
function count() {
  clear();
  sections=[];
  const stack=[];
  // Count adjacent inline fragments together, including partially bold words.
  let block,buffer='';
  function flush() {
    if (stack.length && buffer) {
      const words=(buffer.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
      stack.at(-1).own+=words;
      for (const s of stack) s.total+=words;
    }
    buffer='';
  }
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  for (let n;n=walker.nextNode();) {
    if (n.nodeType===1) {
      if (n.tagName==='BR') buffer+=' ';
      if (!n.matches(headingSelector) || !readable(n) || !n.innerText.trim()) continue;
      flush();
      while (stack.length && stack.at(-1).heading.tagName>=n.tagName) stack.pop();
      const section={heading:n,own:0,total:0,label:readingLabel('')};
      stack.push(section);
      sections.push(section);
    } else if (stack.length && !n.parentElement.closest(headingSelector)) {
      if (!n.data.trim()) { buffer+=' '; continue; }
      if (!readable(n.parentElement)) continue;
      const parent=n.parentElement.closest('p,div,li,dd,dt,td,th,section,pre,blockquote,figcaption,article');
      if (parent!==block) flush();
      block=parent;
      buffer+=n.data;
    }
  }
  flush();
  for (const s of sections) s.heading.append(s.label);
  draw();
}
speed.oninput=nested.onchange=draw;
button(ui.actions,'Recount',count);
ui.signal.onabort=clear;
count();
