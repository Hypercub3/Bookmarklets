const ui=panel('url-parameter-editor','URL Parameter Editor');
const {field}=browse(ui,660);
node(ui.root,'style',[
  '.scroll{max-height:42dvh;overflow:auto}table{width:100%;table-layout:fixed;border-spacing:4px}',
  'th{text-align:left}td{vertical-align:top}th:last-child{width:82px}td button{font-size:12px;width:100%;padding:4px;min-height:28px;margin-bottom:3px}',
  'td textarea{min-height:60px;overflow-wrap:anywhere}textarea[readonly]{margin-top:8px;background:#f3f7fb}'
].join(''));
if(!['http:','https:','file:'].includes(location.protocol)){ui.status.textContent='Open a web page or local file to edit its query.';return}
const raw=field('Show encoded names and values','checkbox');
const scroll=node(ui.body,'div');scroll.className='scroll';
const table=node(scroll,'table'),head=node(node(table,'thead'),'tr');
for(const label of ['Name','Value','Actions'])node(head,'th',label);
const body=node(table,'tbody');
const result=output(ui,'','Edited URL');
result.field.rows=3;
const initial=location.href;
const base=initial.split(/[?#]/)[0],hash=initial.includes('#')?initial.slice(initial.indexOf('#')):'';
const query=initial.split('#')[0].slice(base.length);
const decode=s=>new URLSearchParams('x='+s).get('x');
const encode=s=>new URLSearchParams([['x',s]]).toString().slice(2);
let rows;
function refresh(){
  const valid=rows.every(r=>!/[&#=\s]/.test(r.key)&&!/[&#\s]/.test(r.value));
  const text=rows.map(r=>r.key+(r.equals?'='+r.value:'')).join('&');
  result.field.value=valid?base+(rows.length?'?'+text:'')+hash:'';
  ui.actions.firstChild.disabled=raw.disabled=!valid;
  ui.status.textContent=!valid?'Encode separators and spaces in encoded mode.':rows.length?rows.length+' parameter'+(rows.length===1?'':'s')+' · The page address is unchanged.':'No parameters. Add one below.';
}
function render(){
  body.replaceChildren();
  rows.forEach((r,i)=>{
    const tr=node(body,'tr');
    for(const key of ['key','value']){
      const box=node(node(tr,'td'),'textarea');
      box.setAttribute('aria-label',(key==='key'?'Name ':'Value ')+(i+1));
      box.rows=2;box.spellcheck=false;
      box.value=raw.checked?r[key]:decode(r[key]);
      box.oninput=()=>{
        r[key]=raw.checked?box.value:encode(box.value);
        if(key==='value')r.equals=true;
        refresh();
      };
    }
    const actions=node(tr,'td');
    button(actions,'Copy value',async()=>{
      const box=tr.querySelectorAll('textarea')[1];
      try{await navigator.clipboard.writeText(box.value);ui.status.textContent='Value copied.'}
      catch{box.focus();box.select();ui.status.textContent='Copy the selected value manually.'}
    });
    button(actions,'Remove',()=>{rows.splice(i,1);render()});
  });
  refresh();
}
function reset(){
  rows=query.length>1?query.slice(1).split('&').map(pair=>{
    const pos=pair.indexOf('=');
    return pos<0?{key:pair,value:'',equals:false}:{key:pair.slice(0,pos),value:pair.slice(pos+1),equals:true};
  }):[];
  render();
}
raw.onchange=render;
button(ui.actions,'Add parameter',()=>{
  rows.push({key:'',value:'',equals:true});render();
  body.lastChild.querySelector('textarea').focus();
});
button(ui.actions,'Reset',reset);
reset();
