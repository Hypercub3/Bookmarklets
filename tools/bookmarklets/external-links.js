linkList('external-links','External Links',Array.from(document.links)
  .filter(a=>a.hostname && a.hostname!==location.hostname).map(a=>[a.href,a.textContent.trim()||a.title]));
