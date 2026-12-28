const ui=panel('archive-hub','Archive Hub');
node(ui.body,'p',location.href);
for(const [label,base] of [['Wayback history','https://web.archive.org/web/*/'],['Archive.ph history','https://archive.ph/'],['Save to Wayback','https://web.archive.org/save/'],['Save to Archive.ph','https://archive.ph/submit/?url=']]){
  button(ui.actions,label,()=>{
    if(label.startsWith('Save')&&!confirm('Request a public archive of this address?\n'+location.href))return;
    window.open(base+(base.endsWith('=')?encodeURIComponent(location.href):location.href),'_blank','noopener,noreferrer');
  });
}
ui.status.textContent='Use public URLs only. Saving can make a permanent public copy.';
