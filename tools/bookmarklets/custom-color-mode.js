const ui=panel('custom-color-mode','Custom Color Mode');
const style=node(document.head,'style');
const colors=['#20252e','#fff9e9','#144ab3','#713789'];
const inputs=['Text','Background','Links','Visited links'].map((name,i)=>{
  const label=node(ui.body,'label');
  label.style.cssText='display:flex;align-items:center;justify-content:space-between;margin:9px 0';
  label.append(name);
  const input=node(label,'input');input.type='color';input.value=colors[i];input.oninput=apply;
  return input;
});
function apply(){
  const [fg,bg,link,visited]=inputs.map(input=>input.value);
  style.textContent='html,body,body *:not(svg,svg *){color:'+fg+'!important;background-color:'+bg+'!important}body a:any-link,body a:any-link *{color:'+link+'!important}body a:visited,body a:visited *{color:'+visited+'!important}';
  function luminance(hex){
    const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b;
  }
  const a=luminance(fg),b=luminance(bg);
  ui.status.textContent='Text contrast '+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(1)+':1';
}
button(ui.actions,'Reset',()=>{inputs.forEach((el,i)=>el.value=colors[i]);apply()});
ui.signal.onabort=()=>style.remove();apply();
