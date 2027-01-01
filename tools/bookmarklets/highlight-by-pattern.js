const ui=highlighter('highlight-by-pattern','Highlight by Pattern');
const selection=getSelection()?.toString().trim();
const presets=[
  ['Custom expression',''],
  ['Email addresses',String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`],
  ['Numeric dates',String.raw`\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b`],
  ['Measurements',units],
  ['Prices',prices],
  ['Identifiers',String.raw`\b[A-Z]{2,10}[-_]\d+\b`]
];
const picker=ui.field('Preset','select');
for (const [name] of presets) node(picker,'option',name);
const pattern=ui.field('Regular expression','text');
pattern.placeholder='Example: \\b[A-Z]{2}-\\d+\\b';
pattern.spellcheck=false;
const exact=ui.field('Match case','checkbox');
const color=ui.tint();
const hint=node(ui.body,'p');
picker.selectedIndex=selection?0:1;
function change() {
  pattern.value=picker.selectedIndex?presets[picker.selectedIndex][1]:literal(selection||'');
  pattern.parentNode.hidden=!!picker.selectedIndex;
  hint.textContent=picker.selectedIndex?'Choose Custom expression to enter your own pattern.':'Use JavaScript syntax without surrounding slashes. Empty matches are skipped.';
}
picker.onchange=change;
change();
// Only the expression and block text enter the worker. Never evaluate user code.
function matchBlocks({data}) {
  const regex=new RegExp(data.pattern,data.flags);
  const matches=[];
  let total=0;
  for (const [i,text] of data.texts.entries()) {
    for (const m of text.matchAll(regex)) {
      if (!m[0].trim()) continue;
      matches.push([i,m.index,m.index+m[0].length]);
      if (++total>5000) break;
    }
    if (total>5000) break;
  }
  return matches;
}
let worker,timer;
function finish() {
  clearTimeout(timer);
  worker?.terminate();
  worker=null;
  busy(false);
}
function run() {
  if (worker) return;
  const flags=exact.checked?'gu':'giu';
  const source=pattern.value;
  const term=picker.selectedIndex?picker.value:source;
  const tint=color.value;
  if (!source.trim()) {ui.say('Enter a regular expression.');return;}
  try {new RegExp(source,flags);} catch {ui.say('Invalid regular expression. Check the syntax.');return;}
  const pages=textBlocks();
  const data={texts:pages.map(p=>p.text),pattern:source,flags};
  const paint=matches=>{
    ui.render(matches.map(([i,start,end])=>({page:pages[i],start,end,term,color:tint})));
  };
  if (picker.selectedIndex) {paint(matchBlocks({data}));return;}
  busy(true);
  ui.say('Searching…');
  const url=URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+matchBlocks.toString()+')(e))'],{type:'text/javascript'}));
  function failed() {finish();ui.say('Custom matching is unavailable on this page. Try a preset.');}
  try {
    worker=new Worker(url);
    worker.onmessage=e=>{finish();paint(e.data);};
    worker.onerror=failed;
    timer=setTimeout(()=>{finish();ui.say('Search stopped after two seconds. Simplify the expression.');},2000);
    worker.postMessage(data);
  } catch { failed(); }
  finally { URL.revokeObjectURL(url); }
}
const busy=ui.actions(run);
ui.signal.onabort=finish;
pattern.onkeydown=e=>{if(e.key==='Enter') run();};
