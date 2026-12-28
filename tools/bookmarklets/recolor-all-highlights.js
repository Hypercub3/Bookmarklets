const terms=byTerm();
if(!terms.size)return alert('No labeled highlights found.');
let hue=Math.random()*360;
for(const items of terms.values()){
  paint(items,'hsl('+hue+' 85% 80%)');
  hue=(hue+137.508)%360;
}
document.getElementById('hc-highlight-navigator')?.shadowRoot?.querySelector('section > footer button')?.click();
