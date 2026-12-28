function lookup(...keys){
  for(const key of keys){
    const value=meta.find(([k,v])=>k===key&&v)?.[1];
    if(value)return value;
  }
  return '';
}
const pageTitle=String(article.headline||lookup('og:title','twitter:title')||document.title||location.hostname);
const authors=[article.author||meta.filter(([key])=>key==='citation_author').map(([,v])=>v)].flat()
  .map(a=>typeof a==='string'?a:a?.name).filter(Boolean).join(', ')||lookup('author','dc.creator','byl')||
  document.querySelector('[rel=author],[itemprop=author],.byline')?.innerText?.trim();
const published=article.datePublished||lookup('article:published_time','datepublished','citation_publication_date','dc.date','date')||
  document.querySelector('time[itemprop=datePublished],time.published,article time[datetime]')?.dateTime;
const canonical=document.querySelector('link[rel~="canonical" i][href]')?.href;
const description=lookup('description','og:description','twitter:description')||article.description;
