(() => {
  const link = document.querySelector('#bm-link');
  const copy = document.querySelector('#copy-btn');
  const raw = document.querySelector('#raw-code');
  const versions = document.querySelector('#version');
  // A menu can retain its published version numbers after options are removed.
  const ids = versions?.getAttribute('data-version-ids')?.split(',').map(Number);
  const scheme = document.querySelector('#scheme');
  const message = document.querySelector('#status');
  const original = link.getAttribute('href') || link.getAttribute('data-template');
  const title = link.textContent.trim();
  const manual = document.querySelector('#manual');
  function update() {
    manual.hidden = true;
    manual.value = '';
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
    raw.textContent = valid ? code : '';
    document.querySelector('#source').textContent = valid ? decodeURIComponent(code.slice(11)) : '';
    if (versions && location.protocol !== 'file:') {
      const id = ids?.[versions.selectedIndex] ?? versions.selectedIndex + 1;
      history.replaceState(null, '', id === 1 ? location.href.split('#')[0] : '#v' + id);
    }
  }
  if (versions) {
    const n = Number(location.hash.match(/^#v(\d+)$/)?.[1]);
    const index = ids ? ids.indexOf(n) : n - 1;
    if (index >= 0 && index < versions.length) versions.selectedIndex = index;
    versions.addEventListener('change', update);
  }
  scheme?.addEventListener('input', update);
  update();
  link.addEventListener('click', event => {
    if (!link.hasAttribute('href')) return;
    if (!link.hasAttribute('data-preview')) {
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
      manual.hidden = false;
      manual.value = url;
      manual.focus();
      manual.select();
      try {
        if (document.execCommand('copy')) {
          manual.hidden = true;
          copy.focus();
          message.textContent = 'Copied. Paste the code into a bookmark’s URL field.';
          return;
        }
      } catch { /* Leave the selected URL visible for manual copying. */ }
      message.textContent = 'Select and copy the URL below, then paste it into a bookmark.';
    }
  });
})();
