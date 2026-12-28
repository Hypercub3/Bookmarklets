function marks(){
  const groups=new Map();
  for(const el of document.querySelectorAll('span[data-hc-term],span[data-highlighted-term-bkmk],span[data-highlight-term]')){
    const term=el.dataset.hcTerm||el.dataset.highlightedTermBkmk||el.dataset.highlightTerm||el.textContent;
    const key=el.dataset.hcMatch||el;
    if(!groups.has(key))groups.set(key,{term,parts:[],first:el});
    groups.get(key).parts.push(el);
  }
  return [...groups.values()];
}
function byTerm(){
  const map=new Map();
  for(const m of marks()){
    if(!map.has(m.term))map.set(m.term,[]);
    map.get(m.term).push(m);
  }
  return map;
}
function removeMarks(items){
  for(const m of items)for(const el of m.parts){
    if(el.dataset.highlightedTermBkmk&&window.bkmkHL)delete window.bkmkHL[el.dataset.highlightedTermBkmk];
    el.replaceWith(...el.childNodes);
  }
}
function paint(items,color){
  for(const m of items)for(const el of m.parts){
    el.style.setProperty('background-color',color,'important');
    el.style.setProperty('color','#111827','important');
    el.style.boxShadow='none';
    delete el.dataset.hcHidden;
  }
}
function jump(m){
  m.first.scrollIntoView({block:'center',behavior:'instant'});
  for(const el of m.parts)el.animate?.([{outline:'3px solid #ea580c'},{outline:'3px solid transparent'}],1300);
}
