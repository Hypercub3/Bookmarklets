const term=phrase();
if(!term)return;
let count=0;
const segmenter=Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'sentence'}):null;
for(const page of blocks()){
  const sentences=segmenter?[...segmenter.segment(page.text)]:[...page.text.matchAll(/[^.!?]+[.!?]*/g)].map(m=>({segment:m[0],index:m.index}));
  for(const {segment,index} of sentences.reverse())if(segment.toLowerCase().includes(term.toLowerCase()))count+=highlight(page,index,index+segment.length,term,'#bfdbfe');
}
if(!count)alert('No matching sentences found.');
