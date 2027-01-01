const ui=panel('print-with-annotations','Print with Annotations');
const {field}=browse(ui,415);
const include=field('Include saved notes for this page','checkbox');
const sticky=field('Include Sticky Notes','checkbox');
const source=field('Include the source URL','checkbox');
source.checked=true;
node(ui.body,'p','The preview numbers visible labeled highlights. Choose whether to include saved notes, then review the result before printing.');
function saved(id) {
  const store=pageStore({host:{id:'hc-'+id},status:ui.status});
  if (!store) throw Error('Cannot read saved notes for this site.');
  return Array.isArray(store.saved)?store.saved:[];
}
function visibleMarks() {
  return marks().filter(m=>!m.first.dataset.hcHidden && m.first.getClientRects().length &&
    !m.first.closest('nav,aside,footer,form,[hidden],[aria-hidden=true]') && getComputedStyle(m.first).visibility==='visible');
}
function build() {
  const items=visibleMarks();
  const pending=include.checked?saved('persistent-highlighter').filter(s=>typeof s?.text==='string' && typeof s.note==='string' && s.note.trim()):[];
  const annotations=new Map();
  const notes=[];
  // Keep ambiguous notes separate when the same quotation occurs more than once.
  const repeated=new Set(),seen=new Set();
  const passages=items.map(item=>{
    const quote=item.first.dataset.hcSaved?item.term:item.parts.map(el=>el.textContent).join('');
    if (item.first.dataset.hcSaved) {
      if (seen.has(quote)) repeated.add(quote);
      seen.add(quote);
    }
    return {item,quote};
  });
  const stored=new Set();
  for (const s of pending) {
    if (stored.has(s.text)) repeated.add(s.text);
    stored.add(s.text);
  }
  for (const {item,quote} of passages) {
    const i=item.first.dataset.hcSaved && !repeated.has(quote)?pending.findIndex(s=>s.text===quote):-1;
    const note=i<0?'':pending.splice(i,1)[0].note;
    const number=notes.push({quote,note});
    for (const part of item.parts) annotations.set(part,{number,last:part===item.parts.at(-1)});
  }
  for (const s of pending) notes.push({quote:s.text,note:s.note});
  if (sticky.checked) for (const s of saved('notes')) {
    if (typeof s?.text==='string' && s.text.trim()) notes.push({quote:'Sticky note',note:s.text});
  }
  if (!notes.length) {ui.status.textContent='No annotations found. Highlight text or include saved notes first.';return;}
  const content=portableContent(document.body,null,annotations);
  const doc=readingCopy(content,document.title || 'Annotated page',source.checked);
  const end=node(doc.body,'section');
  node(end,'h2','Annotations');
  const list=node(end,'ol');
  for (const {quote,note} of notes) {
    const entry=node(list,'li');
    entry.style.breakInside='avoid';
    node(entry,'em',quote);
    if (note) node(entry,'p',note).style.whiteSpace='pre-wrap';
  }
  previewCopy(ui,doc);
}
ui.status.textContent=visibleMarks().length+' visible highlights.';
button(ui.actions,'Preview annotations',()=>{
  try {build();} catch (e) {ui.status.textContent=e.message;}
});
