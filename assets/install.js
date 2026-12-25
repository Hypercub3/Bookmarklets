(() => {
  const link = document.querySelector('#bm-link');
  const copy = document.querySelector('#copy-btn');
  const raw = document.querySelector('#raw-code');
  const versions = document.querySelector('#version');
  const scheme = document.querySelector('#scheme');
  const message = document.querySelector('#status');
  const original = link.getAttribute('href');
  const title = link.textContent.trim();
  const slug = location.pathname.split('/').pop().split('.')[0];
  function update() {
    let code = versions ? versions.value : original;
    const option = versions?.selectedOptions[0];
    const label = option && versions.selectedIndex ? option.textContent : title;
    link.textContent = label === title ? title : title + ' · ' + label;
    const valid = !scheme || (scheme.validity.valid && !/^(javascript|data|vbscript|blob|file|https?)$/i.test(scheme.value));
    if (scheme && valid) code = code.replaceAll('yourprotocol', scheme.value);
    if (valid) link.setAttribute('href', code);
    else link.removeAttribute('href');
    link.setAttribute('aria-disabled', String(!valid));
    link.draggable = valid;
    copy.disabled = !valid;
    message.textContent = valid ? '' : 'Enter a custom scheme such as obsidian to enable installation.';
    raw.textContent = valid ? 'javascript:' + decodeURIComponent(code.slice(11)) : '';
    if (versions && location.protocol !== 'file:') history.replaceState(null, '', versions.selectedIndex ? '#v' + (versions.selectedIndex+1) : location.href.split('#')[0]);
  }
  if (versions) {
    const n = Number(location.hash.match(/^#v(\d+)$/)?.[1]);
    if (n > 0 && n <= versions.length) versions.selectedIndex = n-1;
    versions.addEventListener('change', update);
  }
  scheme?.addEventListener('input', update);
  update();
  link.addEventListener('click', event => {
    if (!link.hasAttribute('href')) return;
    if (!/^(highlight-|material$|paired$|black-palettes$|pastel-palettes$|basic-light$|dark-mode$|invert$|darken$)/.test(slug)) {
      event.preventDefault();
      message.textContent = 'Drag this button to your bookmarks bar, then use it on the target page.';
    }
  });
  copy.addEventListener('click', async () => {
    const url = link.getAttribute('href');
    try {
      await navigator.clipboard.writeText(url);
      message.textContent = 'Copied. Paste the code into a bookmark’s URL field.';
    } catch {
      const field = document.querySelector('#manual');
      field.hidden = false;
      field.value = url;
      field.focus();
      field.select();
      message.textContent = 'Select and copy the URL below, then paste it into a bookmark.';
    }
  });
  const manual = document.querySelector('#manual');
  for (const input of [versions,scheme]) input?.addEventListener('input', () => { manual.hidden = true; });
})();