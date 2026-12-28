const ui=panel('citation-generator','Citation Generator');
function get(...keys){return keys.map(key=>meta.find(([k,v])=>k===key&&v)?.[1]).find(Boolean)}
const authorNames=meta.filter(([k])=>k==='citation_author').map(([,v])=>v);
const by=authorNames.length?authorNames:[article.author||get('author','dc.creator','article:author')].flat().map(a=>a?.name||a).filter(Boolean);
const title=get('citation_title')||article.headline||get('og:title')||document.title||'Untitled';
const site=get('og:site_name')||article.publisher?.name||location.hostname;
const raw=get('citation_publication_date','article:published_time','datepublished','dc.date')||article.datePublished||'';
const year=String(raw).match(/\b\d{4}\b/)?.[0]||'n.d.';
const date=String(raw).match(/^(\d{4})[-/](\d\d)[-/](\d\d)/);
const month=date&&new Date(Date.UTC(+date[1],+date[2]-1,+date[3])).toLocaleString('en-US',{month:'long',timeZone:'UTC'});
const when=date?month+' '+Number(date[3])+', '+year:year;
const url=location.href;
const inverted=by.map(name=>String(name).replace(/^([^,]+) ([^, ]+)$/,'$2, $1'));
const apa=inverted.map(name=>name.replace(/, (.+)$/,(_,given)=>', '+given.split(/\s+/).map(w=>w[0]+'.').join(' '))).join(' & ');
const author=by.join(', '), prefix=author?[inverted[0],...by.slice(1)].join(' and ')+'. ':'';
const bib=s=>String(s).replace(/[{}\\]/g,'').replace(/[%&#_$]/g,'\\$&');
const formats={
  APA:(apa||title)+' ('+(date?year+', '+month+' '+Number(date[3]):year)+'). '+(author?title+'. ':'')+site+'. '+url,
  MLA:prefix+'“'+title+'.” '+site+', '+(date?Number(date[3])+' '+month+' '+year:year)+', '+url+'.',
  Chicago:prefix+'“'+title+'.” '+site+'. '+when+'. '+url+'.',
  BibTeX:'@misc{page'+year.replace(/\./g,'')+',\n'+(author?'  author = {'+bib(by.join(' and '))+'},\n':'')+'  title = {'+bib(title)+'},\n  year = {'+year+'},\n  url = {'+bib(url)+'},\n  urldate = {'+new Date().toISOString().slice(0,10)+'}\n}'
};
const select=node(node(ui.body,'label','Citation style '),'select');
for(const key of Object.keys(formats))node(select,'option',key);
const {field}=output(ui,formats.APA,'Citation draft');
field.rows=7;
field.readOnly=false;
node(ui.body,'p','Draft only. Check names, date, punctuation and italics before use.');
select.onchange=()=>{field.value=formats[select.value];ui.status.textContent=''};
