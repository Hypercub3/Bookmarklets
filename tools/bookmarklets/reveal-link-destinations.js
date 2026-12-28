const ui=panel('reveal-link-destinations','Reveal Link Destinations');
const labels=[];
for(const a of document.querySelectorAll('a[href]')){
  if(!/^(https?|mailto|tel):$/.test(a.protocol)) continue;
  const label=document.createElement('span');
  label.textContent=' ['+a.href+'] ';
  label.style.cssText='font:13px/1.5 monospace;color:#163e68;background:#e2efff;overflow-wrap:anywhere;white-space:normal';
  a.after(label);
  labels.push(label);
}
ui.status.textContent=labels.length+' destinations shown. Close to remove them.';
ui.signal.onabort=()=>labels.forEach(el=>el.remove());
