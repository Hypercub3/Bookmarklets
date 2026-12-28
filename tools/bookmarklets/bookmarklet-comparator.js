const ui=workbench('bookmarklet-comparator','Bookmarklet Comparator');
const a=ui.field('First bookmarklet',ui.selection),b=ui.field('Second bookmarklet');
const view=node(ui.body,'div');
function format(code){
  const parts=code.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60|\/\/[^\n]*|\/\*[\s\S]*?\*\/|[\w$]+|[^\s]/g)||[];
  let line=[],lines=[];
  for(const part of parts){
    line.push(part);
    if([';','{','}'].includes(part)||part.startsWith('//')){lines.push(line.join(' '));line=[]}
  }
  if(line.length)lines.push(line.join(' '));
  return lines;
}
ui.action('Compare',()=>{
  view.replaceChildren();
  const first=decode(a.value),second=decode(b.value);
  const x=format(first),y=format(second);
  let i=0,j=0,n=0;
  function row(sign,line,color){
    const pre=node(view,'pre',sign+' '+line);
    pre.style.cssText='background:'+color+';padding:5px;margin:2px 0';
    if(sign!==' ')n++;
  }
  while(i<x.length||j<y.length){
    if(x[i]===y[j]){row(' ',x[i++],'#eef2f6');j++;continue}
    if(j===y.length||i<x.length&&y[j]===x[i+1])row('−',x[i++],'#ffe1de');
    else if(i===x.length||x[i]===y[j+1])row('+',y[j++],'#d4f7df');
    else{row('−',x[i++],'#ffe1de');row('+',y[j++],'#d4f7df')}
  }
  ui.status.textContent=first===second?'Identical decoded source.':n?n+' changed rows. − First · + Second':'Same formatted tokens. Original spacing differs.';
  ui.body.prepend(ui.status);
});
