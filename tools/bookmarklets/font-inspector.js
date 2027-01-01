const ui=panel('font-inspector','Font Inspector');
browse(ui,455);
const {copy}=studio(ui);
node(ui.root,'style','dl{display:grid;grid-template-columns:auto 1fr;gap:7px 14px}dt{color:#40587c}dd{margin:0;font-weight:600;min-width:0}');
const sample=node(ui.body,'p'),report=node(ui.body,'dl');
let css='';
const pick=elementPicker(ui,el=>{
  const s=getComputedStyle(el),bg=backdrop(el);
  const props=[['Family','font-family'],['Size','font-size'],['Weight','font-weight'],['Style','font-style'],['Line height','line-height'],['Letter spacing','letter-spacing'],['Word spacing','word-spacing'],['Text','color'],['Background','background-color']];
  report.replaceChildren();
  sample.textContent=el.localName+' · '+(el.innerText||el.textContent||'').trim().replace(/\s+/g,' ').slice(0,100);
  css=props.map(([label,prop])=>{
    const value=s.getPropertyValue(prop);
    node(report,'dt',label);
    const cell=node(report,'dd');
    if(prop.endsWith('color'))paintChip(cell,value);
    cell.append(value);
    return prop+': '+value+';';
  }).join('\n');
  if(!bg.uncertain){
    node(report,'dt','Backdrop');
    const cell=node(report,'dd'),color=hexColor(bg.rgb);
    paintChip(cell,color);cell.append(color);
  }
  ui.status.textContent='Computed CSS font stack. The actual font can vary by character.';
  save.disabled=false;
});
const save=button(ui.actions,'Copy CSS',()=>copy(css));
save.disabled=true;
pick(true);
