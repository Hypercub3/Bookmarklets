const ui = panel('article-timeline','Article Timeline');
const {field,results} = browse(ui);
const {text,jump} = articleText();
const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const month = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?';
const day = '\\d{1,2}(?:st|nd|rd|th)?';
const year = '(?:1[0-9]{3}|20[0-9]{2}|21[0-9]{2})';
const dates = new RegExp('\\b(?:'+year+'-\\d{1,2}-\\d{1,2}|'+month+'\\s+(?:'+day+',?\\s+)?'+year+'|'+day+'\\s+'+month+'\\s+'+year+'|'+year+')\\b','gi');
const events=[];
const sentences=typeof Intl.Segmenter==='function' ? new Intl.Segmenter('en',{granularity:'sentence'}).segment(text) : null;
for (const m of text.matchAll(dates)) {
  const raw=m[0];
  const nums=raw.match(/\d+/g).map(Number);
  const iso=raw.includes('-');
  const y=iso?nums[0]:nums.at(-1);
  const mon=raw.match(/[a-z]{3}/i);
  const mo=iso?nums[1]:mon?months.indexOf(mon[0].toLowerCase())+1:1;
  const d=iso?nums[2]:nums.length>1?nums[0]:1;
  const date=new Date(Date.UTC(y,mo-1,d));
  if (date.getUTCFullYear()!==y || date.getUTCMonth()!==mo-1 || date.getUTCDate()!==d) continue;
  const sentence=sentences?.containing(m.index)?.segment || text.slice(Math.max(0,m.index-90),m.index+raw.length+90);
  events.push({date,raw,sentence:sentence.trim(),index:m.index});
}
events.sort((a,b)=>a.date-b.date);
const search=field('Filter events');
const years=field('Include standalone years','checkbox');
years.checked=true;
const reverse=field('Newest first','checkbox');
const list=results();
function render() {
  list.replaceChildren();
  for (const event of reverse.checked?[...events].reverse():events) {
    if ((!years.checked && event.raw.length===4) || !event.sentence.toLowerCase().includes(search.value.toLowerCase())) continue;
    const row=button(list,'',()=>jump(event.index,event.raw.length));
    node(row,'b',event.raw);
    row.append(event.sentence);
  }
  ui.status.textContent=list.childElementCount+' dates · Choose an event to locate the date.';
}
search.oninput=years.onchange=reverse.onchange=render;
render();
