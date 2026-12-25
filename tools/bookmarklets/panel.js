function node(parent, tag, text = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}

function button(parent, label, action) {
  const el = node(parent, 'button', label);
  el.type = 'button';
  el.onclick = action;
  return el;
}

function panel(id, title) {
  const prior = document.getElementById('hc-' + id);
  prior?.shadowRoot?.querySelector('.close')?.click();
  const host = node(document.documentElement, 'div');
  host.id = 'hc-' + id;
  host.style.cssText = 'all:initial!important;position:fixed!important;top:12px!important;right:12px!important;z-index:2147483647!important';
  const root = host.attachShadow({mode:'open'});
  node(root, 'style', `
    *{box-sizing:border-box}
    section{color-scheme:light;background:white;color:#162439;font:14px/1.5 system-ui,sans-serif;
      width:min(365px,100vw - 24px);max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;
      border:1px solid #cbd5e1;border-radius:16px;box-shadow:0 6px 32px #0f172a38;padding:14px}
    header,footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    header{justify-content:space-between;font-size:16px}
    p{margin:10px 0;overflow-wrap:anywhere}
    button,select{border:0;background:#e9eff7;color:#193456;border-radius:9px;cursor:pointer;
      font:600 14px system-ui;min-height:36px;padding:7px 11px}
    button:hover{background:#d7e5f7}
    footer button:first-child{background:#164ea6;color:white}
    button:disabled{opacity:.5;cursor:default}
    textarea{width:100%;border:1px solid #bbc9de;border-radius:8px;padding:8px;font:14px/1.45 system-ui;resize:vertical}
    :focus-visible{outline:3px solid #538cf3;outline-offset:1px}
  `);
  const box = node(root, 'section');
  box.setAttribute('aria-label', title);
  const head = node(box, 'header');
  node(head, 'strong', title);
  const events = new AbortController();
  const close = () => { events.abort(); host.remove(); };
  button(head, 'Close', close).className = 'close';
  const body = node(box, 'div');
  const status = node(box, 'p');
  status.setAttribute('role', 'status');
  const actions = node(box, 'footer');
  return {host, root, box, body, status, actions, close, signal: events.signal};
}
