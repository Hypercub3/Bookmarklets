const sessions=new Map();
videoPanel('video-notes','Video Notes',(ui,v)=>{
  const {results}=browse(ui,480);
  const {clock,listen,act,save}=studio(ui);
  if(!sessions.has(v))sessions.set(v,{notes:[],draft:'',time:null});
  const state=sessions.get(v);
  const label=node(ui.body,'label','Note');
  const input=node(label,'textarea');
  input.rows=3;input.value=state.draft;
  input.placeholder='Start typing to capture the current time';
  const bar=node(ui.body,'header');
  const add=button(bar,'Add note',()=>{
    if(!input.value.trim()){input.focus();return}
    const record={t:state.time??v.currentTime,text:input.value.trim()};
    if(state.editing)Object.assign(state.editing,record);
    else state.notes.push(record);
    state.notes.sort((a,b)=>a.t-b.t);
    reset();render();input.focus();
  });
  const time=button(bar,'',()=>{state.time=v.currentTime;update()});
  time.title='Use current playback time';
  const cancel=button(bar,'Cancel',reset);
  const list=results();
  function update(){
    time.textContent=clock(state.time??v.currentTime);
    add.textContent=state.editing?'Save edit':'Add note';
    cancel.hidden=state.time==null&&!input.value;
    for(const edit of list.querySelectorAll('.edit'))edit.disabled=!!state.draft||!!state.editing;
  }
  function reset(){
    state.editing=null;state.time=null;input.value=state.draft='';update();
  }
  input.oninput=()=>{
    state.draft=input.value;
    if(!state.draft&&!state.editing)state.time=null;
    else if(state.time==null)state.time=v.currentTime;
    update();
  };
  listen(v,'timeupdate',()=>{if(state.time==null)time.textContent=clock(v.currentTime)});
  function render(){
    list.replaceChildren();
    for(const note of state.notes){
      const row=node(list,'article');
      const seek=button(row,clock(note.t)+' · '+note.text,()=>{
        try{v.currentTime=note.t}catch{ui.status.textContent='This player cannot seek.'}
      });
      seek.style.whiteSpace='pre-wrap';
      const controls=node(row,'header');
      button(controls,'Edit',()=>{
        state.editing=note;input.value=state.draft=note.text;state.time=note.t;update();input.focus();
      }).className='edit';
      button(controls,'Delete',()=>{
        if(state.editing===note)reset();
        state.notes.splice(state.notes.indexOf(note),1);render();
      });
    }
    ui.status.textContent=state.notes.length+' notes · Export each video before closing.';
    download.disabled=!state.notes.length;
    update();
  }
  node(ui.root,'style','.results header button{width:auto;padding:4px 10px;font-size:13px;min-height:30px}.results article{margin-bottom:12px}');
  function link(n){
    const url=new URL(location.href),t=Math.floor(n.t),stamp=clock(t);
    if(/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)&&(/^\/(watch|shorts\/|live\/|embed\/)/.test(url.pathname)||url.hostname==='youtu.be')){
      url.searchParams.delete('start');url.searchParams.set('t',t+'s');url.hash='';
    }else if(/(^|\.)vimeo\.com$/.test(url.hostname))url.hash='t='+Math.floor(t/60)+'m'+t%60+'s';
    else if(v.currentSrc===location.href||/\.(mp4|webm|ogv|mov)$/i.test(url.pathname))url.hash='t='+t;
    else return stamp;
    return '['+stamp+'](<'+url.href+'>)';
  }
  const escape=s=>s.replace(/[\\\x60*_[\]<>#]/g,'\\$&').replace(/\r?\n/g,'  \n  ');
  const download=act('Export Markdown',()=>{
    const lines=state.notes.map(n=>'- '+link(n)+' — '+escape(n.text));
    const md='# '+escape(document.title||'Video notes')+'\n\n<'+location.href+'>\n\n'+lines.join('\n')+'\n';
    save(new Blob([md],{type:'text/markdown;charset=utf-8'}),'video-notes.md');
  });
  render();
});
