function pageLinks(local=false){
  const items=[];
  for(const a of document.links){
    if(!a.hasAttribute('href'))continue;
    let url;
    try{url=new URL(a.getAttribute('href'),a.baseURI)}catch{continue}
    if(!['http:','https:'].includes(url.protocol)&&!(local&&url.protocol==='file:'))continue;
    const label=(a.innerText||a.getAttribute('aria-label')||a.querySelector('img')?.alt||a.title||'').replace(/\s+/g,' ').trim();
    items.push({a,url,label:label||'Unlabeled link'});
  }
  return items;
}
function showLink(ui,a){
  if(!a.isConnected||!a.getClientRects().length){
    ui.status.textContent='This link is hidden or no longer on the page.';
    return;
  }
  a.scrollIntoView({block:'center',inline:'center'});
  ui.root.querySelector('.fold').click();
  a.animate?.([{outline:'4px solid #e24b19'},{outline:'4px solid transparent'}],2400);
}
