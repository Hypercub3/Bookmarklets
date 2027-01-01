const {start,show,field,controls,result}=utility('text-case-converter','Text Case Converter','Original text','Enter or select text',4);
const mode=field('Convert to','select',controls);
for(const label of ['Sentence case','Title Case','UPPERCASE','lowercase'])node(mode,'option',label);
result.rows=5;
start(text=>{
  let value=text.toLowerCase();
  if(mode.selectedIndex===0){
    value=value.replace(/(^|[.!?…。！？\n])([^\p{L}\p{N}]*)(\p{L})/gu,(_,stop,gap,c)=>stop+gap+c.toUpperCase());
  }else if(mode.selectedIndex===1){
    value=value.replace(/\p{L}[\p{M}\p{L}\p{N}]*(?:['’][\p{L}\p{M}]+)*/gu,word=>word.replace(/^\p{L}/u,c=>c.toUpperCase()));
  }else if(mode.selectedIndex===2)value=text.toUpperCase();
  show(value,'Copy the result to use it. The original text stays unchanged.');
});
