const ui=panel('bionic-reading','Bionic Reading');
const {field}=browse(ui,350);
const fraction=field('Word portion','range');
fraction.min=10;fraction.max=90;fraction.step=5;fraction.value=50;
const weight=field('Boldness','range');
weight.min=500;weight.max=900;weight.step=100;weight.value=700;
const root=readingRoot();
const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
const parts=[];
const word=/\p{L}[\p{L}\p{M}]*/gu;
for (let n;n=walker.nextNode();) {
  const p=n.parentElement;
  if (!n.data.trim() || !readable(p) || p.closest('pre,code,kbd,samp,math,nav,rt') || !/\p{L}/u.test(n.data)) continue;
  parts.push({original:n,wrapper:document.createElement('span')});
}
if (!parts.length) {ui.status.textContent='No readable words found.';return;}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const prefixes=[];
for (const {original,wrapper} of parts) {
  wrapper.style.cssText='all:unset!important;display:inline!important';
  const text=original.data;
  let start=0;
  for (const m of text.matchAll(word)) {
    if (m.index>start) wrapper.append(text.slice(start,m.index));
    const letters=segmenter ? Array.from(segmenter.segment(m[0]),part=>part.segment) : Array.from(m[0]);
    const strong=node(wrapper,'span');
    strong.style.cssText='all:unset!important;font-weight:var(--hc-prefix-weight)!important';
    const rest=wrapper.appendChild(document.createTextNode(''));
    prefixes.push({strong,rest,letters});
    start=m.index+m[0].length;
  }
  if (start<text.length) wrapper.append(text.slice(start));
  original.replaceWith(wrapper);
}
function update() {
  ui.status.textContent=prefixes.length.toLocaleString()+' words · '+fraction.value+'% · Weight '+weight.value;
}
function split() {
  for (const {strong,rest,letters} of prefixes) {
    const cut=Math.ceil(letters.length*fraction.valueAsNumber/100);
    strong.textContent=letters.slice(0,cut).join('');
    rest.data=letters.slice(cut).join('');
  }
  update();
}
function style() {
  for (const {wrapper} of parts) wrapper.style.setProperty('--hc-prefix-weight',weight.value);
  update();
}
let frame;
fraction.oninput=()=>{
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(split);
};
weight.oninput=style;
button(ui.actions,'Reset',()=>{fraction.value=50;weight.value=700;split();style();});
ui.signal.onabort=()=>{
  cancelAnimationFrame(frame);
  for (const {original,wrapper} of parts) {
    if (!wrapper.parentNode) continue;
    // Avoid overwriting a page edit made while the panel was open.
    if (wrapper.textContent===original.data) wrapper.replaceWith(original);
    else wrapper.replaceWith(document.createTextNode(wrapper.textContent));
  }
};
split();
style();
