linkList('link-collector','Link Collector',Array.from(document.links,a=>[a.href,a.textContent.trim()||a.title]));
