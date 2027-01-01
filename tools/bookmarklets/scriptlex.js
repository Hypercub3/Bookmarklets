// Keep literals and comments intact. Template interpolation is scanned only
// to find the end of the template, never to evaluate its contents.
function tokensOf(code){
  const tokens=[];
  const expression=/^(?:return|throw|case|yield|await|void|typeof|instanceof|delete|in|of|new|else|do)$/;
  const word=/[\p{ID_Start}_$][\p{ID_Continue}$]*/uy;
  const number=/(?:0[xob][\da-f_]+|(?:[\d_]+(?:\.[\d_]*)?|\.[\d_]+)(?:e[+-]?[\d_]+)?)n?/iy;
  const operator=/>>>=|===|!==|>>>|<<=|>>=|\*\*=|&&=|\|\|=|\?\?=|\.\.\.|=>|\?\.|\+\+|--|\*\*|&&|\|\||\?\?|<<|>>|[=!<>+\-*\/%&|^]=|./sy;
  let i=0;
  function quoted(delim,depth){
    while(i<code.length){
      const c=code[i++];
      if(c==='\\'){i++;continue}
      if(c===delim)return;
      if(delim==='\x60'&&c==='$'&&code[i]==='{'){
        i++;scan(depth+1);
      }
    }
    throw Error('Unclosed string or template literal.');
  }
  function regexp(){
    let cls=false;
    for(let j=i;j<code.length&&!/[\r\n]/.test(code[j]);j++){
      const c=code[j];
      if(c==='\\'){j++;continue}
      if(c==='[')cls=true;
      if(c===']')cls=false;
      if(c==='/'&&!cls){
        i=j+1;
        while(/[a-z]/i.test(code.charAt(i)))i++;
        return true;
      }
    }
    return false;
  }
  function scan(depth){
    if(depth>80)throw Error('Templates are nested too deeply.');
    let braces=0,canRegex=true;
    while(i<code.length){
      const gap=i;
      while(/\s/.test(code.charAt(i)))i++;
      if(i===code.length)break;
      const start=i,c=code[i++];
      let kind='op';
      if(c==='/'&&code[i]==='/'){
        while(i<code.length&&!/[\r\n\u2028\u2029]/.test(code[i]))i++;
        kind='comment';
      }else if(c==='/'&&code[i]==='*'){
        const end=code.indexOf('*/',i+1);
        if(end<0)throw Error('Unclosed block comment.');
        i=end+2;kind='comment';
      }else if(c==='"'||c==="'"||c==='\x60'){
        quoted(c,depth);kind='string';
      }else if(c==='/'&&canRegex&&regexp())kind='regex';
      else{
        word.lastIndex=number.lastIndex=operator.lastIndex=start;
        if(word.test(code)){i=word.lastIndex;kind='word'}
        else if(number.test(code)){i=number.lastIndex;kind='number'}
        else{operator.test(code);i=operator.lastIndex}
      }
      const text=code.slice(start,i);
      if(!depth)tokens.push({kind,text,gap:code.slice(gap,start)});
      if(kind!=='comment')canRegex=kind==='word'?expression.test(text):kind==='op'&&![')',']','}','++','--','.','?.'].includes(text);
      if(text==='{')braces++;
      if(text==='}'&&--braces<0&&depth)return;
    }
    if(depth)throw Error('Unclosed template expression.');
  }
  scan(0);
  return tokens;
}
