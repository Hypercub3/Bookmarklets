const ui=panel('find-publication-date','Find Publication Date');
let count=0;
const seen=new Set();
function add(source,value){
  if(!value||seen.has(source+value))return;
  seen.add(source+value);
  node(ui.body,'strong',source);
  node(ui.body,'p',String(value).slice(0,150));
  count++;
}
for(const obj of articles)for(const field of ['datePublished','dateCreated','dateModified'])add('Structured data · '+field,obj[field]);
for(const [key,value] of meta)if(/date|published|modified|created|issued/.test(key))add('Metadata · '+key,value);
for(const t of document.querySelectorAll('time'))add('Time element',t.dateTime||t.innerText);
for(const m of main.innerText.matchAll(/\b(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{4}|(?:\d{1,2} )?(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (?:\d{1,2},? )?\d{4})\b/gi))add('Visible date',m[0]);
ui.status.textContent=count?'Check the source. Modified and mentioned dates may differ from publication.':'No date clues found.';
