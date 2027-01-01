const ui=panel('paragraph-numbers','Paragraph Numbers');
const {field}=browse(ui,335);
const input=field('Go to paragraph','number');
input.min=1;
input.value=1;
let paragraphs=[],labels=[];
function clear() { for (const label of labels) label.remove(); }
function number() {
  clear();
  paragraphs=[...document.querySelectorAll('p')].filter(p=>readable(p) && p.innerText.trim());
  labels=paragraphs.map((p,i)=>{
    const label=readingLabel('¶ '+(i+1));
    label.style.setProperty('margin-inline-start','0','important');
    p.prepend(label);
    return label;
  });
  input.max=paragraphs.length;
  go.disabled=input.disabled=!paragraphs.length;
  ui.status.textContent=paragraphs.length?paragraphs.length+' paragraphs numbered.':'No visible paragraphs found.';
}
function jump() {
  const i=input.valueAsNumber-1;
  if (!Number.isInteger(i) || !paragraphs[i]) {
    ui.status.textContent='Enter a paragraph from 1 to '+paragraphs.length+'.';return;
  }
  if (!paragraphs[i].isConnected) { number();return; }
  labels[i].scrollIntoView({block:'center'});
  ui.status.textContent='Paragraph '+(i+1)+' of '+paragraphs.length;
}
const go=button(ui.actions,'Go',jump);
input.onkeydown=e=>{if(e.key==='Enter') jump();};
button(ui.actions,'Renumber',number);
button(ui.actions,'Move',()=>{
  const low=ui.host.style.bottom==='12px';
  ui.host.style.setProperty('top',low?'12px':'auto','important');
  ui.host.style.setProperty('bottom',low?'auto':'12px','important');
});
ui.signal.onabort=clear;
number();
