const prior = document.getElementById('hc-fold');
if (prior?.shadowRoot) {
  prior.shadowRoot.querySelector('.close').click();
  return;
}
const ui = panel('fold', 'Collapse by Heading');
const root = document.querySelector('main,[role="main"]') || document.body;
const headings = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h =>
  h.getClientRects().length && !h.closest('nav,aside,footer,[contenteditable="true"]'));
const hidden = new Map();
const sections = [];
// Follow sibling branches up to the next heading of equal or greater rank.
// Never collapse an ancestor of the boundary heading.
function between(start, end) {
  const parts = [];
  function include(el) {
    if (el === end) return false;
    if (el.nodeType === 1 && end && el.contains(end)) {
      for (const child of el.childNodes) if (!include(child)) return false;
      return false;
    }
    if (el.nodeType === 1 && !el.matches('script,style,link,template,nav,footer,aside')) parts.push(el);
    if (el.nodeType === 3 && el.data.trim()) parts.push(el);
    return true;
  }
  for (let el = start; el && el !== root; el = el.parentElement) {
    for (let next = el.nextSibling; next; next = next.nextSibling)
      if (!include(next)) return parts;
    if (!end && el.parentElement.matches('article,section')) break;
  }
  return parts;
}
function show(el) {
  const old = hidden.get(el);
  if (el.nodeType === 3) el.data = old;
  else el.style.setProperty('display', old.value, old.priority);
  hidden.delete(el);
}
function draw() {
  const targets = new Set();
  for (const s of sections) {
    s.control.textContent = s.folded ? '▸' : '▾';
    s.control.setAttribute('aria-expanded', String(!s.folded));
    if (s.folded) for (const el of s.parts) targets.add(el);
  }
  for (const el of hidden.keys()) if (!targets.has(el)) show(el);
  for (const el of targets) if (!hidden.has(el)) {
    if (el.nodeType === 3) {
      hidden.set(el, el.data);
      el.data = '';
    } else {
      hidden.set(el, {value:el.style.display, priority:el.style.getPropertyPriority('display')});
      el.style.setProperty('display', 'none', 'important');
    }
  }
}
headings.forEach((heading, i) => {
  const end = headings.find((h,j) => j > i && h.tagName <= heading.tagName);
  const parts = between(heading, end);
  if (!parts.length) return;
  const name = heading.textContent.trim();
  const s = {parts, folded:false};
  const control = document.createElement('button');
  control.type = 'button';
  control.setAttribute('aria-label', 'Toggle ' + name);
  control.style.cssText = 'display:inline-block;cursor:pointer;font:inherit;color:inherit;background:transparent;border:none;padding:0 .35em 0 0';
  control.onclick = e => { e.preventDefault(); e.stopPropagation(); s.folded = !s.folded; draw(); };
  heading.prepend(control);
  s.control = control;
  sections.push(s);
});
if (!sections.length) { ui.status.textContent = 'No sections with headings found.'; return; }
function setAll(folded) {
  for (const s of sections) s.folded = folded;
  draw();
}
button(ui.actions, 'Collapse all', () => setAll(true));
button(ui.actions, 'Expand all', () => setAll(false));
ui.status.textContent = 'Use the arrows beside headings. Close to restore the page.';
ui.signal.addEventListener('abort', () => {
  for (const el of hidden.keys()) show(el);
  for (const s of sections) s.control.remove();
});
draw();
