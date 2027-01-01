const ui=highlighter('highlight-numbers','Highlight Numbers');
const kinds=[
  ['Percentages',percentages,'#a7f3d0'],
  ['Currencies',prices,'#fde68a'],
  ['Measurements',units,'#bae6fd'],
  ['Other numbers',amount,'#e9d5ff']
];
for (const kind of kinds) {
  const input=ui.field(kind[0],'checkbox');
  input.checked=true;
  input.parentNode.style.cssText='background:'+kind[2]+';border-radius:7px;padding:7px;color:#111827';
  kind.push(input);
}
const pattern=new RegExp('(?<![\\p{L}\\p{N}_])(?:'+kinds.map(k=>'('+k[1]+')').join('|')+')(?![\\p{L}\\p{N}_])','giu');
ui.actions(()=>{
  if (!kinds.some(k=>k[3].checked)) {ui.say('Choose a number type.');return;}
  const jobs=[];
  for (const page of textBlocks()) {
    for (const m of page.text.matchAll(pattern)) {
      const [term,,color,enabled]=kinds[m.slice(1).findIndex(x=>x!==undefined)];
      if (enabled.checked) jobs.push({page,start:m.index,end:m.index+m[0].length,term,color});
    }
  }
  ui.render(jobs);
});
