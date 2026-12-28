document.getElementById('hc-stop-animations')?.shadowRoot?.querySelector('.close')?.click();
const ui=panel('freeze-page','Freeze Page');
node(ui.body,'p','Press Escape to release scrolling. Page scripts can still run.');
pauseMotion(ui,true);
