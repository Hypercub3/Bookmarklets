const selection=getSelection();
const anchor=selection?.rangeCount&&!selection.isCollapsed?selection.getRangeAt(0).getBoundingClientRect():null;
const {ui,start,show,controls,field,result}=utility('unit-converter','Unit Converter','Measurement','5 km, 32 °F or 12 lb');
const picker=field('Measurement to convert','select',controls);
picker.parentNode.style.display='none';
const units=new Map();
function group(table){
  const peers=[];
  for(const [names,factor,offset=0] of table){
    const aliases=names.split('|');
    const unit={label:aliases[0],factor,offset,peers};
    peers.push(unit);
    for(const alias of aliases)units.set(alias.toLowerCase(),unit);
  }
}
group([['mm|millimeter|millimeters|millimetre|millimetres',.001],['cm|centimeter|centimeters|centimetre|centimetres',.01],['m|meter|meters|metre|metres',1],['km|kilometer|kilometers|kilometre|kilometres',1000],['in|inch|inches|″|"',.0254],["ft|foot|feet|′|'",.3048],['yd|yard|yards',.9144],['mi|mile|miles',1609.344]]);
group([['mg|milligram|milligrams',.000001],['g|gram|grams',.001],['kg|kilogram|kilograms',1],['oz|ounce|ounces',.028349523125],['lb|lbs|pound|pounds',.45359237],['st|stone',6.35029318]]);
group([['°C|c|celsius|°celsius',1],['°F|f|fahrenheit|°fahrenheit',5/9,-32*5/9],['K|kelvin',1,-273.15]]);
group([['mL|milliliter|milliliters|millilitre|millilitres',.001],['L|liter|liters|litre|litres',1],['US fl oz|fl oz|fluid ounces',.0295735295625],['US cups|cup|cups',.2365882365],['US gal|gal|gallon|gallons',3.785411784],['imp gal|imperial gallons',4.54609]]);
group([['m/s',1],['km/h|kph|kmh',1/3.6],['mph|mi/h',.44704],['kn|kt|knots',1852/3600]]);
group([['m²|m2|sq m',1],['ft²|ft2|sq ft',.09290304],['km²|km2|sq km',1e6],['mi²|mi2|sq mi',2589988.110336],['ha|hectares',10000],['acres|acre',4046.8564224]]);
group([['s|sec|second|seconds',1],['min|minute|minutes',60],['h|hr|hour|hours',3600],['days|day',86400]]);
const names=[...units.keys()].sort((a,b)=>b.length-a.length).join('|');
const pattern=new RegExp('([+-]?(?:(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?)\\s*('+names+')(?![\\p{L}\\p{N}²/])','giu');
let last='';
start(text=>{
  const matches=Array.from(text.replace(/−/g,'-').replace(/\s+/g,' ').replace(/° /g,'°').matchAll(pattern));
  picker.parentNode.style.display=matches.length>1?'block':'none';
  if(last!==text){
    picker.replaceChildren();last=text;
    for(const m of matches)node(picker,'option',m[0]);
  }
  if(!matches.length)throw Error('Include a length, weight, temperature, volume, speed, area or duration with its unit.');
  const [,quantity,name]=matches[picker.selectedIndex];
  const unit=units.get(name.toLowerCase());
  const base=Number(quantity.replaceAll(',',''))*unit.factor+unit.offset;
  const lines=unit.peers.filter(u=>u!==unit).map(u=>{
    const value=(base-u.offset)/u.factor;
    const rounded=(unit.offset||u.offset)&&Math.abs(value)<1e-12?0:Number(value.toPrecision(12));
    return formatNumber(rounded)+' '+u.label;
  });
  result.rows=lines.length;
  show(lines.join('\n'),quantity+' '+unit.label+' · Approximate equivalents');
});
if(anchor&&anchor.width){
  function position(){
    const r=ui.box.getBoundingClientRect();
    const x=anchor.right+12+r.width<=innerWidth-12?anchor.right+12:Math.max(12,Math.min(innerWidth-r.width-12,anchor.left));
    const y=x>anchor.right?anchor.top:anchor.bottom+12+r.height<=innerHeight-12?anchor.bottom+12:anchor.top-r.height-12;
    ui.host.style.setProperty('right','auto','important');
    ui.host.style.setProperty('left',x+'px','important');
    ui.host.style.setProperty('top',Math.max(12,Math.min(innerHeight-r.height-12,y))+'px','important');
  }
  position();
  const observer=new ResizeObserver(position);
  observer.observe(ui.box);
  ui.signal.onabort=()=>observer.disconnect();
  window.addEventListener('resize',position,{signal:ui.signal});
}
