const selection = getSelection();
let html = '';
if (selection?.rangeCount && !selection.isCollapsed) {
  const range = selection.getRangeAt(0);
  let part = range.cloneContents();
  // Include inline formatting even when both ends fall inside one link or span.
  let parent = range.commonAncestorContainer;
  if (parent.nodeType === Node.TEXT_NODE) parent = parent.parentElement;
  while (parent?.matches?.('a,strong,b,i,em,del,s,u,code,mark,small,span,sub,sup')) {
    const wrapper = parent.cloneNode(false);
    wrapper.append(part);
    part = wrapper;
    parent = parent.parentElement;
  }
  const template = document.createElement('template');
  template.content.append(part);
  html = template.innerHTML;
}
const ui = panel('html', 'Copy as HTML');
if (html) output(ui, html, 'HTML source').copy();
else ui.status.textContent = 'Select part of the page first, then run again.';
