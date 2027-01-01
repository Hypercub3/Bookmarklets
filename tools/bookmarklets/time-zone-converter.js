const {start,show,result}=utility('time-zone-converter','Time Zone Converter','Date, time and source zone','2026-07-10 15:30 UTC or July 10, 2026 8:30 AM America/Los_Angeles');
const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
result.rows=4;
const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const pad=n=>String(n).padStart(2,'0');
function date(y,m,d){return y+'-'+pad(months.indexOf(m.slice(0,3).toLowerCase())+1)+'-'+pad(d)}
function inRegion(wall,region){
  let fmt;
  try{
    fmt=new Intl.DateTimeFormat('en-CA',{timeZone:region,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  }catch{throw Error('Unknown time zone. Use a region such as Europe/London or an explicit UTC offset.')}
  function wallTime(ms){
    const p=Object.fromEntries(fmt.formatToParts(ms).map(({type,value})=>[type,value]));
    return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
  }
  const answers=new Set();
  for(const delta of [-86400000,0,86400000]){
    const probe=wall+delta;
    const candidate=wall-(wallTime(probe)-probe);
    if(wallTime(candidate)===wall)answers.add(candidate);
  }
  if(!answers.size)throw Error('This local time does not exist in that region. Check the clock change.');
  if(answers.size>1)throw Error('This time occurs twice. Specify a UTC offset to choose the intended occurrence.');
  return [...answers][0];
}
start(input=>{
  const s=input.trim().replace(/\s+/g,' ').replace(/−/g,'-')
    .replace(/^([a-z]+)\.? (\d{1,2}),? (\d{4})/i,(_,m,d,y)=>date(y,m,d))
    .replace(/^(\d{1,2}) ([a-z]+)\.? (\d{4})/i,(_,d,m,y)=>date(y,m,d));
  const match=/^(\d{4})-(\d\d?)-(\d\d?)(?:T|,? (?:at )?)(\d{1,2})(?::(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?\s*(?:(am|pm)\b)?\s*((?:UTC|GMT)?[+-]\d{1,2}(?::?\d{2})?|UTC|GMT|Z|[a-z_]+(?:\/[a-z0-9+_-]+)+)$/i.exec(s);
  if(!match)throw Error('Include a date, time and zone. Try 2026-07-10 15:30 +02:00 or July 10, 2026 3 PM Europe/Paris.');
  const [,y,m,d,h,min='0',sec='0',fraction='',ampm,zone]=match;
  if(+y<100||+m<1||+m>12||+d<1||+d>new Date(Date.UTC(+y,+m,0)).getUTCDate()||+min>59||+sec>59||
    (ampm?(+h<1||+h>12):+h>23))throw Error('Check the date and time values.');
  const hour=ampm?+h%12+(ampm.toLowerCase()==='pm'?12:0):+h;
  const wall=Date.UTC(+y,+m-1,+d,hour,+min,+sec);
  const offset=/^(?:UTC|GMT)?([+-])(\d{1,2})(?::?(\d{2}))?$/i.exec(zone);
  let ms=wall;
  if(offset){
    const hours=+offset[2],minutes=Number(offset[3]||0);
    if(hours>14||minutes>59||(hours===14&&minutes))throw Error('Invalid time zone offset.');
    ms-=(offset[1]==='-'?-1:1)*(hours*60+minutes)*60000;
  }else if(!/^(UTC|GMT|Z)$/i.test(zone))ms=inRegion(wall,zone);
  const instant=new Date(ms+Number(fraction.padEnd(3,'0')));
  const options={weekday:'short',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'};
  if(fraction)options.fractionalSecondDigits=3;
  show(instant.toLocaleString(undefined,options)+'\n'+local+'\n'+instant.toISOString(),'Local time followed by the equivalent UTC timestamp.');
});
