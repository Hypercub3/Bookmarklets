for(const id of ['highlight-navigator','highlight-heatmap','focus-on-highlights'])document.getElementById('hc-'+id)?.shadowRoot?.querySelector('.close')?.click();
const items=marks();
removeMarks(items);
const ui=panel('clear-highlights','Clear Highlights');
ui.status.textContent=items.length+' highlights cleared. Saved passages remain in storage.';
setTimeout(ui.close,3000);
