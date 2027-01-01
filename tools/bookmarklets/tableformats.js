function copyTableAs(format){
  const ui=panel('copy-table','Copy Table · '+format);
  const {field}=browse(ui,530);
  const tables=[...document.querySelectorAll('table')].filter(t=>t.getClientRects().length);
  if(!tables.length){ui.status.textContent='No visible HTML table found.';return}
  const picker=field('Table','select');
  tables.forEach((t,i)=>node(picker,'option',(i+1)+' · '+(t.caption?.innerText||t.rows[0]?.innerText||'Table').trim().slice(0,48)));
  const sel=getSelection();
  const selected=sel&&!sel.isCollapsed?tables.findIndex(t=>t.contains(sel.anchorNode)):-1;
  picker.selectedIndex=Math.max(0,selected);
  const header=format==='CSV'?null:field('Use first row as headings','checkbox');
  if(header)header.checked=true;
  const out=output(ui,'',format);out.field.rows=10;out.field.wrap='off';
  function render(){
    const table=tables[picker.selectedIndex],grid=[];
    const rows=[...table.rows].filter(r=>r.getClientRects().length);
    let width=0;
    for(const [i,row] of rows.entries()){
      grid[i]??=[];
      let col=0;
      for(const cell of row.cells){
        if(!cell.getClientRects().length)continue;
        while(grid[i][col]!==undefined)col++;
        for(let j=i;j<rows.length&&rows[j].parentNode===row.parentNode&&(!cell.rowSpan||j<i+cell.rowSpan);j++){
          grid[j]??=[];
          for(let x=0;x<cell.colSpan;x++)grid[j][col+x]='';
        }
        grid[i][col]=cell.innerText.trim();
        col+=cell.colSpan;
      }
      width=Math.max(width,grid[i].length);
    }
    const data=grid.map(row=>Array.from({length:width},(_,i)=>row[i]??''));
    const first=header?.checked&&data.length?data.shift():null;
    let text='';
    if(format==='CSV'){
      const quote=s=>{
        if(/^[=+@-]/.test(s)&&!/^[-+]?\d+(\.\d+)?$/.test(s))s="'"+s;
        return /[",\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
      };
      text=data.map(row=>row.map(quote).join(',')).join('\r\n');
    }else if(format==='Markdown table'&&width){
      const line=row=>'| '+row.map(s=>s.replaceAll('\\','\\\\').replaceAll('|','\\|').replace(/\r?\n/g,'<br>')).join(' | ')+' |';
      text=[line(first||Array(width).fill('')),line(Array(width).fill('---')),...data.map(line)].join('\n');
    }else if(format==='JSON'&&width){
      const used=new Set();
      const keys=first?.map((label,i)=>{
        const base=label||'Column '+(i+1);
        let key=base,n=2;
        while(used.has(key))key=base+' '+n++;
        used.add(key);return key;
      });
      text=JSON.stringify(keys?data.map(row=>Object.fromEntries(keys.map((k,i)=>[k,row[i]]))):data,null,2);
    }
    out.field.value=text;ui.actions.firstChild.disabled=!text;
    ui.status.textContent=width?grid.length+' rows × '+width+' columns. Merged cells leave blank positions.':'No visible cells.';
  }
  picker.onchange=render;if(header)header.onchange=render;
  render();
  if(out.field.value&&(selected>=0||tables.length===1))out.copy();
}
