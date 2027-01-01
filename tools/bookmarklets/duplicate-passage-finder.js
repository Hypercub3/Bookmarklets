const ui=study('duplicate-passage-finder','Duplicate Passage Finder');
const mode=ui.field('Compare','select');
for (const option of ['Sentences','Paragraphs']) node(mode,'option',option);
const min=ui.field('Minimum words','number');
min.min=1;min.value=3;
const blocks=readBlocks(ui.rootElement).filter(b=>!b.isHeading);
const list=ui.results();
let duplicates=[];
function render() {
  list.replaceChildren();
  duplicates=[];
  if (!min.value || !min.checkValidity()) {ui.status.textContent='Enter a positive whole number.';return;}
  const groups=new Map();
  const units=mode.selectedIndex?blocks.filter(b=>b.el.matches('p')).map(block=>({
    block,text:block.text.trim(),index:block.text.search(/\S/)
  })):blocks.flatMap(sentences);
  for (const unit of units) {
    if (words(unit.text).length<min.valueAsNumber) continue;
    const key=unit.text.toLowerCase().replace(/\s+/g,' ');
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(unit);
  }
  duplicates=[...groups.values()].filter(g=>g.length>1).sort((a,b)=>b.length-a.length);
  for (const group of duplicates) {
    const item=node(list,'article');
    node(item,'b',group.length+' copies');
    node(item,'p',group[0].text);
    const links=node(item,'div');
    links.className='links';
    group.forEach((unit,i)=>button(links,'Go to '+(i+1),()=>selectPassage(ui,unit)));
  }
  ui.status.textContent=duplicates.length?duplicates.length+' repeated passages. Choose an occurrence to locate it.':'No duplicate passages found.';
}
mode.onchange=min.oninput=render;
ui.copyAction('Copy report',()=>duplicates.map(g=>g.length+' × '+g[0].text).join('\n\n'));
render();
