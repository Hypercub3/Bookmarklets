const omit = 'nav,aside,footer,form,button,script,style,noscript,template,iframe,dialog,svg,canvas,' +
  '[hidden],[inert],[aria-hidden="true"],[role="navigation"],[role="banner"],[role="contentinfo"],' +
  '[role="complementary"],[role="advertisement"],.ad,.ads,.advertisement,.social-share,.share-buttons,' +
  '.newsletter,.related,.related-posts,.comments,#comments,.sidebar,.breadcrumb,.breadcrumbs,body>header';
const hidden = el => {
  const style = getComputedStyle(el);
  return style.display === 'none' || style.visibility === 'hidden' || style.contentVisibility === 'hidden';
};
function collect(root) {
  const parts = [];
  let links = 0;
  function visit(el) {
    if (el.matches(omit) || hidden(el)) return;
    if (el.tagName === 'BR') { parts.push('\n'); return; }
    const block = /^(P|DIV|SECTION|ARTICLE|MAIN|HEADER|H[1-6]|LI|UL|OL|PRE|BLOCKQUOTE|FIGCAPTION|TR)$/.test(el.tagName);
    if (block) parts.push('\n\n');
    if (el.tagName === 'A') links += el.textContent.trim().length;
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) parts.push(child.data.replace(/\s+/g, ' '));
      else if (child.nodeType === Node.ELEMENT_NODE) visit(child);
    }
    if (block) parts.push('\n\n');
  }
  visit(root);
  const text = parts.join('').replace(/ +/g, ' ').replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n').trim();
  return {text, score:text.length - links * 1.5};
}
let best;
const selectors = ['[itemprop="articleBody"],article,[role="article"],.entry-content,.post-content',
  'main,[role="main"],#content,.article-content'];
for (const selector of selectors) {
  for (const el of document.querySelectorAll(selector)) {
    if (el.closest(omit) || !el.getClientRects().length) continue;
    const result = collect(el);
    if (result.score > (best?.score ?? 0)) best = result;
  }
  if (best) break;
}
if (!best) {
  // For pages without article landmarks, prefer a shared block of prose.
  const scores = new Map();
  for (const p of document.querySelectorAll('p')) {
    if (p.closest(omit) || !p.getClientRects().length || hidden(p)) continue;
    const parent = p.parentElement;
    const weight = p.innerText.trim().length - (p.querySelector('a')?.innerText.length || 0);
    scores.set(parent, (scores.get(parent) || 0) + weight);
  }
  const root = [...scores].sort((a,b) => b[1] - a[1])[0]?.[0];
  if (root) best = collect(root);
}
const ui = panel('article', 'Copy Article');
if (best?.text && best.score > 0) {
  const result = output(ui, best.text, 'Article text');
  result.field.rows = 9;
  result.copy();
} else ui.status.textContent = 'No article text found. Try selecting a passage with Copy as Plain Text.';
