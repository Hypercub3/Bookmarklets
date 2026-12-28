const main=document.querySelector('article')||document.querySelector('main')||document.body;
const words=main.innerText.toLocaleLowerCase().match(/\p{L}[\p{L}\p{M}’']*/gu)||[];
const ui=panel('word-frequency','Word Frequency');
const ignore=node(node(ui.body,'label','Ignore words'),'textarea');
ignore.value='a an and are as at be been being but by can did do does for from had has have he her his how i if in into is it its may more my no not of on or our out she so than that the their them then there these they this those to up us was we were what when where which who will with would you your';
const table=node(ui.body,'div');
function count(){
  table.replaceChildren();
  const skip=new Set(ignore.value.toLocaleLowerCase().split(/[\s,]+/)), counts=new Map();
  for(const w of words)if(!skip.has(w))counts.set(w,(counts.get(w)||0)+1);
  const ranked=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  ui.status.textContent=words.length+' words · '+ranked.length+' distinct after exclusions';
  for(const [word,n] of ranked.slice(0,100)){
    const row=node(table,'p');
    row.style.cssText='display:flex;justify-content:space-between;border-bottom:1px solid #dae3ef';
    node(row,'span',word);node(row,'strong',String(n));
  }
}
button(ui.actions,'Recount',count);
count();
