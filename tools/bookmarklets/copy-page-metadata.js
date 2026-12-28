const ui=panel('copy-page-metadata','Copy Page Metadata');
const fields={Title:pageTitle,Author:authors,Published:published,Description:description,Canonical:canonical,URL:location.href};
const result=output(ui,Object.entries(fields).map(([k,v])=>k+': '+(v||'Not found')).join('\n'),'Page metadata');
result.field.rows=10;result.copy();
