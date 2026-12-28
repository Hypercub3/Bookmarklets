const meta=[...document.querySelectorAll('meta[content]')].map(m=>[(m.name||m.getAttribute('property')||m.getAttribute('itemprop')||'').toLowerCase(),m.content.trim()]);
const articles=[];
function inspect(obj){
  if(!obj||typeof obj!=='object')return;
  if(Array.isArray(obj)){obj.forEach(inspect);return}
  if(obj.datePublished||obj.dateModified||obj.headline)articles.push(obj);
  inspect(obj['@graph']);
  inspect(obj.mainEntity);
}
for(const s of document.querySelectorAll('script[type="application/ld+json"]')){
  try{inspect(JSON.parse(s.textContent))}catch{}
}
const article=articles.find(a=>a.datePublished)||articles[0]||{};
const main=document.querySelector('article')||document.querySelector('main')||document.body;
