const {start,show,result,field,controls}=utility('sum-selected-numbers','Sum Selected Numbers','Numbers or text','12, 18, −7, 2.5',4);
const decimal=field('Number format','select',controls);
for(const label of ['1,234.56','1.234,56'])node(decimal,'option',label);
const percent=field('Treat percentages as fractions','checkbox',controls);
result.rows=6;
start(text=>{
  const comma=decimal.selectedIndex===1;
  const pattern=comma?/[+-]?(?:\d{1,3}(?:\.\d{3})+(?!\d)(?:,\d+)?|\d+(?:,\d+)?|,\d+)(?:e[+-]?\d+)?%?/gi:
    /[+-]?(?:\d{1,3}(?:,\d{3})+(?!\d)(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?%?/gi;
  const matches=text.replace(/−/g,'-').replace(/([+-])\s*[$€£¥]\s*(?=\d)/g,'$1').match(pattern)||[];
  if(!matches.length)throw Error('No numbers found.');
  const values=matches.map(s=>{
    const number=comma?s.replaceAll('.','').replace(',','.'):s.replaceAll(',','');
    return parseFloat(number)/(percent.checked&&s.endsWith('%')?100:1);
  }).sort((a,b)=>a-b);
  let sum=0,correction=0;
  for(const x of values){
    const t=sum+x;
    correction+=Math.abs(sum)>=Math.abs(x)?(sum-t)+x:(x-t)+sum;
    sum=t;
  }
  sum+=correction;
  const n=values.length,middle=Math.floor(n/2);
  const median=n%2?values[middle]:values[middle-1]/2+values[middle]/2;
  const stats={Count:n,Sum:sum,Average:sum/n,Minimum:values[0],Maximum:values[n-1],Median:median};
  show(Object.entries(stats).map(([name,value])=>name+'  '+formatNumber(value)).join('\n'),'All detected numbers are included. Check the input for dates, labels and IDs.');
});
