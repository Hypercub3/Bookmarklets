const {ui,run}=queryPanel('exact-phrase-search','Exact Phrase Search');
button(ui.actions,'Search Google',()=>run(q=>['https://www.google.com/search?q='+encodeURIComponent('"'+q.replace(/"/g,'')+'"')]));
