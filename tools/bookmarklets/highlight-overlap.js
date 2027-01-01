const ui=highlighter('highlight-overlap','Highlight Overlap');
const terms=node(node(ui.body,'label','Words or phrases'),'textarea');
terms.rows=3;
terms.placeholder='energy, wind, solar power';
terms.value=getSelection()?.toString().trim() || '';
const minimum=ui.field('Minimum distinct terms','number');
minimum.min=2;minimum.value=2;
const whole=ui.field('Whole words','checkbox');
whole.checked=true;
node(ui.body,'p','Separate terms with commas or line breaks. Darker backgrounds mean more distinct terms.');
ui.actions(()=>{
  const keys=[...new Set(terms.value.toLowerCase().split(/[,\n]/).map(t=>t.trim()).filter(Boolean))];
  if (!minimum.value || !minimum.checkValidity() || minimum.valueAsNumber>keys.length) {
    ui.say('Supply at least two distinct terms and set a minimum within that count.');return;
  }
  const patterns=keys.map(t=>new RegExp(whole.checked?'(?<![\\p{L}\\p{N}_])'+literal(t)+'(?![\\p{L}\\p{N}_])':literal(t),'iu'));
  const jobs=[];
  for (const page of textBlocks()) {
    if (page.owner?.tagName!=='P') continue;
    const hits=patterns.filter(re=>re.test(page.text)).length;
    if (hits<minimum.valueAsNumber) continue;
    const light=90-24*(hits-2)/Math.max(1,keys.length-2);
    jobs.push({page,start:0,end:page.text.length,term:hits+' of '+keys.length+' terms',color:'hsl(184 75% '+light+'%)'});
  }
  const count=ui.render(jobs);
  if (count) ui.say(count+(count===1?' paragraph':' paragraphs')+' matched. Repeated terms count once.');
});
