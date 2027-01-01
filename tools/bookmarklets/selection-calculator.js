const {start,show,result}=utility('selection-calculator','Selection Calculator','Expression','(45 + 15) × 20%');
result.rows=1;
result.style.fontSize='22px';
start(text=>{
  const expression=text.trim().replace(/[×·]/g,'*').replace(/\bof\b/gi,'*').replace(/÷/g,'/').replace(/[−–]/g,'-').replace(/(\d)\s*[xX](?=\s*[\d.(])/g,'$1*').replace(/=\s*$/,'');
  if(expression.length>4000)throw Error('Use an expression shorter than 4,000 characters.');
  let i=0;
  function take(ch){
    while(/\s/.test(expression.charAt(i)))i++;
    if(expression[i]!==ch)return false;
    i++;return true;
  }
  function atom(){
    let n;
    if(take('(')){
      n=sum();if(!take(')'))throw Error('A closing parenthesis is missing.');
    }else{
      const match=/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(expression.slice(i));
      if(!match)throw Error('Expected a number at character '+(i+1)+'.');
      i+=match[0].length;n=Number(match[0].replaceAll(',',''));
    }
    if(take('%'))n/=100;
    return n;
  }
  function power(){
    if(take('-'))return -power();
    if(take('+'))return power();
    const n=atom();
    return take('^')?n**power():n;
  }
  function product(){
    let n=power();
    while(true){
      if(take('*'))n*=power();
      else if(take('/')){
        const divisor=power();
        if(divisor===0)throw Error('Cannot divide by zero.');
        n/=divisor;
      }else return n;
    }
  }
  function sum(){
    let n=product();
    while(true){
      if(take('+'))n+=product();
      else if(take('-'))n-=product();
      else return n;
    }
  }
  const value=sum();
  if(i!==expression.length)throw Error('Unexpected input at character '+(i+1)+'. Use numbers and arithmetic operators.');
  show(formatNumber(value),'Use +, −, ×, ÷ and ^. A percentage divides by 100, so 20% of 50 equals 10.');
});
