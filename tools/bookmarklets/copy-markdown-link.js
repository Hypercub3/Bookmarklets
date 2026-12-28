const ui=panel('copy-markdown-link','Copy Markdown Link');
const label=(document.title||location.hostname).replace(/\s+/g,' ').replace(/[\\[\]*_]/g,'\\$&');
output(ui,'['+label+']('+location.href.replaceAll('(','%28').replaceAll(')','%29')+')','Markdown link').copy();
