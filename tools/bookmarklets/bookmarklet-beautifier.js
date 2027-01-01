const {ui,source,field}=scriptInput('bookmarklet-beautifier','Bookmarklet Beautifier');
const indent=field('Indentation','select');
for(const name of ['2 spaces','4 spaces','Tabs'])node(indent,'option',name);
function format(code){
  const tokens=tokensOf(code),unit=['  ','    ','\t'][indent.selectedIndex];
  const lines=[],stack=[];
  let line='',level=0;
  const end=()=>{if(line){lines.push(line);line=''}};
  const binary=/^(?:=>|[=+\-*\/%<>!&|^?:]|===?|!==?|<=|>=|&&|\|\||\?\?|[+\-*\/%&|^]=|\*\*|<<|>>|>>>)$/;
  for(let k=0;k<tokens.length;k++){
    const {text:t,gap,kind}=tokens[k],prev=tokens[k-1]?.text,next=tokens[k+1]?.text;
    const top=stack[stack.length-1];
    if(/[\r\n\u2028\u2029]/.test(gap))end();
    if(t==='}'&&top?.expanded){end();level--}
    const tight=t==='.'&&tokens[k-1]?.kind==='number'?false:['.', '?.',',',';',')',']',':'].includes(t)||['.','?.','(','[','#'].includes(prev);
    const space=!!gap||t==='{'||prev===','||prev===';'||prev==='}'||kind==='comment'||
      binary.test(t)||binary.test(prev)||t==='('&&['if','while','for','switch','catch','with'].includes(prev);
    if(!line)line=unit.repeat(Math.min(level,80));
    else if(space&&!tight&&!(prev==='!'&&t!=='='))line+=' ';
    line+=t;
    if(t==='{'||t==='('||t==='['){
      const expanded=t==='{'&&next!=='}';
      stack.push({open:t,expanded});
      if(expanded){level++;end()}
    }else if(t==='}'||t===')'||t===']'){
      const open=stack.pop()?.open;
      if(open!==({'}':'{',')':'(',']':'['})[t])throw Error('Check for unmatched brackets or braces.');
      if(t==='}'&&next&&![';',',',')',']','.', '?.','(',':','else','catch','finally','while'].includes(next)&&!binary.test(next))end();
    }else if((t===';'&&top?.open!=='(')||(kind==='comment'&&t.startsWith('//')))end();
  }
  if(stack.length)throw Error('Check for an unclosed bracket or brace.');
  end();
  return lines.join('\n');
}
function run(){
  out.value='';
  out.value=format(decode(source.value));
  const lines=out.value.split('\n').length;
  ui.status.textContent=lines+(lines===1?' line':' lines')+' · No code was run.';
}
ui.action('Format',run);
const out=result(ui,'Formatted JavaScript');out.rows=11;
source.oninput=()=>{out.value='';ui.status.textContent=''};
indent.onchange=()=>{if(out.value)run()};
ui.status.textContent='Format selected or pasted code locally without running it.';
