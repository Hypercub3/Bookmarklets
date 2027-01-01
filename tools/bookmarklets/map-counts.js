const ui=panel('heading-map-counts','Heading Map · Section word counts');
const {field,results}=browse(ui,490);
const nested=field('Include subsections','checkbox');nested.checked=true;
const list=results();
let sections=[];
function render(){
  list.replaceChildren();
  for(const item of sections){
    const row=button(list,'',()=>item.heading.scrollIntoView({block:'start'}));
    const n=nested.checked?item.total:item.own;
    row.style.paddingLeft=10+Math.min(4,item.level-1)*12+'px';
    node(row,'b',item.heading.innerText.trim());
    node(row,'span','H'+item.level+' · '+n+(n===1?' word':' words'));
  }
  ui.status.textContent=sections.length?sections.length+' headings · '+sections.reduce((n,s)=>n+s.own,0)+' words excluding headings.':'No visible headings found.';
}
function count(){
  sections=[];
  const stack=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  let text='',block;
  function flush(){
    const n=text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length||0;
    if(stack.length)stack.at(-1).own+=n;
    for(const item of stack)item.total+=n;
    text='';
  }
  for(let el;el=walker.nextNode();){
    if(el.nodeType===1){
      if(el.tagName==='BR')text+=' ';
      if(!el.matches(headingSelector)||!readable(el)||!el.innerText.trim())continue;
      flush();
      const item={heading:el,level:+el.tagName[1],own:0,total:0};
      while(stack.length&&stack.at(-1).level>=item.level)stack.pop();
      stack.push(item);sections.push(item);
    }else{
      const p=el.parentElement;
      if(!stack.length||!readable(p)||p.closest(headingSelector))continue;
      const parent=p.closest('li,p,div,section,blockquote,pre,td,dt,dd,figcaption,article');
      if(parent!==block)flush();
      block=parent;text+=el.data;
    }
  }
  flush();render();
}
nested.onchange=render;
button(ui.actions,'Recount',count);
button(ui.actions,'Copy outline',async()=>{
  const text=sections.map(item=>'#'.repeat(item.level)+' '+item.heading.innerText.trim()+' · '+(nested.checked?item.total:item.own)).join('\n');
  if(!text)return;
  try{await navigator.clipboard.writeText(text);ui.status.textContent='Outline copied.'}catch{prompt('Copy outline',text)}
});
count();
