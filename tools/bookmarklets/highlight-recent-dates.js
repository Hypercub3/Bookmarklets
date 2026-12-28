const ui=panel('highlight-recent-dates','Highlight Recent Dates');
const input=node(node(ui.body,'label','Days including today '),'input');
input.type='number';input.value=30;input.min=1;input.max=36525;input.style.width='80px';
button(ui.actions,'Highlight',()=>{
  if(!input.value||!input.checkValidity()){ui.status.textContent='Enter 1 to 36525 days.';return}
  const start=new Date(),end=new Date();
  start.setHours(0,0,0,0);start.setDate(start.getDate()+1-input.valueAsNumber);
  const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const pattern=/\b(?:(\d{4})[-/](\d{1,2})[-/](\d{1,2})|(?:(\d{1,2})\s+)?(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(?:(\d{1,2}),?\s+)?(\d{4}))\b/gi;
  let n=0;
  for(const page of blocks()){
    for(const m of [...page.text.matchAll(pattern)].reverse()){
      const month=m[2]?+m[2]-1:months.indexOf(m[5].slice(0,3).toLowerCase());
      const day=Number(m[3]||m[4]||m[6]),date=new Date(+(m[1]||m[7]),month,day);
      if(date.getMonth()===month&&date.getDate()===day&&date>=start&&date<=end&&highlight(page,m.index,m.index+m[0].length,m[0],'#a7f3d0'))n++;
    }
  }
  ui.status.textContent=n+' recent dates.';
});
