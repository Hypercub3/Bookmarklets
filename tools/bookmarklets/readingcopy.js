function articleRoot() {
  const candidates=[...document.querySelectorAll('article,[itemprop=articleBody],[role=article],.entry-content,.post-content')];
  let best,length=0;
  for (const el of candidates) {
    if (!el.getClientRects().length || el.closest('nav,aside,footer,[hidden],[aria-hidden=true]')) continue;
    const n=el.innerText.trim().length;
    if (n>length) {best=el;length=n;}
  }
  return best || [...document.querySelectorAll('main,[role=main]')].find(el=>el.getClientRects().length) || document.body;
}
function readingCopy(content,title,source=true) {
  const doc=content.ownerDocument;
  doc.title=title;
  doc.documentElement.lang=document.documentElement.lang || 'en';
  doc.body.dir='auto';
  const charset=doc.createElement('meta');
  charset.setAttribute('charset','utf-8');
  doc.head.prepend(charset);
  const viewport=doc.createElement('meta');
  viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';doc.head.append(viewport);
  const style=doc.createElement('style');
  style.textContent=[
    'body{font:18px/1.65 Georgia,serif;color:#172439;background:white;max-width:43em;margin:2em auto;padding:0 1em;overflow-wrap:anywhere}',
    'header,nav,small,sup{font-family:system-ui,sans-serif}header{color:#455a75;font-size:14px;border-bottom:1px solid #b8c8dc;padding-bottom:1em;margin-bottom:1.8em}',
    'header strong{font-size:1.3em}header a{display:block}a{color:#174992}h1,h2,h3,h4,h5,h6{line-height:1.25;break-after:avoid}',
    'blockquote{border-left:4px solid #638ac1;margin:1em 0;padding-left:1em}pre{white-space:pre-wrap;background:#eff4f9;padding:1em}',
    'table{border-collapse:collapse;max-width:100%}th,td{border:1px solid #bac8da;padding:.35em}tr{break-inside:avoid}',
    'mark{background:#ffeb9b;color:#171f2c;print-color-adjust:exact;border-bottom:1px solid #876000}sup{color:#174992;font-weight:bold}',
    'button{font:600 15px system-ui;background:#164ea6;color:white;border:0;border-radius:8px;padding:11px 17px;cursor:pointer}nav{margin-bottom:1.5em}',
    '@page{margin:15mm}@media print{nav{display:none}body{font-size:12pt;max-width:none;margin:0;padding:0;color:black}a{color:inherit}}'
  ].join('');
  doc.head.append(style);
  const header=node(doc.body,'header');
  node(header,'strong',title);
  if (source && /^https?:$/.test(location.protocol)) {
    const url=new URL(location.href);
    url.username=url.password='';
    const link=node(header,'a',url.href);
    link.href=url.href;link.rel='noreferrer noopener';
  }
  const author=document.querySelector('meta[name=author]')?.content;
  const date=document.querySelector('meta[property="article:published_time"]')?.content;
  if (author || date) node(header,'div',[author,date?.slice(0,10)].filter(Boolean).join(' · '));
  const main=node(doc.body,'main');
  main.append(content);
  return doc;
}
function previewCopy(ui,doc) {
  const win=window.open('','_blank');
  if (!win) {ui.status.textContent='Allow pop-ups for this site and try again.';return;}
  win.opener=null;
  const target=win.document;
  target.replaceChild(target.importNode(doc.documentElement,true),target.documentElement);
  const nav=target.createElement('nav');
  target.body.prepend(nav);
  const print=target.createElement('button');
  print.textContent='Print / Save PDF';
  print.onclick=()=>win.print();
  nav.append(print);
  ui.status.textContent='Preview opened in a separate tab.';
}
