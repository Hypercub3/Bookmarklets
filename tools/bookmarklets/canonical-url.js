const ui=panel('canonical-url','Canonical URL');
const url=document.querySelector('link[rel~="canonical" i][href]:not([href=""])')?.href;
if(!/^https?:\/\//i.test(url)) ui.status.textContent='No canonical web address declared.';
else {
  output(ui,url,'Canonical address');
  if(url===location.href) ui.status.textContent='Already at the canonical address.';
  else button(ui.actions,'Go to address',()=>location.assign(url));
}
