// A portable backup contains one profile only. Imports always create another
// profile, so a transfer cannot replace a pupil's prior work.
function exportProgress(){
  const file={type:'fieldwork-year7',version:1,nickname:profileInfo().name,progress:state};
  const url=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}));
  const anchor=document.createElement('a');
  anchor.href=url;anchor.download='Fieldwork-progress-'+schoolDay()+'.json';
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function readProgress(raw){
  function need(ok){if(!ok)throw new Error('Invalid progress file');}
  const file=JSON.parse(raw,(key,value)=>{
    need(!['__proto__','constructor','prototype'].includes(key));
    return value;
  });
  const isMap=x=>x!==null && typeof x==='object'&&!Array.isArray(x);
  const bounded=(x,max,min=0)=>Number.isInteger(x)&&x>=min&&x<=max;
  const plain=(v,max)=>typeof v==='string'&&v.length<=max;
  const date=s=>plain(s,10)&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
  need(file?.type==='fieldwork-year7'&&file.version===1&&plain(file.nickname,22)&&file.nickname.trim());
  const p=file.progress;
  need(isMap(p)&&ids.includes(p.current)&&(!p.featured||ids.includes(p.featured))&&isMap(p.options));
  for(const k of Object.keys(p.options))need(Object.hasOwn(options,k)&&typeof p.options[k]==='boolean');
  if(p.quiz)need(validCheckQuiz(p.quiz));
  p.previous??={};
  for(const key of ['notes','tests','checks','work','completed','previous']){
    need(isMap(p[key]));
    for(const [id,v] of Object.entries(p[key])){
      need(ids.includes(id));
      if(key==='tests'){need(date(v));continue;}
      if(key==='notes'){need(plain(v,280));continue;}
      if(key==='checks'){need(Array.isArray(v)&&v.every((t,i)=>date(t.date)&&bounded(t.index,5)&&typeof t.ok==='boolean'));continue;}
      if(key==='work'){
        need(bounded(v.step,2)&&typeof v.passed==='boolean');
        for(const field of ['support','tries'])need(Array.isArray(v[field])&&v[field].length===3&&v[field].every(n=>bounded(n,field==='support'?2:100000)));
      }else need(date(v.date));
      need(isMap(v.data)&&Object.keys(v.data).length<=70);
      const simple=item=>item===null||typeof item==='boolean'||bounded(item,5000,-5000)||(plain(item,300)&&!/[<>"'&]/.test(item));
      for(const [field,x] of Object.entries(v.data)){
        need(/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field));
        if(id==='english'&&['draft','kept','line'].includes(field)){need(plain(x,200));continue;}
        need(Array.isArray(x)?x.length<=30&&x.every(simple):simple(x));
      }
      const step=lessons[id].steps[key==='work'?v.step:2];
      const trial=step.render(v.data);
      need(typeof trial==='string');
      if(key==='completed'||key==='previous'||v.passed)need(step.check(v.data).ok);
    }
  }
  p.journey=cleanJourney(p.journey);
  p.bay=expedition.clean(p.bay);
  p.studios=studios.clean(p.studios);
  p.engineering=p.engineering?cleanEngineering(p.engineering):modules.engine.freshState();
  p.engCopied=p.engCopied===true;
  p.study=studyRecords(p.study);p.practice=practiceState(p.practice);p.fair=cleanFair(p.fair);
  if(!cardIndex.has(p.cardRecent))p.cardRecent='';
  return file;
}
function transferPanel(change){
 const holder=byId('create-pupil');
 holder.insertAdjacentHTML('afterend','<details id="backup-panel" class="backup-panel"><summary>Move or back up my progress</summary><p>Save a file and open it here on another device. It contains your nickname and work in plain text. Keep it private.</p><div class="button-line"><button class="btn" id="backup-save">Save a copy</button><button id="backup-load" class="btn">Open a copy</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div><p class="fineprint">Opening a file adds a separate local profile.</p><p id="backup-error" role="alert"></p></details>');
 byId('backup-save').onclick=exportProgress;
 byId('backup-load').onclick=()=>byId('backup-file').click();
 byId('backup-file').onchange=async e=>{
   const f=e.target.files[0];e.target.value='';
   if(!f)return;
   const modalMarker=byId('backup-error');
   try{
     if(f.size>2*1024*1024)throw new Error('File too large');
     const imported=readProgress(await f.text());
     if(!modal.open||!modalMarker.isConnected)return;
     let name=imported.nickname.trim(),i=1;
     while(Object.values(book.people).some(p=>p.name.toLowerCase()===name.toLowerCase()))name=imported.nickname.trim().slice(0,15)+' ('+ ++i+')';
     const k='user'+Date.now();
     book.people[k]={name};
     memorySaves[k]=JSON.stringify(imported.progress);
     change(k);
   }catch{modalMarker.textContent='Please choose a progress file saved by this Year 7 hub. Your current work is unchanged.';}
 };
}
const seals={
  mathematics:'Number explorer',physics:'Motion investigator',chemistry:'Particle modeller',
  biology:'Wadi naturalist',english:'Story editor',geography:'Map reader',history:'Evidence detective',
  ict:'Digital creator',arabic:'Arabic guide'
};
function achievements(){
 const savedCount=ids.filter(id=>state.completed[id]).length;
 if(!savedCount)return '';
 const stamps=catalogue.filter(g=>g.items.every(id=>state.completed[id])).map(g=>
   '<button class="seal" data-subject="'+g.id+'"><span class="emblem">'+icon('tick')+'</span><span>'+esc(seals[g.id])+'<small>'+esc(g.name)+'</small></span></button>');
 const next=catalogue.find(g=>g.items.some(id=>state.completed[id])&&g.items.some(id=>!state.completed[id]));
 const target=next?.items.find(id=>!state.completed[id]);
 const prompt=target?'<button class="textbtn" data-study="'+target+'">Next for '+esc(seals[next.id])+' · '+esc(subjects[target].skill)+icon('next')+'</button>':'';
 return '<section class="milestones"><strong>'+savedCount+' of '+ids.length+' activities saved · '+stamps.length+' of 9 subject badges</strong><p class="fineprint">Complete every activity in a subject to earn its badge. Your quick check results are separate.</p>'+(stamps.length?'<div class="stamp-list">'+stamps.join('')+'</div>':'')+prompt+'</section>';
}
