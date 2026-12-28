const doc=scan(),range=selected(doc);
if(!range)return alert('Select a passage on the page first.');
highlight(doc,...range,doc.text.slice(...range));
getSelection().removeAllRanges();
