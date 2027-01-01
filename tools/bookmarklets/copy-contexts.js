button(ui.actions,'Copy passages',async()=>{
  const lines=[...list.querySelectorAll('button')].map(row=>row.textContent.trim().replace(/\s+/g,' '));
  if(!lines.length){ui.status.textContent='Find passages before copying.';return}
  try{await navigator.clipboard.writeText(lines.join('\n'));ui.status.textContent='Copied '+lines.length+' passages.'}
  catch{prompt('Copy the matching passages',lines.join('\n'))}
});
