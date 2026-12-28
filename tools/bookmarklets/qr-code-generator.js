const ui=panel('qr-code-generator','QR Code Generator');
const qr=new QRCode(0,1);
qr.addData(location.href);
try{qr.make()}catch{ui.status.textContent='Address too long. Try a shorter URL.';return}
const canvas=node(ui.body,'canvas'), ctx=canvas.getContext('2d');
canvas.width=canvas.height=(qr.moduleCount+8)*8;
canvas.style.width='100%';
canvas.setAttribute('aria-label','QR code for this address');
ctx.fillStyle='white';
ctx.fillRect(0,0,canvas.width,canvas.height);
ctx.fillStyle='black';
qr.modules.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)ctx.fillRect((x+4)*8,(y+4)*8,8,8)}));
node(ui.body,'p',location.href);
button(ui.actions,'Save PNG',()=>{
  const a=document.createElement('a');
  a.download='page-qr.png';
  a.href=canvas.toDataURL();
  a.click();
});
