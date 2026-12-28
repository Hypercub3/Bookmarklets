const {ui,run}=queryPanel('multi-engine-search','Multi-Engine Search');
const options=[['Google','https://www.google.com/search?q='],['Bing','https://www.bing.com/search?q='],['DuckDuckGo','https://duckduckgo.com/?q='],['Google Scholar','https://scholar.google.com/scholar?q=']].map(([name,url],i)=>{
  const label=node(ui.body,'p'),wrap=node(label,'label'),check=node(wrap,'input');
  check.type='checkbox';check.checked=i===0;
  wrap.append(name);
  return {url,check,name};
});
const links=node(ui.body,'div');
button(ui.actions,'Search selected',()=>run(q=>{
  const urls=[];
  links.replaceChildren();
  for(const {name,url,check} of options)if(check.checked){
    const a=node(node(links,'p'),'a','Open '+name);
    a.href=url+encodeURIComponent(q);a.target='_blank';a.rel='noopener noreferrer';
    urls.push(a.href);
  }
  ui.status.textContent=urls.length?'Use the links above if tabs were blocked.':'Choose a search engine.';
  return urls;
}));
