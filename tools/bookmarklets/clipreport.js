function clipReport(printable){
  const ui=panel('research-clipper',printable?'Printable research notes':'Research Clipper · Markdown');
  const store=pageStore(ui);if(!store)return;
  const {field}=browse(ui,520);
  const clips=Array.isArray(store.saved)?store.saved.filter(c=>typeof c?.quote==='string'):[];
  if(!clips.length){ui.status.textContent='Save quotations with Research Clipper on this page first.';return}
  const notes=field('Include personal notes','checkbox');notes.checked=true;
  const title=field('Report title','text');title.value='Research notes';
  const preview=node(ui.body,'div');preview.style.cssText='max-height:43dvh;overflow:auto';
  const clean=s=>String(s??'').replace(/[\\\x60*_#<>\[\]]/g,'\\$&');
  function md(){
    return '# '+clean(title.value)+'\n\n'+clips.map(c=>{
      const link=/^https?:\/\//i.test(c.url)?'<'+String(c.url).replaceAll('>','%3E')+'>':clean(c.url);
      const body=clean(c.quote).split(/\r?\n/).map(s=>'> '+s).join('\n');
      return '## '+clean(c.title)+'\n\n'+body+'\n\n'+link+' · '+clean(c.date)+(notes.checked&&c.note?'\n\n'+clean(c.note):'');
    }).join('\n\n')+'\n';
  }
  function render(){
    preview.replaceChildren();
    if(!printable){const box=node(preview,'textarea');box.rows=10;box.readOnly=true;box.value=md();box.setAttribute('aria-label','Markdown');return}
    node(preview,'h2',title.value);
    for(const c of clips){
      const row=node(preview,'article');
      node(row,'h3',c.title);node(row,'blockquote',c.quote);
      if(notes.checked&&c.note)node(row,'p',c.note);
      node(row,'small',c.url+' · '+c.date);
    }
  }
  if(printable)button(ui.actions,'Print / Save PDF',()=>{
    ui.root.querySelector('iframe')?.remove();
    const frame=node(ui.root,'iframe');frame.title='Printable research notes';
    frame.style.cssText='position:fixed;width:1px;height:1px;border:none;bottom:0';
    const doc=frame.contentDocument;
    if(!doc){ui.status.textContent='Print preview is unavailable on this page.';return}
    doc.title=title.value;
    node(doc.head,'style','@page{margin:18mm}body{font:11pt/1.55 system-ui;overflow-wrap:anywhere;color:#152e46}article{break-inside:avoid;border-top:1px solid #a4b2c0;margin-top:16px}blockquote,p{white-space:pre-wrap}blockquote{border-left:3px solid #527495;padding-left:12px;margin-left:0}small{color:#3a5066}');
    doc.body.append(...[...preview.children].map(el=>el.cloneNode(true)));
    frame.contentWindow.print();
  });
  else{
    const {save,copy}=studio(ui);
    button(ui.actions,'Save Markdown',()=>save(new Blob([md()],{type:'text/markdown;charset=utf-8'}),'research-notes.md'));
    button(ui.actions,'Copy',()=>copy(md()));
  }
  title.oninput=notes.onchange=render;render();
  ui.status.textContent=clips.length+' saved on this page. Review private notes and source URLs before sharing.';
}
