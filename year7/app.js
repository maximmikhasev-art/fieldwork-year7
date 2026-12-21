const main = document.querySelector('#main');
const modal = document.querySelector('#modal');
const tabs = {today:'Today', fair:'My fair', revise:'Test prep', journal:'My journal'};
const phases = ['Explore','Explain','Challenge'];
const savedKey = 'fieldwork.year7.v2';
const options = {
  focus:['Focus view','Simplify the home screen and hide decorative pictures.'],
  large:['Larger text','Make instructions and labels bigger.'],
  contrast:['High contrast','Darken the text and outlines.'],
  sound:['Sound','Let me play the notes in the rhythm studio.'],
  stills:['Still scenes','Keep Turtle Bay pictures still and hide the play button.'],
  motion:['Gentle transitions','Fade between pages when my device allows it.']
};
let storageOK = true;
const bookKey='fieldwork.year7.people.v2';
const book=(()=>{
 const empty={people:{guest:{name:'Guest'}},active:'guest'};
 try{
   const x=JSON.parse(localStorage.getItem(bookKey));
   if(x?.people?.guest&&Object.keys(x.people).every(k=>/^(guest|user[0-9]+)$/.test(k)&&typeof x.people[k]?.name==='string')&&Object.keys(x.people).includes(x.active))return x;
 }catch{storageOK=false;}
 return empty;
})();
const profileInfo=()=>book.people[book.active];
const pupilKey=()=>savedKey+'.'+book.active;
const memorySaves={};
function writeBook(){try {localStorage.setItem(bookKey,JSON.stringify(book));}catch{storageOK=false;}}
function loadData(){
 if(memorySaves[book.active])return JSON.parse(memorySaves[book.active]);
 const value=localStorage.getItem(pupilKey());
 return JSON.parse(value);
}
function keepData(){
 memorySaves[book.active]=JSON.stringify(state);
 localStorage.setItem(pupilKey(),memorySaves[book.active]);
}

