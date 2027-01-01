const ui=panel('print-layout-controls','Print Layout Controls');
const {field}=browse(ui,390);
const grid=node(ui.body,'div');
grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px';
function number(name,value,min,max,step=1) {
  const input=field(name,'number',grid);
  Object.assign(input,{value,min,max,step});
  return input;
}
const margin=number('Margin (mm)',15,0,50);
const size=number('Text size (pt)',12,6,36);
const leading=number('Line spacing',1.45,1,3,0.05);
const columns=number('Columns',1,1,3);
const breaks=field('Page breaks','select');
for (const text of ['Keep headings with text','New page before H1','New page before H1 and H2','Keep page defaults']) node(breaks,'option',text);
const whole=field('Keep short paragraphs and list items together','checkbox');
whole.checked=true;
const style=node(document.head || document.documentElement,'style');
const print=button(ui.actions,'Print / Save PDF',()=>{if(update()) window.print();});
function update() {
  const invalid=[margin,size,leading,columns].find(el=>!el.value || !el.checkValidity());
  print.disabled=!!invalid;
  if (invalid) {
    style.textContent='';
    ui.status.textContent=invalid.parentNode.textContent+' must be between '+invalid.min+' and '+invalid.max+' in steps of '+invalid.step+'.';
    return false;
  }
  const mode=breaks.selectedIndex;
  const target=document.querySelector('main')?'body main':document.querySelector('article')?'body article':'body';
  const rules=[
    '@page{margin:'+margin.valueAsNumber+'mm}',
    '@media print{#hc-print-layout-controls{display:none!important}',
    'body,body :is(p,li,td,th,blockquote,pre,dd,dt,div,section,article,main){font-size:'+size.valueAsNumber+'pt!important;line-height:'+leading.valueAsNumber+'!important}',
    target+'{column-count:'+columns.valueAsNumber+'!important;column-gap:8mm!important;max-width:none!important;width:auto!important;display:block!important}',
    mode===3?'':'body :is(h1,h2,h3,h4,h5,h6){break-after:avoid!important}',
    mode===1 || mode===2?'body :is('+(mode===1?'h1':'h1,h2')+'){column-span:all!important;break-before:page!important}':'',
    whole.checked?'body :is(p,li,figure,tr){break-inside:avoid!important}':'',
    'body img{max-width:100%!important;height:auto!important}}'
  ];
  style.textContent=rules.join('\n');
  ui.status.textContent='Print settings apply while this panel is open. Check the browser preview for page-specific overrides.';
  return true;
}
ui.body.oninput=update;
ui.signal.onabort=()=>style.remove();
node(ui.root,'style','@media print{section{display:none!important}}');
button(ui.actions,'Reset',()=>{
  margin.value=15;size.value=12;leading.value=1.45;columns.value=1;breaks.selectedIndex=0;whole.checked=true;
  update();
});
update();
