const ui=study('phrase-frequency','Phrase Frequency');
const size=ui.field('Words per phrase','select');
for(let n=2;n<=5;n++) node(size,'option',n);
const search=ui.field('Filter phrases');
search.value=getSelection()?.toString().trim() || '';
const list=ui.results();
const lines=readBlocks(ui.rootElement).flatMap(sentences).map(s=>({...s,tokens:words(s.text)}));
let ranked=[],visibleRows=[];
function rank() {
  const n=Number(size.value);
  const groups=new Map();
  for (const {block,index,text,tokens} of lines) {
    for (let i=0;i+n<=tokens.length;i++) {
      const slice=tokens.slice(i,i+n);
      const key=slice.map(t=>t[0].toLowerCase()).join(' ');
      const start=slice[0].index,end=slice.at(-1).index+slice.at(-1)[0].length;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push({block,index:index+start,text:text.slice(start,end)});
    }
  }
  ranked=[...groups].filter(([,hits])=>hits.length>1).sort((a,b)=>b[1].length-a[1].length || a[0].localeCompare(b[0]));
  render();
}
function render() {
  list.replaceChildren();
  const query=search.value.trim().toLowerCase().replace(/\s+/g,' ');
  const matches=ranked.filter(([phrase])=>phrase.includes(query));
  visibleRows=matches.slice(0,100);
  for (const [phrase,hits] of visibleRows) {
    let i=0;
    const row=button(list,'',()=>{
      selectPassage(ui,hits[i]);
      row.lastChild.textContent='Match '+(i+1)+' of '+hits.length;
      i=(i+1)%hits.length;
    });
    node(row,'b',phrase);
    node(row,'small',hits.length+' occurrences');
  }
  list.scrollTop=0;
  ui.status.textContent=matches.length?'Showing '+visibleRows.length+' of '+matches.length+' repeated phrases. Click again for the next match.':'No repeated phrases found.';
}
size.onchange=rank;
search.oninput=render;
ui.copyAction('Copy ranking',()=>visibleRows.map(([p,hits])=>hits.length+'\t'+p).join('\n'));
rank();