function restore() {
  const empty = {studios:studios.clean(),bay:expedition.clean(), options:{}, current:'race', work:{}, notes:{}, completed:{}, checks:{}, tests:{}, featured:null, study:{}, cardRecent:'',fair:cleanFair(null),practice:practiceState(null),previous:{},engineering:modules.engine.freshState(),journey:cleanJourney()};
  try {
    const raw = loadData();
    if (!raw || typeof raw !== 'object') return empty;
    for (const key of ['work','notes','options','checks','tests','completed']) {
      if (raw[key] && typeof raw[key] === 'object') empty[key] = raw[key];
    }
    empty.study=studyRecords(raw.study);
    empty.journey=cleanJourney(raw.journey);
    empty.bay=expedition.clean(raw.bay);
    empty.studios=studios.clean(raw.studios);
    if(raw.engCopied===true)empty.engCopied=true;
    if(raw.engineering)empty.engineering=cleanEngineering(raw.engineering);
    empty.practice=practiceState(raw.practice);empty.fair=cleanFair(raw.fair);
    if(raw.previous&&typeof raw.previous==='object')empty.previous=raw.previous;
    if(cardIndex.has(raw.cardRecent))empty.cardRecent=raw.cardRecent;
    if(ids.includes(raw.current)) empty.current = raw.current;
    if(ids.includes(raw.featured)) empty.featured = raw.featured;
    if(validCheckQuiz(raw.quiz))empty.quiz=raw.quiz;
  } catch { storageOK=false; }
  return empty;
}
let state = restore();
function save() {
  try {keepData();storageOK=true;}
  catch {storageOK=false;}
  const line = document.querySelector('#saved');
  if (line) line.textContent = statusText();
  window.hubConnect?.save();
}
function statusText() {
  if(storageOK&&window.hubConnect?.status())return window.hubConnect.status();
  return storageOK ? 'Progress saved in this browser' : 'Storage is off. Keep this tab open to keep your work';
}
function localNote() {
  return '<p class="local-note">'+icon('save')+'<span id="saved">'+statusText()+'</span></p>';
}
const byId = id => document.getElementById(id);
const formatDate = day => new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
function schoolDay(offset=0) {
  const day = new Date(Date.now()+offset*86400000);
  const [d,m,y] = day.toLocaleDateString('en-GB',{timeZone:'Asia/Muscat',day:'2-digit',month:'2-digit',year:'numeric'}).split('/');
  return y+'-'+m+'-'+d;
}
const current = () => state.current;
const progress = id => state.work[id];
let mode='today', cleanup=null, closer=null;
function release() {
  if (typeof cleanup==='function') cleanup();
  cleanup=null;
}
function appearance(){
  for(const key in options) document.documentElement.toggleAttribute('data-'+key,!!state.options[key]);
}
function transition(view,html,title,focus=true) {
  release();
  mode=view;
  const tab = view==='quiz' ? 'revise' : view==='entry' ? 'journal' : (view==='bay'||view==='lesson'||view==='subject'||view==='topic'||view==='browse') ? 'today' : view;
  document.querySelectorAll('.nav-tab').forEach(button=>{
    if(button.dataset.go===tab)button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  main.innerHTML=html;
  document.title=title+' · Fieldwork Year 7';
  if(focus) {
    window.scrollTo(0,0);
    const heading=main.querySelector('h1') || main;
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
}
function showDialog(title,body,onClose) {
  closer=document.activeElement;
  if(mode==='entry'||mode==='lesson')release();
  modal.innerHTML='<div class="modal-body"><div class="row"><h2 id="modal-title">'+esc(title)+'</h2><button id="dismiss" class="btn plain" aria-label="Close">'+icon('close')+'</button></div>'+body+'</div>';
  byId('dismiss').onclick=()=>modal.close();
  modal.onclose=()=>{
    if(onClose)onClose();
    if(closer?.isConnected) closer.focus({preventScroll:true});
  };
  modal.showModal();
}
function openSettings() {
  const controls = Object.entries(options).map(([key,[label,description]])=>
   '<label class="option"><span><b>'+label+'</b><span class="fineprint">'+description+'</span></span><input type="checkbox" id="opt-'+key+'" data-opt="'+key+'" '+(state.options[key]?'checked':'')+'></label>').join('');
  showDialog('Settings',controls+'<button class="btn primary" id="apply">Done</button>',()=>{
    if (mode==='lesson') mount();
    if (mode==='entry') entry(current(),false);
  });
  modal.querySelectorAll('input').forEach(el=>el.onchange=()=>{
    state.options[el.dataset.opt]=el.checked;
    appearance();save();
  });
  byId('apply').onclick=()=>modal.close();
}
function label(id) {
  const work=progress(id);
  return work ? 'Step '+(work.step+1)+' of 3' : state.completed[id] ? 'In your journal' : '';
}
function upcoming(){
  return ids.filter(id=>state.tests[id]>=schoolDay()).sort((a,b)=>state.tests[a].localeCompare(state.tests[b]));
}
function groupTitle(g){return esc(g.name)+(g.id==='arabic'?' <bdi class="arabic-tag" lang="ar" dir="rtl">العربية</bdi>':'');}
function profilePanel(){
 const p=byId('profile');
 const user=profileInfo();
 p.innerHTML='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></svg><span>'+esc(user.name)+'</span>';
 p.setAttribute('aria-label','Switch pupil. Current profile '+user.name);
 p.onclick=()=>{
   const list=Object.entries(book.people).map(([k,v])=>'<button type="button" data-person="'+k+'" class="btn '+(k===book.active?'primary':'soft')+'">'+esc(v.name)+(k===book.active?icon('tick'):'')+'</button>').join('');
   showDialog('Choose a pupil','<p>Use a nickname. Anyone using this browser can open these profiles.</p><div class="profile-list">'+list+'</div><form id="create-pupil"><label for="nickname"><b>New nickname</b></label><input required id="nickname" maxlength="22" class="line-input" autocomplete="off"><p id="profile-warning" role="alert"></p><button class="btn primary">Add pupil</button></form><p class="fineprint">Each profile keeps its own activities, test dates and journal on this device.</p>',()=>{if(mode==='lesson')mount();if(mode==='entry')entry(current(),false);});
   const change=k=>{
    save(); book.active=k; writeBook();state=restore();
    appearance();save();profilePanel();modal.close();home();
   };
   transferPanel(change);window.hubConnect?.panel(change);bindEngImport(change);
   modal.querySelectorAll('[data-person]').forEach(el=>el.onclick=()=>{if(el.dataset.person===book.active)modal.close();else change(el.dataset.person);});
   byId('create-pupil').onsubmit=e=>{
    e.preventDefault();
    const name=byId('nickname').value.trim();
    if(!name||Object.values(book.people).some(v=>v.name.toLowerCase()===name.toLowerCase())){byId('profile-warning').textContent='Use a different nickname or select an existing one.';return;}
    const k='user'+Date.now();book.people[k]={name};change(k);
   };
 };
}
function openTopic(id,again=false){
  rememberActivity(id,"explore");
  state.current=id;
  state.featured=null;state.fair.last='';
  if(!progress(id) && state.completed[id] && !again) {save();entry(id);return;}
  if(!progress(id)){
    state.work[id]={step:0,data:{},support:[0,0,0],tries:[0,0,0],passed:false};
  }
  save();lesson();
}
function lesson(){
  const id=current(), w=progress(id), stage=lessons[id].steps[w.step];
  const steps=phases.map((name,index)=>'<span '+(index<w.step?'class="done"':index===w.step?'aria-current="step"':'')+'>'+(index<w.step?icon('tick'):(index+1)+'. ')+name+'</span>').join('');
  transition('lesson','<div class="narrow"><div class="actionbar"><button data-path="'+id+'" class="back">'+icon('back')+subjects[id].name+' · My path'+'</button><button class="textbtn" id="pause">'+icon('pause')+'Pause</button></div>'+
    '<section class="lesson panel arrive"><div class="path" aria-label="Activity progress">'+steps+'</div><div class="learn-heading"><h1>'+esc(stage.title)+'</h1><button class="textbtn" id="teach">'+icon('idea')+'Show the idea</button></div>'+
    '<p class="lead">'+esc(stage.instruction)+'</p><div class="activity-body"></div>'+
    '<div id="support"></div><div id="response" role="status" aria-live="polite"></div><div class="controls"></div></section>'+localNote()+'</div>',stage.title);
  byId('teach').onclick=()=>teach(id);
  byId('pause').onclick=()=>{
    save();
    showDialog('Pause here','<p>'+esc(statusText())+'.</p><p class="lead">When you’re ready, return to <b>'+esc(stage.title)+'</b></p><div class="button-line"><button class="btn primary" id="resume">Resume</button><button class="btn" id="leave">Go to Today</button></div>',()=>{
      if (mode==='lesson')mount();
    });
    byId('resume').onclick=()=>modal.close();
    byId('leave').onclick=()=>{modal.close();if(w.step===2 && w.passed){delete state.work[id];save();}home();};
    byId('resume').focus();
  };
  mount();
  showHints();
  if(w.passed)report(stage.check(w.data));
  buttons();
}
function mount(){
  release();
  const w=progress(current());
  const stage=lessons[current()].steps[w.step];
  const root=main.querySelector('.activity-body');
  const interactive='button,input,textarea,select,summary,[tabindex]';
  const prior=document.activeElement;
  const index=[...root.querySelectorAll(interactive)].indexOf(prior);
  const previousId=prior?.id;
  const update=(patch,paint=true)=>{
    if (w.passed || mode!=='lesson')return;
    Object.assign(w.data,patch);
    byId('response').replaceChildren();
    save();
    if(paint)mount();
  };
  root.innerHTML=stage.render(w.data);
  if(w.passed){
    root.querySelectorAll('button,input,select,textarea').forEach(control=>control.disabled=true);
    return;
  }
  root.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=()=>update({[b.dataset.key]:Number(b.dataset.choice)}));
  if(stage.setup)cleanup=stage.setup(root,w.data,update);
  if(index>=0){
    const replacement=(previousId && byId(previousId)) || root.querySelectorAll(interactive)[index];
    if(replacement)replacement.focus({preventScroll:true});
  }
}
function reveal(el) {
  el.focus({preventScroll:true});
  const bounds=el.getBoundingClientRect();
  if(bounds.bottom>innerHeight-20 || bounds.top<0)el.scrollIntoView({block:'nearest'});
}
function showHints(){
  const w=progress(current()), n=w.support[w.step], stage=lessons[current()].steps[w.step];
  const root=byId('support');
  root.innerHTML= !n || w.passed ? '' : '<div class="clue" tabindex="-1"><b>Clue</b>'+esc(stage.hint)+
  (n===2?'<p style="margin-top:10px">'+esc(stage.help)+'</p>':'<br><button class="textbtn" id="example">Show me how</button>')+'</div>';
  if(byId('example'))byId('example').onclick=()=>askHint(2);
}
function askHint(level) {
  const w=progress(current());
  w.support[w.step]=level;
  save();showHints();buttons();
  reveal(byId('support').firstChild);
}
function report(outcome) {
  const writing=current()==='english' && progress(current()).step===2;
  const label=outcome.ok?(writing?'Saved as self-reviewed':'That works'):'Try this';
  byId('response').innerHTML='<div class="feedback '+(outcome.ok?'good':'')+'" tabindex="-1"><b>'+label+'</b>'+esc(outcome.message)+'</div>'+(outcome.ok?starLine(current()):'');
}
function buttons(){
  const id=current(), w=progress(id), stage=lessons[id].steps[w.step];
  const controls=main.querySelector('.controls');
  if(w.passed){
    const nextText=w.step===2?'See what I learned':w.step===1?'Try the challenge':'Find out why';
    controls.innerHTML='<div class="row"><button class="btn primary" id="next">'+nextText+icon('next')+'</button><button class="textbtn" id="edit">Change my answer</button></div>';
    byId('edit').onclick=()=>{w.passed=false;save();lesson();};
    byId('next').onclick=()=>{
      if(w.step===2){
        delete state.work[id];save();entry(id);
      } else {w.step++;w.passed=false;save();lesson();}
    };
  }else{
    controls.innerHTML='<div class="row"><button class="btn primary" id="check">'+esc(stage.action||'Check my answer')+'</button>'+
      (w.support[w.step]?'':'<button class="textbtn" id="hint">Give me a clue</button>')+'</div>';
    if(byId('hint'))byId('hint').onclick=()=>askHint(1);
    byId('check').onclick=()=>{
      const answer=stage.check(w.data);
      if(!answer.ok)w.tries[w.step]++;
      w.passed=answer.ok;
      if(answer.ok)state.journey.best[id]=Math.max(state.journey.best[id]||0,w.step+1);
      if(w.passed && w.step===2) {
        // Save immediately, even if the pupil leaves before opening the journal.
        const earlier=state.completed[id];
        if(earlier&&!sameValues(earlier.data,w.data))state.previous[id]=earlier;
        state.completed[id]={data:JSON.parse(JSON.stringify(w.data)),date:schoolDay(),help:!!w.usedModel||w.support.some(Boolean)};
      }
      save();
      if(w.passed){mount();showHints();buttons();}
      report(answer);
      if(answer.ok){
        reveal(byId('next'));
        byId('response').scrollIntoView({block:'nearest'});
      }else {
        const field=main.querySelector('.activity-body input:not([type=range]),.activity-body textarea');
        if(field){
          const tip=byId('response').firstChild;
          if(id==='race'&&w.step===1&&w.tries[w.step]>=2){
            tip.insertAdjacentHTML('beforeend','<p>6 ones + 2 tenths + 1 hundredth. One hundredth is 1 × 0.01.</p>');
          }
          tip.insertAdjacentHTML('beforeend','<br><button class="textbtn" id="fix-answer">Edit my answer</button>');
          byId('fix-answer').onclick=()=>{field.focus();field.select?.();};
        }
        reveal(byId('response').firstChild);
      }
    };
  }
}
function summaryRecord(id){
  const saved=state.completed[id],lesson=lessons[id];
  return lesson.takeaway ? lesson.takeaway(saved.data):lesson.recap;
}
function entry(id,focus=true,prior=false){
  const saved=prior&&state.previous[id]?state.previous[id]:state.completed[id], mod=lessons[id];
  state.current=id;save();
  const last=mod.steps[2];
  const artefact = id==='english' ?
    '<p class="lead">'+esc((mod.takeaway?mod.takeaway(saved.data):mod.recap))+'</p>' :
    '<div class="activity-body" style="margin-top:20px">'+last.render(saved.data)+'</div><p class="lead">'+esc((mod.takeaway?mod.takeaway(saved.data):mod.recap))+'</p>';
  transition('entry','<div class="narrow"><div class="actionbar"><button data-go="journal" class="back">'+icon('back')+'My journal</button><button class="textbtn" id="print">Print entry</button></div>'+
    '<section class="panel summary" data-scene="'+id+'"><div class="eyebrow">'+icon('tick')+'Saved · '+(prior?'Previous version':id==='english'?'Self-reviewed writing':subjects[id].name)+'</div>'+
    '<h1>'+esc(mod.souvenir)+'</h1>'+
    (id==='english'?'<img class="summary-img" src="'+art[id]+'" alt="Mutrah harbour at dusk">':'')+
    '<div class="button-line fp-done">'+(state.previous[id]?'<button class="btn soft" id="swap-version">'+(prior?'View latest version':'Compare previous version')+'</button>':'')+'</div>'+
    pathNext(id)+(prior?'<p>Latest version · '+esc(summaryRecord(id))+'</p>':'')+artefact+'<p class="feedback good"><b>What you discovered</b>'+esc(mod.recap)+'</p>'+
    '<label for="reflection" class="note-label">What would you try next? <span class="fineprint">Optional · Just for you</span></label>'+
    '<textarea id="reflection" class="line-input" maxlength="280" placeholder="I wonder what would happen if…">'+esc(state.notes[id])+'</textarea><p class="for-print" id="print-note">'+esc(state.notes[id])+'</p>'+
    '<div class="button-line"><button class="btn soft" data-quiz="'+id+'">'+nextReviewLabel(id)+icon('next')+'</button><button class="btn soft" data-again="'+id+'">'+(progress(id)?'Resume activity':'Try the activity again')+'</button><button class="btn plain" data-go="today">Back to Today</button></div></section>'+localNote()+'</div>',mod.souvenir,focus);
  if(byId('swap-version'))byId('swap-version').onclick=()=>entry(id,true,!prior);
  if(historyOf(id).length)main.querySelector('.summary').insertAdjacentHTML('beforeend',checkRecordHTML(id));
  byId('reflection').oninput=e=>{state.notes[id]=e.target.value;byId('print-note').textContent=e.target.value;save();};
  byId('print').onclick=()=>window.print();
  const root=main.querySelector('.activity-body');
  if(root){
    if(id==='rhythm')cleanup=last.setup(root,saved.data,()=>{});
    root.querySelectorAll('button,input,select,textarea').forEach(control=>{
      if(!control.matches('.ry-play,.ry-step'))control.disabled=true;
    });
  }
}
function journal() {
  const cards=ids.filter(i=>state.completed[i]).sort((a,b)=>state.completed[b].date.localeCompare(state.completed[a].date)).map(id=>
   '<div class="panel journal-row"><img class="journal-thumb" src="'+art[id]+'" alt=""><div class="journal-copy">'+
   '<div class="eyebrow">'+subjects[id].name+' · '+esc(formatDate(state.completed[id].date))+'</div><h3>'+esc(lessons[id].souvenir)+'</h3>'+
   '<p>'+esc(summaryRecord(id))+'</p>'+(state.notes[id]?'<p class="fineprint">'+esc(state.notes[id])+'</p>':'')+
   '<p class="fineprint">'+(id==='english'?'Self-reviewed writing · ':'')+esc(reviewStatus(id))+'</p></div>'+
   '<button class="textbtn" data-entry="'+id+'" aria-label="Open '+esc(lessons[id].souvenir)+'">Open '+icon('next')+'</button></div>').join('');
  const running=ids.filter(i=>progress(i) && !(progress(i).passed && progress(i).step===2)).map(id=>topicRow(id,'study','Resume',label(id))).join('');
  transition('journal','<div class="narrow"><h1>My journal</h1>'+pickedSummary('journal')+studios.log()+expedition.journalCard()+rewardBook()+stampBook()+journeyRecord()+fairPanel()+achievements()+
    (cards?'<p class="lead">Revisit your work or add a new idea.</p><div class="list">'+cards+'</div>':'')+
    (running?'<div class="gridhead"><h2>In progress</h2></div>'+running:'')+
    (cards||running||studios.log()||expedition.total()||journeyRecord()||ids.some(made)||Object.keys(state.fair.drafts).length||Object.keys(state.study).length?'':'<section class="panel empty"><h2>What will you make first?</h2><p>Finish a challenge to keep your model, story or music here.</p><div class="button-line"><button class="btn primary" data-study="science">Make an eclipse</button><button class="btn" data-go="today">Browse activities</button></div></section>')+
    localNote()+'</div>','My journal');
}
function historyOf(id) { return state.checks[id] || []; }
function topicRow(id,action,button,detail) {
  return '<div class="topic"><img class="mini-pic" src="'+art[id]+'" alt=""><div class="name"><strong>'+subjects[id].name+' · '+subjects[id].skill+'</strong><span class="fineprint">'+esc(detail)+'</span></div>'+
    '<button class="btn soft" data-'+action+'="'+id+'" aria-label="'+esc(button+' '+subjects[id].skill)+'">'+button+'</button></div>';
}
function revision(focus=true,filter=parentOf(current()).id) {
  const group=bySubject(filter)||catalogue[0];
  const menu=catalogue.map(g=>'<option value="'+g.id+'" '+(g===group?'selected':'')+'>'+esc(g.name)+'</option>').join('');
  const planIds=Object.keys(state.tests).filter(id=>ids.includes(id)).sort((a,b)=>state.tests[a].localeCompare(state.tests[b]));
  const rows=planIds.map(id=>{
    const date=state.tests[id], isPast=date<schoolDay();
    const dateLabel=date===schoolDay()?'Today':formatDate(date);
    const record=historyOf(id).at(-1);
    const revisit=!record || (!record.ok && !state.completed[id]);
    const start=progress(id)?'Resume':revisit?(state.completed[id]?'Revisit':'Explore'):'Practise';
    const prompt=progress(id)?'Continue where you paused.':!record?'Try one question to find your starting point.':!record.ok?'Revisit the activity, then try a different question.':record.date===schoolDay()?'You answered this today. Try another example on a later day.':'Check what you remember without clues.';
    return '<section class="panel"><div class="row"><div class="eyebrow">'+icon('calendar')+esc((isPast?'Past test · ':'')+dateLabel)+'</div><button class="textbtn" data-remove="'+id+'" aria-label="Remove '+subjects[id].name+' test date">Remove date</button></div>'+
     '<h3>'+subjects[id].name+' · '+subjects[id].skill+'</h3><p class="lead">'+prompt+'</p>'+
     '<div class="button-line"><button class="btn soft" data-quiz="'+id+'">'+nextReviewLabel(id)+'</button>'+
     '<button class="btn" data-again="'+id+'">'+start+' activity</button></div></section>';
  }).join('');
  const all=group.items.map(id=>topicRow(id,'quiz',nextReviewLabel(id),reviewStatus(id))).join('');
  const options=group.items.map(id=>'<option value="'+id+'" '+(id===current()?'selected':'')+'>'+subjects[id].name+' · '+subjects[id].skill+'</option>').join('');
  transition('revise','<div class="narrow"><h1>Test prep</h1><p class="lead">Build a test list for any topic or choose a quick check below.</p>'+studios.prep()+pickedSummary('revise')+
    (rows?'<div class="list">'+rows+'</div>':'')+
    '<div class="review-top"><label for="prep-subject">Choose a subject</label><select id="prep-subject" class="line-input">'+menu+'</select></div>'+openCardsBar(group.id)+'<details class="panel plan"><summary><b>Test dates for interactive activities</b></summary>'+
    '<form id="plan" class="plan-fields"><label>Topic<select class="line-input" id="which">'+options+'</select></label>'+
    '<label>Test date<input required type="date" id="when" class="line-input" min="'+schoolDay()+'"></label>'+
    '<button class="btn primary" type="submit">Save date</button></form></details>'+
    '<h2>'+group.name+' quick checks</h2><div class="revise-list">'+all+'</div><p class="fineprint">Each activity has six questions. A new example tests the same idea in a different setting. Repeats count as practice.</p>'+
    localNote()+'</div>','Test prep',focus);
  studios.attachSearch();
  byId('prep-subject').onchange=e=>{revision(false,e.target.value);byId('prep-subject').focus({preventScroll:true});};
  byId('which').onchange=()=>{byId('when').value=state.tests[byId('which').value]||'';};
  byId('which').onchange();
  byId('plan').onsubmit=e=>{
    e.preventDefault();const id=byId('which').value;
    state.tests[id]=byId('when').value;
    state.current=id;state.featured=null;save();revision();
  };
  main.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{
    const id=el.dataset.remove;
    delete state.tests[id];save();revision(true,group.id);
  });
}
const pages={today:home,fair:fairView,revise:revision,journal};
document.querySelector('.mainnav').innerHTML=Object.entries(tabs).map(([key,label])=>'<button class="nav-tab" data-go="'+key+'">'+icon(key)+label+'</button>').join('');
byId('settings').innerHTML=icon('adjust')+'<span>Settings</span>';
byId('settings').onclick=openSettings;
document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b || b.disabled)return;
  const d=b.dataset;
  if (mode==='lesson' && (d.path||d.go||d.entry||d.study||d.again||d.quiz||d.subject||d.prep||d.scope||d.reopen||d.play||d.fairGroup)) {
    const w=progress(current());
    if(w?.step===2 && w.passed){delete state.work[current()];save();}
  }
  expedition.handle(d);
  studios.handle(d);
  if(d.path)learningPath(d.path);
  if(d.sequence)sequenceGame(d.sequence);
  if(d.album)engGallery(d.album,Number(d.stage||0));
  if(d.engStart)engStart(d.engStart,d.engMode,d.engSkill===undefined?null:Number(d.engSkill));
  if(d.engResume!==undefined)engResume();
  if(d.subject)subjectPage(d.subject);
  if(d.prep)revision(true,d.prep);
  if(d.go)pages[d.go]();
  if(d.study)openTopic(d.study);
  if(d.entry)entry(d.entry);
  if(d.again)openTopic(d.again,true);
  if(d.quiz){rememberActivity(d.quiz,'review');quiz(d.quiz);}
});
window.addEventListener('pagehide',e=>{if(!e.persisted)release();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='entry'||mode==='lesson')release();}else if(mode==='lesson'&&!modal.open)mount();});
languageMonitor.observe(main,{childList:true,subtree:true});
languageMonitor.observe(modal,{childList:true,subtree:true});
appearance();
profilePanel();
save();
home(false);

// A bookmark opens a lesson on this device using its current pupil.
// Only the public lesson identifier is read from a shared link.
function openLearningLink(){
  const path=/^#(subject|studio)\/([a-z0-9-]+)$/.exec(location.hash);
  if(!path)return;
  const [,kind,key]=path;
  if(kind==='subject'&&studioPacks.some(s=>s.subject===key))studios.handle({studioSub:key});
  if(kind==='studio'&&studioPacks.some(s=>s.id===key))studios.handle({lab:key});
  try{history.replaceState(null,'',location.pathname+location.search);}catch{}
}
window.addEventListener('hashchange',openLearningLink);
openLearningLink();
