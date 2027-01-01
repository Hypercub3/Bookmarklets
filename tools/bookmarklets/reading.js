const headingSelector='h1,h2,h3,h4,h5,h6';
const excluded='script,style,noscript,template,textarea,select,button,svg,[hidden],[aria-hidden=true],[data-hc-reading]';
function readable(el) {
  return el && !el.isContentEditable && !el.closest(excluded) &&
    el.getClientRects().length && getComputedStyle(el).visibility==='visible';
}
function readingRoot() {
  const articles=[...document.querySelectorAll('article')].filter(readable);
  return (articles.length===1 && articles[0]) || [...document.querySelectorAll('main')].find(readable) || document.body;
}
function headingList(root) {
  return [...root.querySelectorAll(headingSelector)].filter(el=>readable(el) && el.innerText.trim());
}
// Keep temporary labels out of heading text and the other tools' word counts.
function readingLabel(label) {
  const host=document.createElement('span');
  host.dataset.hcReading='';
  host.style.cssText='all:initial!important;display:inline-block!important;margin-inline:0.35em!important;vertical-align:middle!important;user-select:none!important';
  const badge=node(host.attachShadow({mode:'open'}),'span',label);
  badge.style.cssText='display:inline-block;color:#133f84;background:#e5efff;border:1px solid #b3cef8;border-radius:5px;padding:1px 6px;font:600 13px/1.45 system-ui;white-space:nowrap';
  return host;
}
