const ui=highlighter('highlight-by-frequency','Highlight by Frequency');
const min=ui.field('Minimum occurrences','number');
min.min=2;min.value=3;
const top=ui.field('Maximum words to highlight','number');
top.min=1;top.max=100;top.value=10;
const skip=node(node(ui.body,'label','Ignore words'),'textarea');
skip.rows=2;
skip.value='a an and are as at be but by for from had has have he her his i in is it its of on or she that the their they this to was we were will with you';
const legend=ui.results();
node(ui.body,'p','Deeper orange means more occurrences. Choose a word below to find its first match.');
ui.actions(()=>{
  if (![min,top].every(el=>el.value && el.checkValidity())) {
    ui.say('Use a minimum of 2 or more and a maximum of 1 to 100 words.');return;
  }
  const ignore=new Set(skip.value.toLowerCase().split(/[,\s]+/));
  const counts=new Map();
  const words=[];
  for (const page of textBlocks()) {
    for (const m of page.text.matchAll(/\p{L}[\p{L}\p{M}]*(?:[’'-]\p{L}[\p{L}\p{M}]*)*/gu)) {
      const term=m[0].toLowerCase();
      if (ignore.has(term)) continue;
      counts.set(term,(counts.get(term)||0)+1);
      words.push({page,start:m.index,end:m.index+m[0].length,term});
    }
  }
  const ranked=[...counts].filter(([,n])=>n>=min.valueAsNumber)
    .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,top.valueAsNumber);
  const colors=new Map(ranked.map(([word,n])=>[word,'hsl('+(48-22*n/ranked[0][1])+' 100% '+(94-26*n/ranked[0][1])+'%)']));
  const jobs=words.filter(w=>colors.has(w.term)).map(w=>({...w,color:colors.get(w.term)}));
  const count=ui.render(jobs);
  if (count===undefined) return;
  legend.replaceChildren();
  for (const [word,n] of ranked) {
    const row=button(legend,word+' · '+n,()=>{
      const span=[...document.querySelectorAll('span[data-hc-tool="highlight-by-frequency"]')].find(el=>el.dataset.hcTerm===word);
      span?.scrollIntoView({block:'center'});
    });
    row.style.background=colors.get(word);
  }
},()=>legend.replaceChildren());
