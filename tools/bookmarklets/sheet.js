function sheet(title,columns){
  const win=window.open('','_blank');
  if(!win)throw Error('Allow pop-ups for the preview.');
  win.opener=null;
  const doc=win.document;doc.title=title;
  const add=(parent,tag,text='')=>{const el=doc.createElement(tag);el.textContent=text;parent.append(el);return el};
  add(doc.head,'style','body{font:14px system-ui;color:#13253e;margin:24px}button{padding:10px 16px;background:#184da1;color:white;border:0;border-radius:8px}main{display:grid;gap:16px;grid-template-columns:repeat('+columns+',minmax(0,1fr))}figure{margin:0;break-inside:avoid}img,canvas{width:100%;height:150px;object-fit:contain;background:#f1f5f9}figcaption{overflow-wrap:anywhere;font-size:12px}@media print{button{display:none}}');
  const print=add(doc.body,'button','Print / Save PDF');print.onclick=()=>win.print();
  add(doc.body,'h2',title);const grid=add(doc.body,'main');
  return {win,print,append(el,caption){const fig=add(grid,'figure');fig.append(el);add(fig,'figcaption',caption)}};
}
