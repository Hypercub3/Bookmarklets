function downloadCSV(name, rows) {
  function quote(value) {
    let s = String(value ?? '');
    if (/^\s*[=+@-]/.test(s) && !/^[-+]?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"','""') + '"';
  }
  const data = rows.map(row => row.map(quote).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.download = name + '.csv';
  link.href = URL.createObjectURL(new Blob(['\uFEFF',data], {type:'text/csv;charset=utf-8'}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
