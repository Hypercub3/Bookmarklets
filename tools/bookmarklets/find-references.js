const main=document.querySelector('article')||document.querySelector('main')||document.body;
const refs=new Map();
for(const el of main.querySelectorAll('cite, [role=doc-biblioentry], [role=doc-endnote], .references li, .footnotes li, #references li, [itemprop=citation]')){
  const text=el.innerText?.trim();
  if(text)refs.set(text,el.querySelector('a[href]')?.href||'');
}
const links=new Map();
for(const a of main.querySelectorAll('a[href]')){
  if(!/^https?:$/.test(a.protocol)||a.closest('nav,footer,aside'))continue;
  if(a.hostname!==location.hostname||a.closest('cite,sup,.references,.footnotes,[role=doc-bibliography]'))links.set(a.href,a.innerText.trim()||a.title);
}
const ui=panel('find-references','Find References');
const lines=[];
for(const [name,items] of [['Citations and notes',refs],['Source links',links]]){
  node(ui.body,'h3',name+' · '+items.size);
  for(const pair of items){
    const [text,url]=items===links?[pair[1],pair[0]]:pair;
    const p=node(ui.body,'p',text+' ');
    if(/^https?:\/\//.test(url)){
      const a=node(p,'a',url);
      a.target='_blank';a.href=url;a.rel='noopener noreferrer';
    }
    lines.push(p.textContent.trim());
  }
}
if(lines.length)output(ui,lines.join('\n\n'),'References to copy');
else ui.status.textContent='No marked citations or source links found.';
