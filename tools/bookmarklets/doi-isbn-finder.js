const ui=study('doi-isbn-finder','DOI & ISBN Finder');
const records=new Map();
function add(kind,value,el) {
  const key=value.toLowerCase();
  if (!records.has(key)) records.set(key,{kind,value,el});
}
function isbn(s,el) {
  const code=s.replace(/[^\dXx]/g,'').toUpperCase();
  if (!/^(?:\d{9}[\dX]|97[89]\d{10})$/.test(code)) return;
  const ten=code.length===10;
  const sum=[...code].reduce((sum,d,i)=>sum+(d==='X'?10:Number(d))*(ten?10-i:i%2?3:1),0);
  if (sum%(ten?11:10)===0) add(ten?'ISBN-10':'ISBN-13',code,el);
}
function extract(text,el) {
  for (const m of text.matchAll(/\b10\.\d{4,9}\/[^\s<>"“”]+/gi)) {
    let doi=m[0].replace(/[.,;:!?'’\]}]+$/g,'');
    while (doi.endsWith(')') && doi.split(')').length>doi.split('(').length) doi=doi.slice(0,-1);
    if (!doi.endsWith('/')) add('DOI',doi,el);
  }
  for (const m of text.matchAll(/(?<!\d)(?:97[89][\s‐‑–-]?)?(?:\d[\s‐‑–-]?){9}[\dXx](?!\d)/g)) isbn(m[0],el);
}
for (const block of readBlocks(document.body)) extract(block.text,block.el);
for (const a of document.querySelectorAll('a[href]')) {
  if (!visible(a) || !/^(?:dx\.)?doi\.org$/i.test(a.hostname)) continue;
  try {extract(decodeURIComponent(a.pathname),a);} catch {extract(a.pathname,a);}
}
for (const meta of document.querySelectorAll('meta[name],meta[property]')) {
  if (/doi|isbn|identifier/i.test(meta.name || meta.getAttribute('property'))) extract(meta.content,null);
}
node(ui.body,'p','Only lookup links send the identifier to DOI.org or Google Books. ISBN checks verify the digits, not publication details.');
ui.filtered([...records.values()],(list,item)=>{
  const row=node(list,'article');
  node(row,'small',item.kind+(item.el?'':' · Metadata'));
  node(row,'b',item.value);
  const links=node(row,'div');
  links.className='links';
  button(links,'Copy',async()=>{
    try {await navigator.clipboard.writeText(item.value);ui.status.textContent='Identifier copied.';}
    catch {
      const field=row.querySelector('textarea') || node(row,'textarea');
      field.setAttribute('aria-label','Identifier to copy');
      field.readOnly=true;
      field.rows=1;
      field.value=item.value;
      field.focus();field.select();
      ui.status.textContent='Copy the selected identifier manually.';
    }
  });
  if (item.el) button(links,'Locate',()=>ui.locate(item.el));
  const doi=item.kind==='DOI';
  const link=node(row,'a',doi?'Open DOI ↗':'Google Books ↗');
  link.href=doi?'https://doi.org/'+item.value.split('/').map(encodeURIComponent).join('/'):'https://books.google.com/books?vid=ISBN'+item.value;
  link.target='_blank';link.rel='noopener noreferrer';
},item=>item.kind+'\t'+item.value,'No DOI candidates or valid ISBNs found.');
