function toolsvgextractor(ui,mode){
  Object.assign(ui,studio(ui));
  const {body,actions,signal,say,field,range,choose,act,listen,clean,interval,temporary,copy,save,clock}=ui;
  const svgs=[...document.querySelectorAll('svg')];
  if(!svgs.length)return say('No inline SVG found.');
  const select=choose('Graphic',svgs.map((el,i)=>(i+1)+' · '+(el.getAttribute('aria-label')||el.getAttribute('viewBox')||'SVG')),render);
  const preview=node(body,'img');preview.style.maxHeight='36dvh';let blob;
  function sanitize(el){
   if(!/^(svg|g|path|circle|ellipse|line|polyline|polygon|rect|text|tspan|title|desc|defs|linearGradient|radialGradient|stop|clipPath)$/.test(el.localName))return;
   const out=document.createElementNS('http://www.w3.org/2000/svg',el.localName);
   for(const a of el.attributes){
   if(!/^(viewBox|width|height|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|d|points|transform|fill|stroke|stroke-width|opacity|fill-rule|id|offset|stop-color|font-size|text-anchor)$/.test(a.name))continue;
   if(/^(fill|stroke|stop-color)$/.test(a.name)&&!/^([a-z]+|#[a-f0-9]+|rgba?\([\d., %]+\)|url\(#[\w-]+\))$/i.test(a.value))continue;
   out.setAttribute(a.name,a.value)
   }
   for(const child of el.childNodes){
   if(child.nodeType===3)out.append(child.data);
   if(child.nodeType===1){const safe=sanitize(child);if(safe)out.append(safe)}
   }
   return out
  }
  function render(){
   const svg=sanitize(svgs[select.selectedIndex]);
   blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'});
   URL.revokeObjectURL(preview.src);preview.src=URL.createObjectURL(blob)
  }
  render();clean(()=>URL.revokeObjectURL(preview.src));act('Download SVG',()=>save(blob,'graphic.svg'))
}
toolsvgextractor(panel("svg-extractor","SVG Extractor"),0);
