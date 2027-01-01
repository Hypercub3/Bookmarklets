function browse(ui, width = 430) {
  node(ui.root, 'style', [
    'section{width:min('+width+'px,100vw - 24px);overflow-wrap:anywhere}',
    'label{display:block;margin:8px 0;font-weight:600}',
    'input,select{max-width:100%;font:inherit;color:inherit;accent-color:#1655ae}',
    'input:not([type=checkbox]),select{display:block;width:100%;padding:7px;border:1px solid #a2b4cd;background:white;border-radius:8px}',
    'input[type=checkbox]{width:17px;height:17px;vertical-align:middle;margin:0 7px 0 0}',
    '.results{max-height:44dvh;overflow:auto;overscroll-behavior:contain;margin:10px 0}',
    '.results button{display:block;text-align:left;width:100%;margin:3px 0;font-weight:400;line-height:1.5;overflow-wrap:anywhere}',
    '.results button[aria-current=true]{background:#174992;color:white}',
    '.results b{display:block}.results :focus-visible{outline-offset:-3px}',
    'header strong{flex:1}footer{margin-top:10px}p:empty{display:none}'
  ].join(''));
  // Keep page targets reachable even when the panel fills a narrow screen.
  const head = ui.box.querySelector('header');
  if (!head.querySelector('.fold')) {
    node(ui.root,'style','section.folded{width:min(345px,100vw - 24px)}section.folded>:not(header){display:none}header button{padding:6px 8px}');
    const fold = button(head,'Minimize',() => {
      const folded = ui.box.classList.toggle('folded');
      fold.textContent = folded ? 'Expand' : 'Minimize';
      fold.setAttribute('aria-expanded',String(!folded));
    });
    fold.className = 'fold';
    fold.setAttribute('aria-expanded','true');
    fold.onmousedown = e => e.preventDefault();
    head.insertBefore(fold,head.querySelector('.close'));
  }
  ui.box.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') ui.close();
  }, {signal:ui.signal});
  function field(title, type = 'search', parent = ui.body) {
    const label = node(parent, 'label', title);
    if (type === 'select') return node(label, 'select');
    const input = node(label, 'input');
    input.type = type;
    if (type === 'checkbox') label.prepend(input);
    return input;
  }
  function results() {
    const list = node(ui.body, 'div');
    list.className = 'results';
    return list;
  }
  return {field, results};
}
