imageBoard('image-ruler','Image Ruler',['Distance','Rectangle'],({ctx,say})=>({
  hint:'Drag across the picture to measure in intrinsic image pixels.',
  start:()=>({}),
  paint({a,b,tool},size){
    const w=b.x-a.x,h=b.y-a.y;
    ctx.beginPath();
    if(tool==='Rectangle'){
      ctx.rect(a.x,a.y,w,h);
      ctx.fillStyle='#197abc33';ctx.fill();
      say(Math.abs(w)+' × '+Math.abs(h)+' px · Area '+Math.abs(w*h)+' px²');
    }else{
      ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
      say(Math.hypot(w,h).toFixed(2)+' px · Δx '+w+' px · Δy '+h+' px');
    }
    ctx.lineWidth=size*2;ctx.strokeStyle='#122136';ctx.stroke();
    ctx.lineWidth=size;ctx.strokeStyle='#69f9ff';ctx.stroke();
    for(const p of [a,b]){
      ctx.beginPath();ctx.arc(p.x,p.y,size*1.6,0,2*Math.PI);
      ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#122136';ctx.stroke();
    }
  }
}));
