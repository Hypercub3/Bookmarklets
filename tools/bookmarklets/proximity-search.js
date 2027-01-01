const ui = panel('proximity-search','Proximity Search');
const {field,results} = browse(ui);
const {text,jump} = articleText();
const input = field('Words to find together');
input.value = getSelection()?.toString().trim() || '';
input.placeholder = 'solar, energy, storage';
const gap = field('Maximum intervening words','number');
gap.min = 0;
gap.value = 10;
node(ui.body,'p','Separate words with spaces or commas. Order and capitalization do not matter.');
button(ui.body,'Find passages',find);
const list = results();
const tokenize = s => [...s.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}’'-]*/gu)];
const words = tokenize(text);
function find() {
  list.replaceChildren();
  const terms = new Set(tokenize(input.value).map(w => w[0].toLowerCase()));
  if (terms.size<2 || !Number.isInteger(gap.valueAsNumber) || gap.valueAsNumber<0) {
    ui.status.textContent='Enter at least two different words and a nonnegative whole number.'; return;
  }
  const last = new Map();
  let count = 0;
  for (const [i,w] of words.entries()) {
    const key = w[0].toLowerCase();
    if (!terms.has(key)) continue;
    last.delete(key);
    last.set(key,i);
    if (last.size<terms.size) continue;
    const first = last.keys().next().value;
    const j = last.get(first);
    last.delete(first);
    if (i-j+1-terms.size>gap.valueAsNumber) continue;
    const start = words[j].index, end = w.index+w[0].length;
    const row = button(list,'',() => jump(start,end-start));
    row.append(text.slice(Math.max(0,start-45),start));
    node(row,'mark',text.slice(start,end));
    row.append(text.slice(end,end+45));
    count++;
  }
  ui.status.textContent = count+' matching passages · Choose a result to select it.';
}
for (const el of [input,gap]) el.onkeydown = e => { if(e.key==='Enter') find(); };
if (input.value) find();
else input.focus();
