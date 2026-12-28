const text=getSelection()?.toString().trim().replace(/\s+/g,' ');
if(!text) return alert('Select a short, unique passage first.');
const link=location.href.split('#')[0]+'#:~:text='+encodeURIComponent(text).replace(/-/g,'%2D');
const ui=panel('copy-link-to-selection','Copy Link to Selection');
output(ui,link,'Link to selected text').copy();
