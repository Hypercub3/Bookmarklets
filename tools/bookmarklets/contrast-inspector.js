const ui=panel('contrast-inspector','Contrast Inspector');
const {results}=browse(ui,455);
const list=results();
node(ui.root,'style','.results article{margin:7px 0;background:#f2f6fc;padding:12px;border-radius:10px}.results b{font-size:18px}.results p{margin:4px 0}');
function luminance(rgb){
  const [r,g,b]=rgb.map(n=>n/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
  return r*0.2126+g*0.7152+b*0.0722;
}
function inspect(elements){
  list.replaceChildren();
  const seen=new Set();
  for(const el of elements){
    const s=getComputedStyle(el);
    const fg=rgba(s.webkitTextFillColor||s.color);
    const {rgb,uncertain,white}=backdrop(el);
    const ink=rgb.map((c,i)=>c+(fg[i]-c)*fg[3]/255);
    const large=parseFloat(s.fontSize)>=(parseFloat(s.fontWeight)>=700?56/3:24);
    const key=[hexColor(ink),hexColor(rgb),large,uncertain,white,s.textShadow].join('|');
    if(seen.has(key))continue;
    seen.add(key);
    const a=luminance(ink),b=luminance(rgb);
    const ratio=(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const row=node(list,'article');
    if(uncertain||s.textShadow!=='none'){
      node(row,'b','Complex background or text effect');
      node(row,'p','Images, shadows, opacity or filters can change the rendered colors. No reliable ratio.');
      continue;
    }
    node(row,'b',ratio.toFixed(2)+':1 · '+(large?'Large':'Normal')+' text');
    for(const [label,value] of [['Text',ink],['Background',rgb]]){
      const line=node(row,'p');paintChip(line,hexColor(value));line.append(label+' '+hexColor(value));
    }
    node(row,'span','AA '+(ratio>=(large?3:4.5)?'passes':'fails')+' · AAA '+(ratio>=(large?4.5:7)?'passes':'fails'));
    if(white)node(row,'small','Assumes a white page behind transparent backgrounds.').style.display='block';
  }
  ui.status.textContent=seen.size?'Estimated from computed CSS colors. Select other text to check again.':'Select text on the page or use Pick element.';
}
const pick=elementPicker(ui,el=>inspect([el]));
function check(){
  pick(false);
  const sel=getSelection(),elements=new Set();
  if(sel?.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    const root=range.commonAncestorContainer;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    for(let n=root;n;n=walker.nextNode()){
      if(n.nodeType!==3||!range.intersectsNode(n))continue;
      const text=n.data.slice(n===range.startContainer?range.startOffset:0,n===range.endContainer?range.endOffset:n.length);
      const el=n.parentElement;
      if(text.trim()&&el?.getClientRects().length&&getComputedStyle(el).visibility==='visible')elements.add(el);
    }
  }
  inspect(elements);
}
button(ui.actions,'Check selection',check).onmousedown=e=>e.preventDefault();
check();
