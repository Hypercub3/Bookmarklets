const ui=highlighter('highlight-between-terms','Highlight Between Terms');
const from=ui.field('Start text','text');
from.value=getSelection()?.toString().trim() || '';
const to=ui.field('End text','text');
const include=ui.field('Include start and end text','checkbox');
const exact=ui.field('Match case','checkbox');
const color=ui.tint();
node(ui.body,'p','Pairs are matched in order within each text block.');
function run() {
  const a=from.value,b=to.value;
  if (!a.trim() || !b.trim()) { ui.say('Enter both a start and an end.');return; }
  const flags=exact.checked?'gu':'giu';
  const startRe=new RegExp(literal(a),flags),endRe=new RegExp(literal(b),flags);
  const jobs=[];
  for (const page of textBlocks()) {
    startRe.lastIndex=0;
    let left;
    while ((left=startRe.exec(page.text))) {
      endRe.lastIndex=startRe.lastIndex;
      const right=endRe.exec(page.text);
      if (!right) break;
      const start=include.checked?left.index:startRe.lastIndex;
      const end=include.checked?endRe.lastIndex:right.index;
      if (page.text.slice(start,end).trim()) jobs.push({page,start,end,term:a+' … '+b,color:color.value});
      startRe.lastIndex=endRe.lastIndex;
    }
  }
  ui.render(jobs);
}
ui.actions(run);
for (const input of [from,to]) input.onkeydown=e=>{if(e.key==='Enter') run();};
