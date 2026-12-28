const ui=panel('focus-paragraph','Focus Paragraph');
ui.box.style.width='min(270px,100vw - 24px)';
const paragraphs=[...document.querySelectorAll('p')].filter(p=>p.getClientRects().length&&p.innerText.trim());
if(!paragraphs.length){ui.status.textContent='No visible paragraphs found.';return}
const cls='hc-dim-'+Math.random().toString(36).slice(2);
const style=node(document.head,'style','.'+cls+'{opacity:.2!important}');
let index=-1;
function focus(i,scroll=false){
  i=Math.max(0,Math.min(paragraphs.length-1,i));
  if(index===i&&!scroll)return;
  if(index>=0)paragraphs[index].classList.add(cls);
  index=i;
  const current=paragraphs[i];
  current.classList.remove(cls);
  ui.status.textContent=(i+1)+' of '+paragraphs.length;
  if(scroll)current.scrollIntoView({block:'center'});
}
function point(e){
  const i=paragraphs.indexOf(e.target.closest?.('p'));
  if(i>=0)focus(i);
}
for(const event of ['pointerover','pointerdown','focusin'])document.addEventListener(event,point,{signal:ui.signal});
for(const p of paragraphs)p.classList.add(cls);
button(ui.actions,'Previous',()=>focus(index-1,true));
button(ui.actions,'Next',()=>focus(index+1,true));
const initial=paragraphs.findIndex(p=>p.getBoundingClientRect().bottom>innerHeight*.25);
focus(initial<0?paragraphs.length-1:initial);
ui.signal.onabort=()=>{style.remove();for(const p of paragraphs)p.classList.remove(cls)};
