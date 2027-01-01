const ui=panel('image-sequence-viewer','Image Sequence Viewer');
if(!needPhotos(ui))return;
const {field,results}=browse(ui,1050);
node(ui.root,'style',[
  '.results{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(145px,100%),1fr));gap:8px;max-height:60dvh}',
  '.results label{padding:8px;background:#f1f5f9;border-radius:9px;margin:0}',
  '.results img{display:block;width:100%;height:95px;object-fit:contain;margin:5px 0}',
  '.strip{height:64dvh;overflow:auto;overscroll-behavior:contain;background:#172030}',
  '.strip img{display:block;margin:auto;width:var(--width,100%)}[hidden]{display:none!important}'
].join(''));
const list=results();
const checks=photos.map((img,i)=>{
  const c=field((i+1)+' · '+photoName(img),'checkbox',list);
  c.checked=true;
  photoCopy(c.parentNode,img).loading='lazy';
  node(c.parentNode,'small',photoSize(img));
  c.onchange=update;
  return c;
});
const strip=node(ui.body,'div');
strip.className='strip';strip.tabIndex=0;
const width=field('Reading width','range');
Object.assign(width,{min:25,max:100,value:100});
width.oninput=()=>strip.style.setProperty('--width',width.value+'%');
const read=button(ui.actions,'Read selection',()=>{
  photos.forEach((img,i)=>{if(checks[i].checked)photoCopy(strip,img).loading='lazy'});
  mode(true);strip.scrollTop=0;strip.focus();
});
const all=button(ui.actions,'Select all',()=>select(true));
const none=button(ui.actions,'Clear selection',()=>select(false));
const back=button(ui.actions,'Choose images',()=>{strip.replaceChildren();mode(false);read.focus()});
function mode(reading){
  list.hidden=read.hidden=all.hidden=none.hidden=reading;
  strip.hidden=width.parentNode.hidden=back.hidden=!reading;
}
function select(on){checks.forEach(c=>c.checked=on);update()}
function update(){
  const n=checks.filter(c=>c.checked).length;
  read.disabled=!n;
  ui.status.textContent=n+' of '+photos.length+' selected · Page order';
}
mode(false);update();
