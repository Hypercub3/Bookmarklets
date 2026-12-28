const sel=getSelection();
const tables=[...document.querySelectorAll('table')].filter(t=>t.getClientRects().length);
const chosen=tables.find(t=>sel?.anchorNode&&t.contains(sel.anchorNode)&&!sel.isCollapsed);
const ui=panel('copy-table','Copy Table');
if(!tables.length){ui.status.textContent='No HTML tables found.';return}
const picker=node(ui.body,'select');
picker.style.cssText='max-width:100%;margin:10px 0';picker.setAttribute('aria-label','Table');
tables.forEach((table,i)=>node(picker,'option',(i+1)+' · '+(table.caption?.innerText||table.rows[0]?.innerText||'Table').trim().slice(0,44)));
picker.selectedIndex=Math.max(0,tables.indexOf(chosen));
const result=output(ui,'','Tab-separated values');result.field.rows=8;
function refresh(){
  const grid=[];
  const rows=[...tables[picker.selectedIndex].rows].filter(row=>row.getClientRects().length);
  for(const [i,row] of rows.entries()){
    grid[i]??=[];
    let col=0;
    for(const cell of row.cells){
      if(!cell.getClientRects().length)continue;
      while(grid[i][col]!==undefined)col++;
      for(let r=i;r<Math.min(rows.length,i+(cell.rowSpan||rows.length));r++){
        grid[r]??=[];
        for(let j=0;j<cell.colSpan;j++)grid[r][col+j]='';
      }
      const value=cell.innerText.replace(/[\t\r\n]+/g,' ').trim();
      grid[i][col]=/^[=+@-]/.test(value)&&!/^[-+]?\d+(\.\d+)?$/.test(value)?"'"+value:value;
      col+=cell.colSpan;
    }
  }
  result.field.value=grid.map(row=>row.join('\t')).join('\n');
  ui.status.textContent=grid.length+' rows. Choose Copy to paste into a spreadsheet.';
  ui.actions.firstChild.disabled=!result.field.value;
}
picker.onchange=refresh;refresh();
if((chosen||tables.length===1)&&result.field.value)result.copy();
