const ui=study('article-statistics','Article Statistics');
const blocks=readBlocks(ui.rootElement).filter(b=>!b.isHeading);
const paragraphs=blocks.filter(b=>b.el.matches('p'));
const lengths=paragraphs.map(b=>words(b.text).length);
const lines=blocks.flatMap(sentences);
const tokens=lines.map(s=>words(s.text).map(w=>w[0].toLowerCase())).filter(w=>w.length);
const all=tokens.flat();
if (!all.length) {ui.status.textContent='No readable article text found.';return;}
const count=all.length;
const distinct=new Set(all).size;
const avg=count/tokens.length;
const rows=[
  ['Words',count.toLocaleString()],
  ['Sentences',tokens.length.toLocaleString()],
  ['Words per sentence',avg.toFixed(1)],
  ['Longest sentence',tokens.reduce((n,w)=>Math.max(n,w.length),0)+' words'],
  ['Distinct words',distinct.toLocaleString()],
  ['Vocabulary diversity',(100*distinct/count).toFixed(1)+'%'],
  ['Paragraphs',paragraphs.length.toLocaleString()]
];
const language=ui.rootElement.closest('[lang]')?.lang || '';
if ((!language || /^en\b/i.test(language)) && all.filter(w=>/[a-z]/.test(w)).length>count*.7) {
  const syllables=all.reduce((n,w)=>{
    const cleaned=w.replace(/[^a-z]/g,'').replace(/([^l])e$/,'$1');
    return n+Math.max(1,cleaned.match(/[aeiouy]+/g)?.length || 0);
  },0);
  const ease=206.835-1.015*avg-84.6*syllables/count;
  rows.push(['Estimated Flesch reading ease',ease.toFixed(1)]);
  node(ui.body,'p','English readability uses estimated syllables. A higher score suggests easier reading.');
}
const list=ui.results();
node(ui.root,'style','.results{max-height:none}.metric{display:flex;justify-content:space-between;gap:12px;padding:7px 4px;border-bottom:1px solid #dae4ed}');
for (const [name,value] of rows) {
  const row=node(list,'div',name);
  row.className='metric';
  node(row,'strong',value);
}
if (lengths.length) {
  node(list,'h3','Paragraph length');
  for (const [name,min,max] of [['Under 50 words',0,49],['50–99 words',50,99],['100+ words',100,Infinity]]) {
    const n=lengths.filter(x=>x>=min && x<=max).length;
    const label=node(list,'div',name+' · '+n);
    const meter=node(label,'meter');
    meter.max=lengths.length;meter.value=n;meter.setAttribute('aria-label',name);
    rows.push([name,n]);
  }
}
ui.copyAction('Copy statistics',()=>rows.map(row=>row.join('\t')).join('\n'));
ui.status.textContent='Excludes headings. Diversity is the percentage of distinct words.';
