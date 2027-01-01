function scriptInput(id,title){
  const ui=workbench(id,title);
  const {field}=browse(ui,540);
  const links=linksOnPage();
  const picker=links.length?field('Bookmarklet on this page','select'):null;
  const source=ui.field('Bookmarklet URL or JavaScript',ui.selection,4);
  source.placeholder='Paste a javascript: URL or JavaScript source';
  if(picker){
    node(picker,'option','Paste or select code');
    for(const [name] of links)node(picker,'option',name);
    if(!ui.selection&&links.length===1){
      picker.selectedIndex=1;
      source.value=links[0][1];
    }
    picker.onchange=()=>{
      source.value=links[picker.selectedIndex-1]?.[1]||'';
      source.oninput?.();
    };
    source.addEventListener('input',()=>picker.selectedIndex=0);
  }
  node(ui.root,'style','textarea{tab-size:2;white-space:pre;overflow:auto}textarea:not([readonly]){white-space:pre-wrap;overflow-wrap:anywhere}textarea[readonly]{background:#f2f6fc;color:#142742}section.folded{max-width:min(360px,100vw - 24px)}@media(max-height:760px){textarea{margin:3px 0 6px}textarea:not([readonly]){height:10dvh}textarea[readonly]{height:23dvh}.results{max-height:33dvh}label{margin:5px 0}p{margin:6px 0}footer{margin-top:5px}}');
  return {ui,source,field};
}
