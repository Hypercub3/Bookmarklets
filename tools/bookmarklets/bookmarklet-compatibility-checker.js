const {ui,source}=scriptInput('bookmarklet-compatibility-checker','Bookmarklet Compatibility Checker');
const report=node(ui.body,'div');report.className='results';
node(ui.root,'style','article{margin:7px 0;padding:10px;border-radius:9px;background:#f0f5fc}article p{margin:4px 0}article small{color:#335078}article p{white-space:pre-wrap}article.warn{background:#fff3de}');
let summary='';
function check(){
  reset();
  const code=decode(source.value);
  const url=/^javascript:/i.test(source.value.trim())?source.value.trim():encode(code);
  const bytes=new TextEncoder().encode(url).length;
  const tokens=tokensOf(code);
  const scan=tokens.map(t=>['comment','string','regex'].includes(t.kind)?' ':t.text).join(' ');
  const notes=[];
  function add(title,message,extra='',warn=false){
    const item=node(report,'article');
    if(warn)item.className='warn';
    node(item,'b',title);node(item,'p',message);
    if(extra)node(item,'small',extra);
    notes.push([title,message,extra].filter(Boolean).join('\n'));
  }
  add('Bookmarklet URL',url.length+' characters · '+bytes+' UTF-8 bytes',
    'Decoded source · '+code.length+' characters. Compare the saved address with the original after import.');
  if(bytes>8000)add('Long address','Some bookmarking and sync tools can truncate long addresses. Test saving and reopening this URL.','Browser limits vary. This check flags addresses over 8,000 bytes for review.',true);
  const features=[
    [/\bclipboard\b/,'Clipboard','Clipboard access can require HTTPS, a user gesture or permission.','clipboard' in navigator],
    [/\b(?:showOpenFilePicker|showSaveFilePicker|showDirectoryPicker)\b/,'File pickers','File pickers require browser support and a user gesture.'],
    [/\b(?:webkit\w+|moz[A-Z]\w*|ms[A-Z]\w*|ActiveXObject|InstallTrigger|chrome\s*\.|browser\s*\.)/,'Browser-specific features','Check these names in each intended browser. Extension APIs may be unavailable on ordinary pages.'],
    [/\b(?:requestFullscreen|exitFullscreen)\b/,'Full screen','Start full screen from a direct user action. Embedded documents may disallow it.','requestFullscreen' in document.documentElement],
    [/\b(?:getUserMedia|getDisplayMedia)\b/,'Media capture','Capture needs browser support, a secure context and permission.','mediaDevices' in navigator],
    [/\b(?:localStorage|sessionStorage|indexedDB|cookie)\b/,'Site storage','Privacy settings, frame restrictions and file pages may change storage availability.'],
    [/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/,'Network access','Requests may depend on the network, cross-origin permissions and page policies.'],
    [/\b(?:import|require|importScripts|Worker|SharedWorker)\b|\bscript\s*\.\s*src\b/,'Dependencies','Check for missing modules, network access or script restrictions.'],
    [/\b(?:eval|Function)\s*\(/,'Dynamic evaluation','Page security policies can block dynamically compiled code.'],
    [/\b(?:window\s*\.\s*)?open\s*\(/,'Possible pop-up','Opening windows outside a user action may trigger a pop-up blocker.'],
    [/\b(?:attachShadow|ResizeObserver|IntersectionObserver|structuredClone|replaceAll|toSorted|findLast|showPopover)\b|\?\?|\?\./,'Modern browser features','Test the listed features on older target browsers.'],
    [/\b(?:execCommand|document\s*\.\s*write|createTextRange)\b/,'Legacy APIs','Behavior can vary by browser and page context.']
  ];
  for(const [pattern,label,tip,supported] of features){
    const found=[...new Set(scan.match(new RegExp(pattern,'g'))||[])];
    if(!found.length)continue;
    const availability=supported==null?'':supported?' · Present here':' · Unavailable here';
    add(label,tip,found.join(', ')+availability,supported===false);
  }
  const strings=tokens.filter(t=>t.kind==='string').map(t=>t.text.slice(1,-1));
  const urls=[...new Set(strings.flatMap(s=>s.match(/(?:https?:)?\/\/[^\s"'<>\\\x60]+/gi)||[]))];
  const loader=tokens.some((t,i)=>t.text==='createElement'&&tokens[i+2]?.text.slice(1,-1).toLowerCase()==='script');
  if(loader||urls.some(u=>/\.m?js(?:[?#]|$)/i.test(u)))add('Possible external script','Check whether the script loads on the target page and whether it works offline.');
  if(urls.length)add('URL references',urls.slice(0,12).join('\n'),urls.length>12?'Showing 12 of '+urls.length:'A literal URL alone does not establish a request.');
  if(notes.length===1)add('No flagged features found','Test the saved bookmark on a representative page.');
  ui.status.textContent='Static review only. Dynamic references may be missed. No code was run or fetched.';
  summary=notes.join('\n\n')+'\n\n'+ui.status.textContent;
  copy.disabled=false;
}
function reset(){report.replaceChildren();summary='';copy.disabled=true;ui.status.textContent=''}
ui.action('Check',check);
const copy=button(ui.actions,'Copy report',async()=>{
  try{await navigator.clipboard.writeText(summary);ui.status.textContent='Report copied.'}
  catch{const box=node(report,'textarea');box.readOnly=true;box.value=summary;box.select();ui.status.textContent='Copy the selected report manually.'}
});
copy.disabled=true;source.oninput=reset;
ui.status.textContent='Review browser requirements without executing the code.';
