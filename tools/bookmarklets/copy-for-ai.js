const ui=panel('copy-for-ai','Copy for AI');
ui.box.style.width='min(550px,100vw - 24px)';
node(ui.body,'p','Local preview. Review before copying. Nothing is sent to an AI service.');
const label=node(ui.body,'label'),toggle=node(label,'input');
toggle.type='checkbox';label.append(' Remove references and footnotes');
const stats=node(ui.body,'p');
const result=output(ui,'','Editable AI preview');
const field=result.field;
field.readOnly=false;field.style.cssText='height:44dvh;font:13px/1.5 monospace';
const omitSelector='nav,aside,footer,form,button,script,style,noscript,template,iframe,dialog,svg,canvas,' +
  '[hidden],[inert],[aria-hidden="true"],[role="navigation"],[role="banner"],[role="contentinfo"],' +
  '[role="complementary"],[role="advertisement"],.ad,.ads,.advertisement,.social-share,.share-buttons,' +
  '.newsletter,.related,.related-posts,.comments,#comments,.sidebar,.breadcrumb,.breadcrumbs,body>header';

const refs='[role=doc-endnotes],[role=doc-endnote],[role=doc-bibliography],[role=doc-noteref],.footnote,.footnotes,.references,.reference,.reflist,#footnotes,#references,#bibliography,.bibliography,sup:has(a[href*="#fn"]),sup:has(a[href*="#cite"])';
const roots=[...document.querySelectorAll('article,[itemprop=articleBody],[role=main],main')].filter(el=>!el.closest(omitSelector)&&el.getClientRects().length);
const root=roots.sort((a,b)=>b.innerText.length-a.innerText.length).find(el=>el.matches('article,[itemprop=articleBody]'))||roots[0]||document.body;
let skipSet,protectedCode,nonce;
function skip(el){
  if(skipSet.has(el)||el.matches(omitSelector+',input,textarea,select,[contenteditable=true]'))return true;
  if(toggle.checked&&el.matches(refs))return true;
  const style=getComputedStyle(el);
  return style.display==='none'||style.visibility==='hidden'||style.contentVisibility==='hidden';
}
function protect(code){
  const token=nonce+protectedCode.length+'@';
  protectedCode.push(code);return token;
}
const block = text => '\n\n' + text.trim() + '\n\n';
const escape = text => text.replace(/[\\`*_[\]~<>]/g, '\\$&');
function address(value) {
  try {
    const url = new URL(value, document.baseURI);
    if (value && /^(https?:|mailto:|tel:)$/.test(url.protocol)) return '(<'+url.href+'>)';
  } catch {}
  return '';
}
function table(el) {
  const rows = [...el.rows].filter(r=>!skip(r)).map(row => [...row.cells].map(cell =>
    inside(cell).trim().replace(/\n+/g, '<br>').replace(/\|/g, '\\|')));
  if (!rows.length) return '';
  const width = Math.max(...rows.map(row => row.length));
  if (!el.rows[0].querySelector('th')) rows.unshift(Array(width).fill(''));
  rows.splice(1, 0, Array(width).fill('---'));
  return block(rows.map(row => {
    while (row.length < width) row.push('');
    return '| ' + row.join(' | ') + ' |';
  }).join('\n'));
}
function list(el) {
  const items = [...el.children].filter(child => child.tagName === 'LI'&&!skip(child));
  return block(items.map((li, index) => {
    const marker = el.tagName === 'OL' ? (el.start + index) + '. ' : '- ';
    const text = inside(li).trim().replace(/\n{2,}/g, '\n');
    return marker + text.replace(/\n/g, '\n' + ' '.repeat(marker.length));
  }).join('\n'));
}
function inside(el) {
  return [...el.childNodes].map(render).join('');
}
function render(el) {
  if (el.nodeType === 3) return escape(el.data.replace(/\s+/g, ' '));
  if (el.nodeType !== 1) return '';
  if(skip(el))return ''; const tag = el.tagName; if(tag==='H1'&&el.textContent.trim()===pageTitle)return '';
  if (el.hidden || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|IFRAME)$/.test(tag)) return '';
  if (tag === 'BR') return '  \n';
  if (tag === 'HR') return block('---');
  if (tag === 'TABLE') return table(el);
  if (tag === 'UL' || tag === 'OL') return list(el);
  if (tag === 'CODE' || tag === 'PRE') {
    const value = el.textContent;
    const longest = Math.max(0, ...(value.match(/`+/g) || []).map(run => run.length));
    const fence = '`'.repeat(Math.max(tag === 'PRE' ? 3 : 1, longest + 1));
    if (tag === 'PRE') return block(protect(fence + '\n' + value.replace(/\n$/, '') + '\n' + fence));
    const pad = /^`|`$/.test(value) ? ' ' : '';
    return fence + pad + value + pad + fence;
  }
  const text = inside(el);
  if (/^H[1-6]$/.test(tag)) return block('#'.repeat(+tag[1]) + ' ' + text);
  if (tag === 'A' || tag === 'IMG') {
    const image = tag === 'IMG';
    const url = address(el.getAttribute(image ? 'src' : 'href'));
    const label = image ? escape(el.alt || '') : text;
    return url ? (image ? '!' : '') + '[' + label + ']' + url : label;
  }
  if (tag === 'BLOCKQUOTE') return block(text.trim().replace(/^/gm, '> '));
  if (/^(P|DIV|SECTION|ARTICLE|HEADER|FOOTER|MAIN|FIGURE)$/.test(tag)) return block(text);
  const mark = {B:'**', STRONG:'**', I:'*', EM:'*', DEL:'~~', S:'~~'}[tag];
  return mark && text.trim() ? text.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, b, c) => a+mark+b+mark+c) : text;
}

function count(){
  const length=field.value.length;
  stats.textContent=length.toLocaleString()+' characters · ~'+Math.ceil(length/4).toLocaleString()+' tokens (4 characters per token)';
  ui.actions.firstChild.disabled=!length;
}
function build(){
  protectedCode=[];nonce='@code'+Math.random().toString(36).slice(2)+'@';
  skipSet=new Set();
  if(toggle.checked){
    for(const heading of root.querySelectorAll('h1,h2,h3,h4,h5,h6')){
      if(!/^(references|footnotes|endnotes|bibliography|works cited)\s*:?$/i.test(heading.textContent.trim()))continue;
      skipSet.add(heading);
      for(let el=heading.nextElementSibling;el;el=el.nextElementSibling){
        if(/^H[1-6]$/.test(el.tagName)&&el.tagName<=heading.tagName)break;
        skipSet.add(el);
      }
    }
  }
  const body=inside(root).replace(/[\u00ad\u200b\ufeff]/g,'').replace(/[ \t]*\n(?:[ \t]*\n)+/g,'\n\n').trim()
    .replace(new RegExp(nonce+'(\\d+)@','g'),(_,n)=>protectedCode[n]);
  const header=['# '+pageTitle,'Source: '+location.href,authors&&'Author: '+authors,published&&'Published: '+published].filter(Boolean).join('\n');
  field.value=body?header+'\n\n'+body:'';
  ui.status.textContent=body?'':'No readable article found.';
  count();
}
field.oninput=count;
toggle.onchange=build;
build();
