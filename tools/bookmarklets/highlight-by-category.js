const first=getSelection()?.toString().trim();
const ui=panel('highlight-by-category','Highlight by Category');
const choices=[['Key ideas','#ffe680'],['Evidence','#a7f3d0'],['Questions','#bfdbfe'],['Review','#fecaca']];
const fields=choices.map(([name,color],i)=>{
  const label=node(ui.body,'label',name);
  label.style.cssText='display:block;margin:8px 0;border-left:10px solid '+color+';padding-left:6px';
  const input=node(label,'textarea');
  input.rows=2;input.placeholder='Comma-separated words or phrases';
  if(!i&&first)input.value=first;
  return input;
});
button(ui.actions,'Highlight',()=>{
  const terms=new Map();
  fields.forEach((field,i)=>{
    for(const word of field.value.split(/[,\n]/).map(x=>x.trim()).filter(Boolean))terms.set(word.toLowerCase(),i);
  });
  if(!terms.size){ui.status.textContent='Enter words in at least one category.';return}
  const regex=new RegExp([...terms.keys()].sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^$}{()|[\]\\]/g,'\\$&')).join('|'),'gi');
  let count=0;
  for(const page of blocks()){
    for(const m of [...page.text.matchAll(regex)].reverse()){
      const [category,color]=choices[terms.get(m[0].toLowerCase())];
      if(highlight(page,m.index,m.index+m[0].length,category+' · '+m[0].toLowerCase(),color))count++;
    }
  }
  ui.status.textContent=count+' matches highlighted.';
});
