// A top-level editor keeps the same storage origin on every launch.
const origin='https://hypercub3.github.io';
const editor=window.open(origin+'/Bookmarklets/assets/bundle-maker.html','_blank','popup,width=600,height=780');
if(!editor){
  alert('Allow pop-ups for this page, then run Bookmarklet Bundle Maker again.');
  return;
}
const selection=getSelection()?.toString().trim()||'';
const favorites=location.origin===origin&&location.pathname.startsWith('/Bookmarklets/')
  ? [...document.querySelectorAll('button[data-path][aria-pressed="true"]')].map(el=>el.dataset.path)
  : [];
function ready(event){
  if(event.source!==editor||event.origin!==origin||event.data!=='hc-bundle-ready')return;
  cleanup();
  editor.postMessage({
    type:'hc-bundle-suggestions',links:linksOnPage(),favorites,
    selection:/^javascript:/i.test(selection)?selection:''
  },origin);
}
function cleanup(){
  clearTimeout(timer);
  window.removeEventListener('message',ready);
}
const timer=setTimeout(cleanup,30000);
window.addEventListener('message',ready);
