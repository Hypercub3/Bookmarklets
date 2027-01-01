function frequencyList(phrases){
  const initial=getSelection()?.toString().trim()||'';
  const ui=panel('word-frequency',phrases?'Word Frequency · Phrases':'Word Frequency · Selected text');
  const {field,results}=browse(ui,475);
  const size=phrases?field('Words per phrase','select'):null;
  if(size)for(let n=2;n<=5;n++)node(size,'option',n);
  const source=phrases?null:node(node(ui.body,'label','Selected text'),'textarea');
  if(source){source.rows=3;source.value=initial}
  const filter=field('Filter ranking');
  const list=results();
  const once=field('Include single occurrences','checkbox');once.checked=!phrases;
  let lines=[];
  function update(){
    const input=phrases?(document.querySelector('article')||document.querySelector('main')||document.body).innerText:source.value;
    const counts=new Map(),length=size?+size.value:1;
    for(const sentence of input.split(/[.!?。！？\n]+/u)){
      const words=sentence.toLocaleLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’-]*/gu)||[];
      for(let i=0;i+length<=words.length;i++){
        const key=words.slice(i,i+length).join(' ');
        counts.set(key,(counts.get(key)||0)+1);
      }
    }
    const q=filter.value.trim().toLocaleLowerCase();
    lines=[...counts].filter(([word,n])=>(once.checked||n>1)&&word.includes(q)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    list.replaceChildren();
    for(const [word,n] of lines.slice(0,100)){
      const row=node(list,'p');node(row,'strong',n+' × ');row.append(word);
    }
    copy.disabled=!lines.length;
    ui.status.textContent=input?'Showing '+Math.min(lines.length,100)+' of '+lines.length+' results. Copy takes the full filtered ranking.':'Select text on the page or paste it here.';
  }
  if(source){
    button(ui.actions,'Use selection',()=>{source.value=getSelection()?.toString().trim()||'';update()}).onmousedown=e=>e.preventDefault();
    source.oninput=update;
  }else size.onchange=update;
  const copy=button(ui.actions,'Copy ranking',async()=>{
    const text=lines.map(([word,n])=>n+'\t'+word).join('\n');
    try{await navigator.clipboard.writeText(text);ui.status.textContent='Ranking copied.'}catch{prompt('Copy ranking',text)}
  });
  once.onchange=update;filter.oninput=update;update();
}
