const ui=workbench('bookmarklet-inspector','Bookmarklet Inspector');
const field=ui.field('Bookmarklet URL or JavaScript',ui.selection);
const report=node(ui.body,'div');
ui.action('Inspect',()=>{
  report.replaceChildren();
  const code=decode(field.value);
  node(report,'p',field.value.trim().length+' input characters · '+code.length+' decoded · '+new TextEncoder().encode(code).length+' UTF-8 bytes');
  for(const [label,pattern] of [
    ['URL literals',/https?:\/\/[^\s"'<>\\\x60]+/gi],
    ['Possible dependencies',/\b(?:import|require|importScripts|Worker|script\.src)\b|createElement\s*\(\s*['"]script['"]\s*\)|https?:\/\/[^\s"'<>\\\x60]+\.m?js\b/gi],
    ['Network references',/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|axios|ajax)\b/g],
    ['Storage references',/\b(?:localStorage|sessionStorage|indexedDB|cookie|caches)\b/g]
  ]){
    node(report,'strong',label);
    node(report,'p',[...new Set(code.match(pattern))].join(' · ')||'None detected');
  }
  ui.status.textContent='Static text scan only. Comments may match and dynamic code may be missed.';
});
