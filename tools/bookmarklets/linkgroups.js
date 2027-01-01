function linkGroups(id,title,domains){
  const ui=panel(id,title);
  const {field,results}=browse(ui,510);
  const search=field(domains?'Filter by host, destination or text':'Filter by destination or text');
  const list=results();
  node(ui.root,'style',[
    'details{border-bottom:1px solid #ced9eb;padding:8px 0}',
    'summary{cursor:pointer;font-weight:600;color:#153d79;padding:5px 2px}',
    'summary span{float:right;padding:0 8px;background:#e9eff7;border-radius:12px;margin-left:5px}',
    'article{padding:7px 4px}a{display:block;color:#164ea6}small{display:block;color:#52647e}'
  ].join(''));
  let groups;
  function scan(){
    const map=new Map();
    for(const item of pageLinks()){
      if(domains&&item.url.hostname===location.hostname)continue;
      const key=domains?item.url.hostname:item.url.href;
      if(!map.has(key))map.set(key,[]);
      map.get(key).push(item);
    }
    groups=[...map].filter(([,rows])=>domains||rows.length>1).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
    render();
  }
  function render(){
    const q=search.value.trim().toLowerCase();
    list.replaceChildren();
    let total=0;
    for(const [key,rows] of groups){
      if(q&&!rows.some(r=>(r.label+' '+r.url.href).toLowerCase().includes(q)))continue;
      total+=rows.length;
      const group=node(list,'details');
      const summary=node(group,'summary');
      node(summary,'span',rows.length);summary.append(key);
      group.ontoggle=()=>{
        if(!group.open||group.children.length>1)return;
        if(domains){
          const destinations=new Map();
          for(const {url,label} of rows){
            if(!destinations.has(url.href))destinations.set(url.href,{label,count:0});
            destinations.get(url.href).count++;
          }
          for(const [href,{label,count}] of destinations){
            const row=node(group,'article');
            node(row,'small',label+(count>1?' · ×'+count:''));
            const link=node(row,'a',href);
            link.href=href;link.target='_blank';link.rel='noopener noreferrer';
          }
        }else{
          rows.forEach(({a,label},i)=>button(group,(i+1)+' · '+label,()=>showLink(ui,a)));
        }
      };
    }
    const count=list.childElementCount;
    ui.status.textContent=count?total+(total===1?' link':' links')+' · '+count+(domains?' external host':' repeated destination')+(count===1?'':'s'):
      q?'No groups match your filter.':domains?'No external web links found.':'No repeated web addresses found.';
  }
  search.oninput=render;
  button(ui.actions,'Scan again',scan);
  scan();
}
