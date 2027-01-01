const ui=panel('link-numbering','Link Numbering');
const {field}=browse(ui,380);
const input=field('Link number','number');
input.min=1;
const preview=node(ui.body,'p');
const layer=node(ui.root,'div');
layer.setAttribute('aria-hidden','true');
ui.root.prepend(layer);
node(ui.root,'style',[
  'section{position:relative} .tag{position:fixed;pointer-events:none;background:#153b86;color:white;',
  'font:bold 12px/17px system-ui;border-radius:5px;padding:0 4px;box-shadow:0 0 0 1px white}'
].join(''));
let links=[],frame;
function paint(){
  frame=0;
  const badges=document.createDocumentFragment();
  for(const [i,{a}] of links.entries()){
    const r=a.getClientRects()[0];
    if(!r||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const tag=node(badges,'span',i+1);
    tag.className='tag';
    tag.style.left=Math.max(0,Math.min(innerWidth-38,r.left-9))+'px';
    tag.style.top=Math.max(0,r.top-12)+'px';
  }
  layer.replaceChildren(badges);
}
function refresh(){if(!frame)frame=requestAnimationFrame(paint)}
function scan(){
  links=pageLinks().filter(({a})=>{
    const r=a.getBoundingClientRect();
    return r.width&&r.height&&getComputedStyle(a).visibility==='visible'&&
      (a.checkVisibility?a.checkVisibility({opacityProperty:true,visibilityProperty:true}):true);
  });
  input.max=links.length;input.value='';
  cancelAnimationFrame(frame);paint();update();input.focus();
}
function update(){
  const item=links[input.valueAsNumber-1];
  open.disabled=locate.disabled=!item;
  preview.textContent=item?item.label+' · '+item.url.href:'';
  ui.status.textContent=links.length===1?'Enter 1 to preview the link.':links.length?'Enter a number from 1 to '+links.length+'.':'No visible web links found.';
}
const open=button(ui.actions,'Open in new tab',()=>{
  const item=links[input.valueAsNumber-1];
  if(item)window.open(item.url.href,'_blank','noopener,noreferrer');
});
const locate=button(ui.actions,'Locate',()=>showLink(ui,links[input.valueAsNumber-1].a));
button(ui.actions,'Scan again',scan);
input.oninput=update;
input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();open.click()}};
for(const type of ['scroll','resize'])window.addEventListener(type,refresh,{capture:true,passive:true,signal:ui.signal});
ui.signal.onabort=()=>cancelAnimationFrame(frame);
scan();
