const feeds=Array.from(document.querySelectorAll('link[href],a[href]')).filter(el=>
  /^(application|text)\/(rss\+xml|atom\+xml|feed\+json|rdf\+xml)(;|$)/i.test(el.type) ||
  (el.relList.contains('alternate') && /^(application|text)\/(xml|json)$/i.test(el.type) && /feed|rss|atom/i.test(el.href+' '+el.title)));
linkList('rss-feed-finder','RSS Feed Finder',feeds.map(el=>[el.href,el.title||el.type]));
