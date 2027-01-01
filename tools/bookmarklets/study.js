function visible(el) {
  return el && !el.isContentEditable && !el.closest('script,style,noscript,template,svg,button,select,textarea,nav,[hidden],[aria-hidden=true],[data-hc-reading]') &&
    el.getClientRects().length && getComputedStyle(el).visibility==='visible';
}
function study(id,title) {
  const ui=panel(id,title);
  const controls=browse(ui,455);
  const articles=[...document.querySelectorAll('article')].filter(visible);
  const root=(articles.length===1 && articles[0]) || [...document.querySelectorAll('main')].find(visible) || document.body;
  node(ui.root,'style',[
    '.results{max-height:49dvh} .results article{padding:10px 0;border-bottom:1px solid #d4deec}',
    '.results article:first-child{padding-top:0}.results button:hover{background:#cfdef4}',
    '.results a{color:#134aab;text-decoration:underline}.results small{display:block;color:#435877;font-size:13px}',
    '.results .links{display:flex;flex-wrap:wrap;gap:6px}.results .links button{width:auto;margin:0;font-weight:600}',
    'meter{width:100%;height:16px;display:block} summary{cursor:pointer}textarea{margin-top:8px}'
  ].join(''));
  function locate(el) {
    if (!el?.isConnected) {ui.status.textContent='The page changed. Run the tool again.';return;}
    el.scrollIntoView({block:'center',behavior:'instant'});
    el.animate?.([{outline:'3px solid #2666cd'},{outline:'3px solid transparent'}],1600);
    if (innerWidth<800 && !ui.box.classList.contains('folded')) ui.box.querySelector('.fold').click();
  }
  function copyAction(name,read) {
    const manual=node(ui.box,'textarea');
    manual.setAttribute('aria-label','Text for manual copying');
    manual.hidden=true;
    manual.readOnly=true;
    return button(ui.actions,name,async()=>{
      const text=read();
      manual.hidden=true;
      if (!text) {ui.status.textContent='No matching results to copy.';return;}
      try {
        await navigator.clipboard.writeText(text);
        ui.status.textContent='Copied to clipboard.';
      } catch {
        manual.value=text;manual.hidden=false;manual.focus();manual.select();
        ui.status.textContent='Copy the selected text below.';
      }
    });
  }
  function filtered(entries,display,format,empty) {
    const search=controls.field('Filter results');
    const list=controls.results();
    let shown=[];
    function render() {
      list.replaceChildren();
      const q=search.value.trim().toLowerCase();
      shown=entries.filter(item=>!q || format(item).toLowerCase().includes(q));
      for (const item of shown) display(list,item);
      list.scrollTop=0;
      ui.status.textContent=entries.length?shown.length+' of '+entries.length+' results':empty;
    }
    search.oninput=render;
    copyAction('Copy results',()=>shown.map(format).join('\n'));
    render();
  }
  return {...ui,...controls,rootElement:root,locate,copyAction,filtered};
}
