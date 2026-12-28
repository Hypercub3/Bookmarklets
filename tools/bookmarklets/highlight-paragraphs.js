const term=phrase();
if(!term)return;
let n=0;
for(const p of document.querySelectorAll('p')){
  const page=scan(p);
  if(page.text.toLowerCase().includes(term.toLowerCase())&&highlight(page,0,page.text.length,term))n++;
}
if(!n)alert('No matching paragraphs found.');
