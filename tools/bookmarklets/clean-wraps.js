ui.box.querySelector('strong').textContent='Copy Clean Text · Repair line breaks';
const clean=()=>{
  repair();
  result.field.value=result.field.value.replace(/[\u200b\u2060\ufeff]/g,'').replace(/[^\S\n]+/g,' ');
};
source.oninput=hyphens.onchange=bullets.onchange=clean;
clean();
if(result.field.value)result.copy();
