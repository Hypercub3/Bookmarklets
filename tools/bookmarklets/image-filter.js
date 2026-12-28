const ui=panel('image-filter','Image Filter');
function minimum(title){
  const input=node(node(ui.body,'p'),'input');
  input.type='number';input.min=0;input.value=100;input.style.width='6em';
  input.setAttribute('aria-label',title);
  input.after(' '+title+' (px)');
  return input;
}
const width=minimum('Minimum width'),height=minimum('Minimum height');
const changed=new Map();
function restore(){
  for(const [img,[value,priority]] of changed)img.style.setProperty('display',value,priority);
  changed.clear();
}
button(ui.actions,'Apply',()=>{
  if(![width,height].every(el=>el.value!==''&&el.checkValidity())){ui.status.textContent='Enter nonnegative whole numbers.';return}
  restore();
  for(const img of document.images){
    if(!img.naturalWidth||img.naturalWidth>=width.valueAsNumber&&img.naturalHeight>=height.valueAsNumber)continue;
    changed.set(img,[img.style.display,img.style.getPropertyPriority('display')]);
    img.style.setProperty('display','none','important');
  }
  ui.status.textContent=changed.size+' hidden. Close to restore.';
});
button(ui.actions,'Restore',()=>{restore();ui.status.textContent='Images restored.'});
ui.signal.onabort=restore;
