const direct=node(ui.actions,'select');
direct.setAttribute('aria-label','Jump to heading');
direct.style.cssText='max-width:min(180px,36vw);min-width:0';
ui.actions.style.display='flex';
node(ui.root,'style','section{flex-wrap:wrap}section>div{min-width:0;flex:1}nav button{max-width:min(190px,36vw)}');
function rebuild(){
  direct.replaceChildren();node(direct,'option','All headings');
  for(const h of headingList(document.body)){
    const option=node(direct,'option','· '.repeat(+h.tagName[1]-1)+h.innerText.trim());
    option.heading=h;
  }
}
direct.onchange=()=>{
  direct.selectedOptions[0]?.heading?.scrollIntoView({block:'start'});
  direct.selectedIndex=0;
};
direct.onfocus=rebuild;rebuild();
