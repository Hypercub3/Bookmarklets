const selected = getSelection()?.toString() || '';
const text = selected.replace(/\r\n?/g, '\n').replace(/[^\S\n\ufeff]+/g, ' ')
  .replace(/ *\n */g, '\n').trim();
const ui = panel('plain-text', 'Copy as Plain Text');
if (text) output(ui, text, 'Plain text').copy();
else ui.status.textContent = 'Select some text on the page, then run again.';
