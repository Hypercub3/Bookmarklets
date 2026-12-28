const {ui,fields,show}=addressPanel('url-incrementer','URL Incrementer');
const base=location.origin, tail=location.href.slice(base.length);
const matches=[...tail.matchAll(/%[\da-f]{2}|[0-9]+/gi)].filter(m=>m[0][0]!=='%');
if(!matches.length){show('');ui.status.textContent='No number in the path, query or fragment.';return}
const select=node(node(fields,'label','Number to change'),'select');
for(const m of matches) node(select,'option',tail.slice(Math.max(0,m.index-18),m.index)+'['+m[0]+']'+tail.slice(m.index+m[0].length,m.index+m[0].length+14));
select.selectedIndex=matches.length-1;
let delta=0n;
function step(amount){
  const m=matches[select.selectedIndex], next=BigInt(m[0])+delta+amount;
  if(next<0n){ui.status.textContent='Already at zero.';return}
  delta+=amount;
  show(base+tail.slice(0,m.index)+String(next).padStart(m[0].startsWith('0')?m[0].length:1,'0')+tail.slice(m.index+m[0].length));
}
select.onchange=()=>{delta=0n;step(0n)};
const bar=node(fields,'header');
button(bar,'Decrease',()=>step(-1n));
button(bar,'Increase',()=>step(1n));
step(0n);
