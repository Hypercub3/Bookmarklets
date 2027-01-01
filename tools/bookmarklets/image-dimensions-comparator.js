const ui=panel('image-dimensions-comparator','Image Dimensions Comparator');
if(!needPhotos(ui))return;
const {field,results}=browse(ui,760);
const labels=['Page order','Name','Intrinsic width','Intrinsic height','Displayed width','Displayed height','Horizontal scale','Vertical scale'];
const key=field('Sort by','select');
labels.forEach(label=>node(key,'option',label));
const list=results();
node(ui.root,'style','.results{max-height:58dvh}.results button{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:4px 12px;align-items:center}.results small{display:block;color:#425677}');
let reverse=false;
function render(){
  list.replaceChildren();
  const rows=photos.map((img,i)=>{
    const {width:w,height:h}=img.getBoundingClientRect();
    return [i,photoName(img),img.naturalWidth,img.naturalHeight,w,h,w/img.naturalWidth,h/img.naturalHeight];
  });
  const k=key.selectedIndex;
  rows.sort((a,b)=>(reverse?-1:1)*(k===1?a[k].localeCompare(b[k]):a[k]-b[k]));
  const round=n=>Math.round(n*10)/10;
  for(const [i,name,w,h,x,y,s,t] of rows){
    const row=button(list,'',()=>{
      const img=photos[i];
      img.scrollIntoView({block:'center',inline:'center'});
      img.animate([{outline:'4px solid #f43f5e'},{outline:'4px solid transparent'}],1800);
      ui.root.querySelector('.fold').click();
    });
    node(row,'b',(i+1)+' · '+name);
    for(const [label,value] of [['Intrinsic',w+' × '+h],['Displayed',round(x)+' × '+round(y)],['Scale (X × Y)',round(100*s)+'% × '+round(100*t)+'%']]){
      const cell=node(row,'span');
      node(cell,'small',label);cell.append(value);
    }
  }
  ui.status.textContent=rows.length+' images · Select a row to locate its image.';
}
key.onchange=render;
const order=button(ui.actions,'Ascending',()=>{reverse=!reverse;order.textContent=reverse?'Descending':'Ascending';render()});
button(ui.actions,'Refresh sizes',render);
render();
