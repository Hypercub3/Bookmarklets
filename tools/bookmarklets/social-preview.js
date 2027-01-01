const ui=panel('social-preview','Social Preview');
const {field}=browse(ui,500);
const tags=new Map();
for(const meta of document.querySelectorAll('meta[content]')){
  const key=(meta.getAttribute('property')||meta.name).trim().toLowerCase();
  if(meta.content.trim()&&!tags.has(key))tags.set(key,meta.content.trim());
}
const picker=field('Card','select');
for(const label of ['Open Graph','X / Twitter'])node(picker,'option',label);
node(ui.root,'style',[
  'article{border:1px solid #becce0;border-radius:13px;overflow:hidden;margin:12px 0;color:#162439}',
  'article img{width:100%;aspect-ratio:1.91;display:block;object-fit:cover}article div{padding:12px}',
  'article.compact{display:flex;align-items:center}article.compact img{width:30%;aspect-ratio:1}',
  'small{color:#506381}article strong{display:block;font-size:17px;margin:4px 0}article p{margin:0}',
  'summary{color:#164ea6;cursor:pointer}dt{font-weight:600}dd{margin:0 0 8px}'
].join(''));
const card=node(ui.body,'article'),details=node(ui.body,'details');
node(details,'summary','Metadata used');
const report=node(details,'dl');
function render(){
  card.replaceChildren();report.replaceChildren();
  const x=picker.selectedIndex===1;
  const pick=(key,fallback,extras=[])=>{
    const keys=[...(x?['twitter:'+(key==='site_name'?'site':key)]:[]),'og:'+key,...extras];
    const match=keys.find(k=>tags.has(k));
    const value=tags.get(match)||fallback;
    node(report,'dt',match||key+' (fallback)');node(report,'dd',value||'Missing');
    return value;
  };
  const title=pick('title',document.title||'Untitled');
  const description=pick('description','',['description']);
  const image=assetURL(pick('image','',['og:image:url','og:image:secure_url']));
  const site=pick('site_name',location.hostname);
  const address=assetURL(pick('url',location.href))||location.href;
  const compact=x&&tags.get('twitter:card')!=='summary_large_image';
  card.classList.toggle('compact',compact);
  if(image)assetPreview(card,image,pick('image:alt',title));
  const text=node(card,'div');
  node(text,'small',[site,new URL(address).hostname].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '));
  node(text,'strong',title);
  if(description)node(text,'p',description);
  ui.status.textContent='Approximate preview.'+(!image?' No usable preview image.':'')+(!description?' No description.':'');
}
picker.onchange=render;render();
