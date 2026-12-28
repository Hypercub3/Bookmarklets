const page=scan(),first=selected(page);
const ui=panel('highlight-differences','Highlight Differences');
let left=first;
ui.status.textContent=left?'First passage ready. Select a second, then compare.':'Select a passage, then choose Set first.';
function capture(label,fn){
  const btn=button(ui.actions,label,()=>{
    const current=scan(),range=selected(current);
    if(current.text!==page.text){ui.status.textContent='Page changed. Run again.';return}
    if(!range){ui.status.textContent='Select a passage on the page first.';return}
    fn(range,current);
  });
  btn.onmousedown=e=>e.preventDefault();
}
capture('Set first',range=>{left=range;ui.status.textContent='Select a second passage.'});
capture('Compare', (right,current)=>{
  if(!left||left[0]<right[1]&&right[0]<left[1]){ui.status.textContent='Choose two separate passages.';return}
  const tokens=r=>[...page.text.slice(...r).matchAll(/[\p{L}\p{N}\p{M}]+|[^\s]/gu)];
  const a=tokens(left),b=tokens(right);
  if(a.length>2000||b.length>2000){ui.status.textContent='Use at most 2,000 words and punctuation marks per passage.';return}
  const grid=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
    grid[i][j]=a[i][0]===b[j][0]?1+grid[i+1][j+1]:Math.max(grid[i+1][j],grid[i][j+1]);
  let i=0,j=0;
  const jobs=[];
  while(i<a.length||j<b.length){
    if(i<a.length&&j<b.length&&a[i][0]===b[j][0]){i++;j++;continue}
    const before=j===b.length||i<a.length&&grid[i+1][j]>=grid[i][j+1];
    const m=before?a[i++]:b[j++],at=(before?left:right)[0]+m.index;
    jobs.push([at,at+m[0].length,before?'First passage':'Second passage',before?'#fecaca':'#a7f3d0']);
  }
  for(const job of jobs.sort((a,b)=>b[0]-a[0]))highlight(current,...job);
  getSelection().removeAllRanges();
  ui.status.textContent=jobs.length?jobs.length+' differences · Red in first, green in second.':'Same words and punctuation.';
});
