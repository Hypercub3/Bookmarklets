const ui=panel('clean-all-links','Clean All Links');
const edits=[];
for(const a of document.querySelectorAll('a[href]')){
  if(!/^https?:$/.test(a.protocol)) continue;
  const original=a.getAttribute('href');
  const [base, fragment = ''] = original.split(/#(.*)/s);
  const cut = base.indexOf('?');
  const removed = [];
  // Keep the original escaping, order, repeated keys and bare flags.
  const kept = cut < 0 ? [] : base.slice(cut + 1).split('&').filter(part => {
    const key = new URLSearchParams(part).keys().next().value || '';
    if (!/^(utm_.+|fbclid|gclid|dclid|msclkid|twclid|ttclid|gbraid|wbraid|mc_cid|mc_eid|igshid|_hsenc|_hsmi|srsltid)$/i.test(key)) return true;
    removed.push(key);
    return false;
  });
  const clean = removed.length ? base.slice(0, cut) + (kept.length ? '?' + kept.join('&') : '') +
    (original.includes('#') ? '#' + fragment : '') : original;
  if(clean!==original) edits.push({a,original,clean});
}
ui.status.textContent=edits.length+' links with tracking parameters.';
if(edits.length) {
  const apply=button(ui.actions,'Clean links',()=>{
    let count=0;
    for(const e of edits) if(e.a.getAttribute('href')===e.original){
      e.a.setAttribute('href',e.clean);
      e.changed=true;
      count++;
    }
    ui.status.textContent=count+' links cleaned. Close to keep changes until reload.';
    apply.remove();
    button(ui.actions,'Undo',()=>{
      for(const e of edits) if(e.changed && e.a.getAttribute('href')===e.clean) e.a.setAttribute('href',e.original);
      ui.close();
    });
  });
}
