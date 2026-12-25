const selected = getSelection()?.toString() || '';
// Preserve joiners used in emoji and non-Latin scripts.
const text = selected.replace(/[\u00ad\u200b\u2060\ufeff]/g, '')
  .replace(/\r\n?|\u2028|\u2029/g, '\n')
  .replace(/[^\S\n]+/g, ' ').replace(/ *\n */g, '\n')
  .replace(/\n{3,}/g, '\n\n').trim();
const ui = panel('clean-text', 'Copy Clean Text');
if (text) output(ui, text, 'Clean text').copy();
else ui.status.textContent = 'Select some text on the page, then run again.';
