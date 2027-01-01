function textQR(selected){
  const el=document.activeElement;
  const value=selected?(el?.matches('textarea,input:not([type=password])')&&el.selectionEnd>el.selectionStart?
    el.value.slice(el.selectionStart,el.selectionEnd):getSelection()?.toString()||''):'';
  const ui=panel('qr-code-generator',selected?'QR code · Selected text':'QR code · Custom text');
  const input=node(node(ui.body,'label',selected?'Selected text':'Text or URL'),'textarea');
  input.rows=3;input.value=value;
  const canvas=node(ui.body,'canvas');
  canvas.style.cssText='width:100%;max-height:46dvh;object-fit:contain;image-rendering:pixelated';
  canvas.setAttribute('aria-label','QR code for the text above');
  function reset(){
    canvas.hidden=true;save.disabled=true;
    ui.status.textContent='Enter text, then choose Generate. The code is created locally.';
  }
  function generate(){
    reset();if(!input.value)return;
    const bytes=new TextEncoder().encode(input.value);
    if(bytes.length>2953){ui.status.textContent='Text too long. Use at most 2,953 UTF-8 bytes.';return}
    const qr=new QRCode(0,1);
    qr.addData(String.fromCharCode(...bytes));
    try{qr.make()}catch{ui.status.textContent='This text does not fit. Try a shorter message.';return}
    canvas.width=canvas.height=(qr.moduleCount+8)*8;
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='black';
    qr.modules.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+4)*8,(y+4)*8,8,8)}));
    canvas.hidden=false;save.disabled=false;
    ui.status.textContent=bytes.length+' UTF-8 bytes. Anyone who scans this code can read the text.';
  }
  button(ui.actions,'Generate',generate);
  const save=button(ui.actions,'Save PNG',()=>{
    const link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download='text-qr.png';link.click();
  });
  input.oninput=reset;generate();if(!value)input.focus();
}
