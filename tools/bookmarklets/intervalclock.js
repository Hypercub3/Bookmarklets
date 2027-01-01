function intervalClock(pomodoro){
  const id=pomodoro?'pomodoro':'repeating-interval';
  const old=document.getElementById('hc-'+id);
  if(old?.shadowRoot){old.shadowRoot.querySelector('.close')?.click();return}
  const title=pomodoro?'Pomodoro':'Repeating interval timer';
  const ui=panel(id,title),{field}=browse(ui,410);
  node(ui.root,'style',[
    'header strong{cursor:move;touch-action:none;user-select:none}',
    'output{display:block;font:600 clamp(30px,9vw,43px)/1.6 ui-monospace,monospace;color:#164884;text-align:center;background:#ecf4fc;border-radius:10px;margin:10px 0}',
    '.grid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.grid label{margin:4px 0}section.folded{width:min(340px,100vw - 24px)}'
  ].join(''));
  const handle=ui.box.querySelector('strong');
  handle.title='Drag to move';
  let drag;
  handle.onpointerdown=e=>{
    const r=ui.box.getBoundingClientRect();
    drag={x:e.clientX-r.left,y:e.clientY-r.top};handle.setPointerCapture(e.pointerId);
  };
  function place(left,top){
    const r=ui.box.getBoundingClientRect(),css=ui.host.style;
    css.setProperty('right','auto','important');
    css.setProperty('left',Math.max(4,Math.min(innerWidth-r.width-4,left))+'px','important');
    css.setProperty('top',Math.max(4,Math.min(innerHeight-r.height-4,top))+'px','important');
  }
  handle.onpointermove=e=>{if(drag)place(e.clientX-drag.x,e.clientY-drag.y)};
  handle.onlostpointercapture=()=>{drag=null};
  const observer=new ResizeObserver(()=>{
    const r=ui.box.getBoundingClientRect();
    if(r.right>innerWidth||r.bottom>innerHeight)place(r.left,r.top);
  });
  observer.observe(ui.box);
  const clock=node(ui.body,'output');
  const grid=node(ui.body,'div');grid.className='grid';
  const options=[];
  function number(label,value,min,max){
    const el=field(label,'number',grid);
    Object.assign(el,{value,min,max,step:1,required:true});options.push(el);return el;
  }
  const main=number(pomodoro?'Focus minutes':'Minutes',pomodoro?25:1,pomodoro?1:0,999);
  const rest=number(pomodoro?'Break minutes':'Seconds',pomodoro?5:0,pomodoro?1:0,pomodoro?120:59);
  const long=pomodoro?number('Long break (min)',15,1,120):null;
  const limit=number(pomodoro?'Focus rounds':'Repeats (0 = ∞)',pomodoro?4:0,0,999);
  const sound=field('Beep at each change','checkbox');
  let audio,remaining,deadline,round=1,phase=0,running=false,done=false,started=false;
  function unlock(){
    if(!sound.checked)return;
    try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{sound.checked=false}
  }
  function beep(){
    if(!sound.checked||audio?.state!=='running')return;
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.value=720;gain.gain.value=.07;
    gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.24);
    osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.25);
  }
  function duration(){
    if(!pomodoro)return (+main.value*60+ +rest.value)*1000;
    return +(phase===0?main:phase===1?rest:long).value*60000;
  }
  function draw(){
    const seconds=Math.max(0,Math.ceil(remaining/1000));
    clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    const label=done?'Complete':pomodoro?['Focus','Break','Long break'][phase]:'Interval';
    const status=label+' '+round+(+limit.value?' / '+limit.value:'')+(started&&!running&&!done?' · Paused':'');
    if(ui.status.textContent!==status)ui.status.textContent=status;
    handle.textContent=ui.box.classList.contains('folded')?label+' '+clock.textContent:title;
    toggle.textContent=done?'Restart':running?'Pause':started?'Resume':'Start';
    skip.disabled=!running;
  }
  function reset(){
    phase=0;round=1;started=running=done=false;
    options.forEach(el=>el.disabled=false);remaining=duration();draw();
  }
  function advance(){
    if(!pomodoro||phase===0){
      if(+limit.value&&round>=+limit.value){running=false;done=true;remaining=0;return}
      if(pomodoro)phase=round%4===0?2:1;else round++;
    }else{round++;phase=0}
    deadline+=duration();
  }
  function tick(){
    if(!running)return;
    const now=Date.now();
    if(now>=deadline){
      if(!pomodoro&&!+limit.value){
        const n=1+Math.floor((now-deadline)/duration());
        round+=n;deadline+=n*duration();
      }else while(running&&now>=deadline)advance();
      beep();
    }
    if(running)remaining=deadline-now;
    draw();
  }
  const toggle=button(ui.actions,'Start',()=>{
    if(done)reset();
    if(running){tick();running=false;draw();return}
    if(!options.every(el=>el.checkValidity())||!duration()){
      ui.status.textContent='Enter valid whole numbers and a positive interval.';return;
    }
    unlock();started=running=true;options.forEach(el=>el.disabled=true);
    deadline=Date.now()+remaining;draw();
  });
  const skip=button(ui.actions,'Skip',()=>{deadline=Date.now();tick()});
  button(ui.actions,'Reset',reset);
  options.forEach(el=>el.oninput=reset);sound.onchange=unlock;
  ui.root.querySelector('.fold').addEventListener('click',draw);
  const timer=setInterval(tick,200);
  ui.signal.onabort=()=>{clearInterval(timer);observer.disconnect();audio?.close()};
  reset();
}
