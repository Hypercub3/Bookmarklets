const ui=study('article-structure-map','Article Structure Map');
const blocks=readBlocks(ui.rootElement);
const groups=[];
let total=0;
for (const block of blocks) {
  if (block.isHeading || !groups.length) {
    groups.push({title:block.isHeading?block.el.innerText.trim():'Opening text',el:block.el,
      level:block.isHeading?Number(block.el.tagName[1]):1,count:0});
  }
  if (!block.isHeading) {
    const n=words(block.text).length;
    total+=n;
    groups.at(-1).count+=n;
  }
}
if (!groups.length) {ui.status.textContent='No visible article text found.';return;}
const list=ui.results();
node(ui.root,'style',[
  '.results button{background:#f4f7fc;margin-bottom:7px;padding:10px}',
  '.bar{display:block;height:8px;background:#dbe5f3;border-radius:4px;overflow:hidden;margin:7px 0 3px}',
  '.bar span{display:block;background:#235abe;height:100%}'
].join(''));
const stack=[];
for (const section of groups) {
  while (stack.length && stack.at(-1).level>=section.level) stack.pop();
  const row=button(list,'',()=>ui.locate(section.el));
  const name=node(row,'b',section.title);
  name.style.paddingInlineStart=stack.length*10+'px';
  stack.push(section);
  const percent=total?100*section.count/total:0;
  const bar=node(row,'span');
  bar.className='bar';
  node(bar,'span').style.width=percent+'%';
  section.summary=section.count.toLocaleString()+' words · '+percent.toFixed(1)+'%';
  node(row,'small',section.summary);
}
ui.status.textContent=total.toLocaleString()+' words · Each bar shows the share up to the next heading. Heading text is excluded.';
ui.copyAction('Copy outline',()=>groups.map(s=>'  '.repeat(s.level-1)+s.title+' — '+s.summary).join('\n'));
