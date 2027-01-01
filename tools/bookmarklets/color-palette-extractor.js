const ui=panel('color-palette-extractor','Color Palette Extractor');
const {field,results}=browse(ui,470);
const {copy}=studio(ui);
const role=field('Count colors in','select');
for(const label of ['All uses','Text','Backgrounds','Borders'])node(role,'option',label);
const list=results();
node(ui.root,'style','.results button{display:flex;align-items:center;gap:7px}.results b{flex:1}.results span{flex-shrink:0}');
let entries,shown;
function scan(){
  const colors=new Map();
  for(const el of [document.documentElement,document.body,...document.body.querySelectorAll('*')]){
    if(!el.getClientRects().length)continue;
    const s=getComputedStyle(el);
    if(s.visibility!=='visible'||s.opacity==='0'||el.checkVisibility?.({opacityProperty:true})===false)continue;
    const used=new Map();
    function add(value,kind){
      if(!value||value==='rgba(0, 0, 0, 0)'||value==='transparent')return;
      if(!used.has(value))used.set(value,new Set());
      used.get(value).add(kind);
    }
    if([...el.childNodes].some(n=>n.nodeType===3&&n.data.trim())||el.matches('input,textarea,select'))add(s.color,1);
    add(s.backgroundColor,2);
    for(const side of ['Top','Right','Bottom','Left']){
      if(parseFloat(s['border'+side+'Width'])>0)add(s['border'+side+'Color'],3);
    }
    for(const [value,kinds] of used){
      if(!colors.has(value)){
        const bytes=rgba(value);
        if(!bytes[3])continue;
        colors.set(value,{value,hex:hexColor(bytes),counts:[0,0,0,0]});
      }
      const {counts}=colors.get(value);
      counts[0]++;for(const k of kinds)counts[k]++;
    }
  }
  entries=Array.from(colors.values());render();
}
function render(){
  list.replaceChildren();
  const index=role.selectedIndex;
  shown=entries.filter(c=>c.counts[index]).sort((a,b)=>b.counts[index]-a.counts[index]);
  for(const {hex,value,counts} of shown){
    const row=button(list,'',()=>copy(hex));
    paintChip(row,value);node(row,'b',hex);
    node(row,'span',counts[index]+(counts[index]===1?' element':' elements'));
    row.title=value+' · Text '+counts[1]+' · Backgrounds '+counts[2]+' · Borders '+counts[3];
  }
  all.disabled=!shown.length;
  ui.status.textContent=shown.length?shown.length+(shown.length===1?' color':' colors')+' · Choose a swatch to copy its hex value.':'No colors found for this category.';
}
role.onchange=render;
const all=button(ui.actions,'Copy palette',()=>copy(shown.map(c=>c.hex).join('\n')));
button(ui.actions,'Scan again',scan);
scan();
