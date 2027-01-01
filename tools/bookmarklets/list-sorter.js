const {start,show,field,controls,input,ui,result}=utility('list-sorter','List Sorter','One item per line','Item 10\nItem 2\nItem 1',5);
const mode=field('Action','select',controls);
for(const label of ['Alphabetize','Natural sort','Reverse order','Shuffle','Remove duplicates','Keep order'])node(mode,'option',label);
const flags=node(controls,'div');flags.className='options';
const insensitive=field('Ignore case','checkbox',flags),trim=field('Trim lines','checkbox',flags),blank=field('Skip empty lines','checkbox',flags);
blank.checked=insensitive.checked=true;
result.rows=6;
const again=button(ui.actions,'Shuffle again',()=>update());
const update=start(text=>{
  let lines=text.split(/\r\n?|\n/);
  if(trim.checked)lines=lines.map(s=>s.trim());
  if(blank.checked)lines=lines.filter(s=>s.trim());
  const action=mode.selectedIndex;
  again.hidden=action!==3;
  if(action<2){
    const collator=new Intl.Collator(undefined,{numeric:action===1,sensitivity:insensitive.checked?'accent':'variant'});
    lines.sort(collator.compare);
  }else if(action===2)lines.reverse();
  else if(action===3){
    for(let i=lines.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [lines[i],lines[j]]=[lines[j],lines[i]];
    }
  }else if(action===4){
    const seen=new Set();
    lines=lines.filter(s=>{
      const key=insensitive.checked?s.toLocaleLowerCase():s;
      if(seen.has(key))return false;
      seen.add(key);return true;
    });
  }
  show(lines.join('\n'),lines.length+(lines.length===1?' line':' lines'));
});
again.hidden=mode.selectedIndex!==3;
button(ui.actions,'Use result',()=>{if(result.value){input.value=result.value;mode.selectedIndex=5;update()}});
