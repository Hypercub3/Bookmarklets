const {ui,field,controls,result,start,show}=utility('character-inspector','Character Inspector','Text to inspect','Enter text or paste a symbol',3);
const unusual=field('Only spaces, controls, marks and punctuation','checkbox',controls);
const list=node(controls,'div');list.className='results';
node(ui.root,'style','.results button{display:grid;grid-template-columns:36px 1fr;gap:8px;align-items:center}.results span{font-size:21px;text-align:center;unicode-bidi:isolate}.results small{display:block;color:#496080}.results{max-height:34dvh}');
const names=new Map(Object.entries({
  0:'Null',9:'Tab',10:'Line feed',13:'Carriage return',32:'Space',39:'Apostrophe',45:'Hyphen-minus',
  160:'Non-breaking space',173:'Soft hyphen',5760:'Ogham space mark',8192:'En quad',8193:'Em quad',8194:'En space',8195:'Em space',
  8199:'Figure space',8200:'Punctuation space',8201:'Thin space',8202:'Hair space',8203:'Zero-width space',8204:'Zero-width non-joiner',
  8205:'Zero-width joiner',8206:'Left-to-right mark',8207:'Right-to-left mark',8208:'Hyphen',8209:'Non-breaking hyphen',
  8211:'En dash',8212:'Em dash',8216:'Left single quote',8217:'Right single quote',8220:'Left double quote',8221:'Right double quote',
  8226:'Bullet',8230:'Ellipsis',8232:'Line separator',8233:'Paragraph separator',8239:'Narrow non-breaking space',
  8287:'Medium mathematical space',8288:'Word joiner',8722:'Minus sign',12288:'Ideographic space',65039:'Emoji variation selector',65279:'Byte order mark / zero-width no-break space'
}));
const categories=[[/\p{Cf}/u,'Format control'],[/\p{Cc}/u,'Control'],[/\p{Z}/u,'Separator'],[/\p{M}/u,'Combining mark'],[/\p{P}/u,'Punctuation'],[/\p{L}/u,'Letter'],[/\p{N}/u,'Number'],[/\p{S}/u,'Symbol']];
result.rows=2;
start(text=>{
  list.replaceChildren();
  const counts=new Map();
  let count=0;
  for(const c of text){
    count++;
    if(!unusual.checked||/[\p{Z}\p{C}\p{M}\p{P}]/u.test(c))counts.set(c,(counts.get(c)||0)+1);
  }
  const lines=[];
  for(const [c,n] of counts){
    const cp=c.codePointAt(0);
    const code='U+'+cp.toString(16).toUpperCase().padStart(4,'0');
    const label=names.get(String(cp))||categories.find(([re])=>re.test(c))?.[1]||'Other';
    const glyph=/[\p{C}\p{Z}]/u.test(c)?'□':/\p{M}/u.test(c)?'◌'+c:c;
    lines.push({code,label,glyph,n});
  }
  let index=0;
  function more(){
    const end=Math.min(index+100,lines.length);
    while(index<end){
      const {code,label,glyph,n}=lines[index++];
      const row=button(list,'',async()=>{
        try{await navigator.clipboard.writeText(code);ui.status.textContent='Copied '+code+'.'}
        catch{ui.status.textContent='Copy the code from the report below.'}
      });
      node(row,'span',glyph);const info=node(row,'div');
      node(info,'b',code+' · ×'+n);node(info,'small',label);
    }
    if(index<lines.length){
      const next=button(list,'Show more',()=>{next.remove();more()});
    }
  }
  more();
  show(lines.map(r=>[r.code,r.glyph,r.label,r.n].join('\t')).join('\n'),count+(count===1?' code point · ':' code points · ')+lines.length+' distinct shown. Choose a row to copy its code.');
});
