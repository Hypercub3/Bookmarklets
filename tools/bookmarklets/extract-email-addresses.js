const emails=new Map();
for(const match of document.body.innerText.matchAll(/[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}\b/gi)){
  const address=match[0].replace(/^\.+/,'');
  if(!emails.has(address.toLowerCase()))emails.set(address.toLowerCase(),address);
}
const ui=panel('extract-email-addresses','Extract Email Addresses');
ui.status.textContent=emails.size+' unique addresses in visible text.';
if(emails.size)output(ui,[...emails.values()].join('\n'),'Email addresses').field.rows=9;
