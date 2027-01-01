const sel=getSelection();
const range=sel?.rangeCount && !sel.isCollapsed?sel.getRangeAt(0).cloneRange():null;
const ui=panel('copy-as-rich-text','Copy as Rich Text');
browse(ui,415);
if (!range || !document.body.contains(range.commonAncestorContainer)) {
  ui.status.textContent='Select a passage on the page and run again.';return;
}
const content=portableContent(document.body,range);
if (!content.textContent.trim()) {ui.status.textContent='No formatted text found in the selection.';return;}
const preview=node(ui.body,'div');
preview.style.cssText='max-height:40dvh;overflow:auto;padding:10px;background:#f4f7fb;border-radius:9px;margin:10px 0';
preview.append(...[...content.childNodes].map(n=>document.importNode(n,true)));
const html=preview.innerHTML;
const text=preview.innerText;
async function copy() {
  try {
    const item=new ClipboardItem({
      'text/html':new Blob([html],{type:'text/html'}),
      'text/plain':new Blob([text],{type:'text/plain'})
    });
    await navigator.clipboard.write([item]);
    ui.status.textContent='Copied. Paste into an editor that supports formatting.';
  } catch {
    const r=document.createRange();
    r.selectNodeContents(preview);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(r);
    ui.status.textContent='Copy the selected preview manually to keep its formatting.';
  }
}
button(ui.actions,'Copy again',copy);
copy();
