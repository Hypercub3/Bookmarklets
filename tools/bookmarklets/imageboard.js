function imageBoard(id,title,modes,setup){
  const ui=panel(id,title);
  if(!needPhotos(ui))return;
  const {field}=browse(ui,870);
  const picker=field('Image','select');
  photos.forEach((img,i)=>node(picker,'option',(i+1)+' · '+photoName(img)+' · '+photoSize(img)));
  const bar=node(ui.body,'div');
  bar.className='options';
  const mode=field('Tool','select',bar);
  modes.forEach(m=>node(mode,'option',m));
  const canvas=node(ui.body,'canvas');
  canvas.setAttribute('aria-label','Image workspace');
  node(ui.root,'style',[
    '.options{display:flex;align-items:end;gap:8px;flex-wrap:wrap}.options label{flex:1;min-width:100px}',
    'canvas{display:block;margin:auto;max-width:100%;max-height:48dvh;touch-action:none;cursor:crosshair;background:#eef2f8;outline:1px solid #bbc9de}',
    'input[type=color]{height:37px}[hidden]{display:none!important}'
  ].join(''));
  const ctx=canvas.getContext('2d');
  const records=new Map();
  const say=text=>ui.status.textContent=text;
  const api=setup({ui,canvas,ctx,mode,say,field:(label,type)=>field(label,type,bar)});
  let photo,history,draft;
  const undo=button(ui.actions,'Undo',()=>{history.pop();draw()});
  button(ui.actions,'Clear',()=>{history.length=0;draw()});
  function open(){
    draft=null;
    photo=photos[picker.selectedIndex];
    if(!records.has(photo)) records.set(photo,[]);
    history=records.get(photo);
    const w=photo.naturalWidth,h=photo.naturalHeight;
    canvas.hidden=ui.actions.hidden=!w||!h||w*h>16777216||Math.max(w,h)>16384;
    if(canvas.hidden){say('Choose a loaded image up to 16 megapixels and 16,384 pixels per side.');return}
    canvas.width=w;canvas.height=h;
    draw();
  }
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(photo,0,0,canvas.width,canvas.height);
    const size=Math.max(1,Math.max(canvas.width,canvas.height)/280);
    ctx.lineWidth=size;ctx.lineCap='round';
    undo.disabled=!history.length;
    say(api.hint);
    history.forEach(item=>api.paint(item,size));
    if(draft)api.paint(draft,size);
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    const clamp=(n,limit)=>Math.min(limit,Math.max(0,Math.round(n*limit)));
    return {x:clamp((e.clientX-r.left)/r.width,canvas.width),y:clamp((e.clientY-r.top)/r.height,canvas.height)};
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||draft)return;
    const a=point(e), settings=api.start(mode.value);
    if(!settings)return;
    canvas.setPointerCapture(e.pointerId);
    draft={...settings,id:e.pointerId,tool:mode.value,a,b:a};
    draw();
  };
  canvas.onpointermove=e=>{if(draft?.id===e.pointerId){draft.b=point(e);draw()}};
  canvas.onpointerup=e=>{
    if(draft?.id!==e.pointerId)return;
    draft.b=point(e);
    if(!api.keep)history.length=0;
    history.push(draft);draft=null;draw();
  };
  canvas.onlostpointercapture=e=>{if(draft?.id===e.pointerId){draft=null;draw()}};
  picker.onchange=open;
  open();
}
