const ui=panel('distraction-free-mode','Distraction-Free Mode');
const original=readingRoot();
const content=portableContent(original);
if(!content.textContent.trim()){ui.status.textContent='No readable text found in this document.';return}
const {field}=browse(ui,1700);
node(ui.root,'style',[
  'section,section.folded{width:calc(100vw - 24px);height:calc(100dvh - 24px);display:flex;flex-direction:column;background:var(--paper);color:var(--ink)}',
  'section.folded>div{display:flex}section.folded .options{display:none}section>div{min-height:0;flex:1;display:flex;flex-direction:column}',
  '.options{display:flex;gap:4px 12px;flex-wrap:wrap;overflow:auto;max-height:34dvh;flex-shrink:0}',
  '.options label{flex:1;min-width:120px;margin:5px 0}input[type=color]{height:37px}select{color:#162439}',
  '.options .adjust{flex:1 1 28%;min-width:80px;font-size:13px}.adjust input[type=range]{padding:3px 0;margin:4px 0}',
  '.reader{flex:1;overflow:auto;overscroll-behavior:contain;min-height:120px;margin-top:8px;border-top:1px solid #94a3b86b}',
  '.reader>div{max-width:var(--measure);padding:0 8px 2em;margin:auto}a{color:inherit;text-decoration:underline}',
  '.reader h1,.reader h2,.reader h3{line-height:1.2}.reader pre{white-space:pre-wrap}.reader blockquote{margin:1em;padding-left:1em;border-left:3px solid}',
  '.reader table{display:block;overflow:auto}.reader td,.reader th{padding:5px;border:1px solid}'
].join(''));
const options=node(ui.body,'div');options.className='options';
const font=field('Font','select',options);
for(const family of ['Georgia','system-ui','Verdana','Arial','monospace'])node(font,'option',family);
const theme=field('Theme','select',options);
const themes={'Paper':['#21252a','#fffaf0'],'Day':['#18223a','#ffffff'],'Night':['#e1e9f5','#142031']};
for(const name of [...Object.keys(themes),'Custom'])node(theme,'option',name);
const ink=field('Text','color',options),paper=field('Background','color',options);
function slider(name,min,max,step,value,unit){
  const control=field(name,'range',options);
  Object.assign(control,{min,max,step,value});
  control.parentNode.className='adjust';
  const label=control.parentNode.firstChild;
  const update=()=>label.data=name+' '+control.value+unit;
  control.oninput=()=>{update();apply()};update();
  return control;
}
const size=slider('Size',14,38,1,20,'px'),height=slider('Line height',1.1,2.4,.1,1.6,''),width=slider('Width',32,100,1,68,'ch');
const view=node(ui.body,'div');view.className='reader';view.tabIndex=0;
view.setAttribute('role','article');view.setAttribute('aria-label','Reading view');
view.append(content);
function apply(){
  ui.box.style.setProperty('--paper',paper.value);
  ui.box.style.setProperty('--ink',ink.value);
  view.style.font=size.value+'px/'+height.value+' '+font.value;
  view.style.setProperty('--measure',width.value+'ch');
}
function palette(){
  if(themes[theme.value])[ink.value,paper.value]=themes[theme.value];
  apply();
}
font.onchange=apply;theme.onchange=palette;
ink.oninput=paper.oninput=()=>{theme.value='Custom';apply()};
const fold=ui.root.querySelector('.fold');
function label(){fold.textContent=ui.box.classList.contains('folded')?'Settings':'Read'}
fold.addEventListener('click',()=>{label();if(ui.box.classList.contains('folded'))view.focus()});
label();palette();
