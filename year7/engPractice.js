// Reuse the deterministic maths engine inside the same pupil, navigation and
// lesson view as all other subjects. A round is a small set of related tasks.
// The five-answer project meter persists across rounds and challenges.
const {engPracticePanel,engStart,engResume}=(()=>{
 const engine=modules.engine, projects=modules.projects.projects;
 const units=[...modules['units-a'].unitsA,...modules['units-b'].unitsB];
 const size=engine.TASKS_PER_STAGE, max=size*engine.PROJECT_STAGES;
 const unitFor=id=>units.find(u=>'eng'+u.id===id);
 const projectFor=u=>projects.find(p=>p.unitId===u.id);
 const credit=p=>engine.projectCredits(state.engineering,p.id);
 const nextStage=p=>Math.min(p.stages.length-1,Math.floor(credit(p)/size));
 const remaining=p=>size-credit(p)%size;
 const stageName=p=>p.stages[nextStage(p)].name;
 const taskCount=n=>n+(n===1?' task':' tasks');
 const evidence=r=>r.independent+' independent · '+r.assisted+' with help';

 function panel(id){
  const u=unitFor(id);
  if(!u)return '';
  const p=projectFor(u), s=state.engineering.session, stats=engine.unitProgress(state.engineering,u);
  const paused=s&&!s.done&&s.unitId===u.id;
  const start=(mode,text,cls='btn',skill=null)=>'<button class="'+cls+'" data-eng-start="'+id+'" data-eng-mode="'+mode+'"'+
    (skill===null?'':' data-eng-skill="'+skill+'"')+'>'+esc(text)+icon('next')+'</button>';
  const skills=u.skills.map((skill,i)=>'<li><div><b>'+esc(skill.name)+'</b><span class="fineprint">'+evidence(stats.skills[i])+'</span></div>'+
   start('practice','Practise','textbtn',i)+'</li>').join('');
  return '<section class="ep-panel panel"><h2>Practise and build</h2>'+
   (paused?'<button class="btn primary ep-resume" data-eng-resume>Continue '+(s.mode==='challenge'?'challenge':'practice')+' · '+(s.index+1)+' of '+s.items.length+icon('next')+'</button>':'')+
   '<p class="fineprint">'+(credit(p)<max?'Each correct answer brings you closer to '+esc(stageName(p))+'. You can use a hint and still earn it.':'All four stages earned. Choose a skill or try a fresh challenge.')+'</p>'+
   '<div class="button-line">'+(credit(p)<max?start('mission','Build · '+taskCount(remaining(p)),paused?'btn':'btn primary'):'')+
   start('practice','Mixed practice · 3')+start('challenge','Challenge · 3 steps')+'</div>'+
   '<details><summary>Pick a skill · '+stats.mastered+' of '+stats.total+' secure</summary>'+
   '<p class="fineprint">Practise one skill for three questions. Two correct answers without help mark it as secure.</p>'+
   '<ul>'+skills+'</ul><p class="fineprint">Completed challenges · '+evidence(stats.challenge)+'</p></details></section>';
 }

 function start(id,mode='mission',skill=null){
  const u=unitFor(id);
  if(!u)return;
  const E=state.engineering, s=E.session, p=projectFor(u);
  const target=skill!==null&&skill!==undefined&&skill!==''&&u.skills[Number(skill)]?Number(skill):null;
  const kind=mode==='challenge'?'challenge':'practice';
  const launch=()=>{
   state.current=id;state.featured=null;
   engine.startSession(E,u,kind,mode==='mission'?remaining(p):3,target,p.id);
   save();resume();
  };
  if(!s||s.done)return launch();
  if(s.unitId===u.id&&s.mode===kind&&s.projectId===p.id&&(s.focusSkill??null)===target)return resume();
  // The engine permits one active set. Never silently replace a paused draft.
  showDialog('Keep going or switch?', '<p>You have a saved '+(s.mode==='challenge'?'challenge':'practice round')+' in '+esc(unitFor('eng'+s.unitId).short)+'. Switching keeps your earned progress but closes that round and clears its draft answer.</p>'+
   '<div class="button-line"><button id="ep-stay" class="btn primary">Continue saved round</button><button id="ep-switch" class="btn">Switch activity</button></div>');
  byId('ep-stay').onclick=()=>{modal.close();resume();};
  byId('ep-switch').onclick=()=>{modal.close();launch();};
 }

 function projectMeter(p){
  const n=credit(p),all=n>=max,count=all?size:n%size;
  return '<div class="ep-meter"><div><b>'+esc(p.name)+'</b><p class="fineprint">'+
   (all?'All four stages earned':esc(stageName(p))+' · '+count+' of '+size+' correct')+'</p></div>'+
   '<div class="ep-beads" aria-hidden="true">'+Array.from({length:size},(_,i)=>'<span class="'+(i<count?'ep-lit':'')+'"></span>').join('')+'</div></div>';
 }

 function placeTable(guide,expanded){
  if(!guide)return '';
  const attr=c=>c.selected?' class="ep-chosen"':'';
  return '<figure class="ep-place"><table aria-label="Place value of '+esc(guide.numeral)+'"><thead><tr>'+
   guide.cells.map(c=>'<th scope="col"'+attr(c)+'>'+esc(c.label)+(c.selected?' ◆':'')+'</th>').join('')+'</tr></thead><tbody><tr>'+
   guide.cells.map(c=>'<td'+attr(c)+'>'+c.digit+'</td>').join('')+'</tr></tbody></table>'+
   (expanded?'<figcaption>'+esc(guide.breakdown)+'</figcaption>':'')+'</figure>';
 }

 function answerField(q,s){
  const numeric=q.kind==='number'||!q.kind;
  const help=numeric?'Enter a number or a fraction.':q.kind==='pair'?'Enter x first, then a comma and y.':q.kind==='expression'?'Use x for the variable and ^ for powers.':'Type your answer.';
  const keys=numeric?[['−','minus'],['/','fraction bar']]:q.kind==='expression'?[['−','minus'],['x','x'],['^','power']]:[];
  return '<form id="ep-form"><label for="ep-answer"><b>Your answer'+(q.unitLabel?' ('+esc(q.unitLabel)+')':'')+'</b></label>'+
   '<div class="ep-input"><input id="ep-answer" class="line-input" type="text" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="'+
   (numeric?'decimal':'text')+'" aria-describedby="ep-help ep-reply" enterkeyhint="done" value="'+esc(s.draft)+'">'+
   keys.map(([symbol,name])=>'<button type="button" class="btn soft" data-ep-key="'+symbol+'" aria-label="Insert '+name+'">'+symbol+'</button>').join('')+
   '<button class="btn primary" type="submit">Check answer</button></div><p class="fineprint" id="ep-help">'+help+'</p></form>';
 }

 function resume(){
  const E=state.engineering,s=E.session;
  if(!s)return subjectPage('mathematics');
  const id='eng'+s.unitId,u=unitFor(id),p=projects.find(x=>x.id===s.projectId);
  if(s.done)return engUnit(id);
  rememberActivity(id,'build');save();
  const projectId='eng'+p.unitId, challenge=s.mode==='challenge'?u.challenge(s.seed):null;
  const skill=challenge?null:u.skills[s.items[s.index].skill];
  const title=challenge?challenge.title:skill.name;
  const q=engine.currentQuestion(E,u), guide=modules['place-support'].placeSupport(q);
  const last=s.index===s.items.length-1;
  const previous=challenge&&s.index?'<div class="ep-previous">Earlier results · '+challenge.steps.slice(0,s.index).map((step,i)=>'<span>Step '+(i+1)+' · '+esc(step.answer)+' '+esc(step.unitLabel||'')+'</span>').join(' ')+'</div>':'';
  transition('topic','<div class="narrow"><div class="actionbar"><button id="ep-back" class="back">'+icon('back')+esc(u.short)+'</button>'+
   '<button class="textbtn" id="ep-pause">'+icon('pause')+'Pause</button></div>'+
   '<section class="lesson panel arrive ep-task"><div class="eyebrow">Mathematics · '+(challenge?'Challenge':'Practice')+' · '+(s.index+1)+' of '+s.items.length+'</div>'+
   '<h1>'+esc(title)+'</h1>'+(challenge?'<div class="ep-context">'+esc(challenge.context)+previous+'</div>':'')+
   '<p class="lead">'+esc(q.prompt)+'</p><div id="ep-chart">'+placeTable(guide,s.assisted)+'</div>'+
   '<div id="ep-active">'+(s.solved?'':answerField(q,s))+'</div>'+
   '<div id="ep-reply" role="status" aria-live="polite"></div><div id="ep-actions"></div><div id="ep-progress">'+projectMeter(p)+'</div>'+
   '</section>'+localNote()+'</div>',title);
  byId('ep-back').onclick=()=>engUnit(id);
  byId('ep-pause').onclick=()=>{
   save();showDialog('Pause here','<p>'+esc(statusText())+'.</p><p class="lead">Next time, continue '+esc(title)+' at step '+(s.index+1)+'.</p>'+
    '<div class="button-line"><button class="btn primary" id="ep-resume">Resume</button><button class="btn" id="ep-home">Go to Today</button></div>');
   byId('ep-resume').onclick=()=>modal.close();
   byId('ep-home').onclick=()=>{modal.close();home();};
  };

  const reply=byId('ep-reply'),actions=byId('ep-actions');
  function expand(){if(guide)byId('ep-chart').innerHTML=placeTable(guide,true);}
  function result(){
   const stage=s.unlockedStage, revealed=s.outcome==='revealed';
   const headline=revealed?'Worked solution':s.outcome==='legacy'?'Step recorded':s.attempts>1?'You corrected it':'Correct';
   const label=stage?'See '+p.stages[stage-1].name:!last?(challenge?'Next step':'Next question'):challenge?'Review challenge':'Review round';
   byId('ep-active').innerHTML='';
   reply.innerHTML='<div class="feedback '+(revealed?'clue':'good')+'"><b>'+headline+' · '+esc(s.answer)+' '+esc(q.unitLabel||'')+'</b>'+
    esc(q.solution)+(revealed?'<p>This example counts as practice. Answer the next task yourself to build your project.</p>':'')+'</div>';
   if(s.assisted)expand();
   byId('ep-progress').innerHTML=projectMeter(p);
   actions.innerHTML=(stage?'<p class="ep-earned">'+icon('tick')+'Stage '+stage+' of 4 earned</p>':'')+
    '<div class="button-line"><button class="btn primary" id="ep-next">'+esc(label)+icon('next')+'</button>'+
    (stage&&!last?'<button class="btn" id="ep-skip">Next '+(challenge?'step':'question')+'</button>':'')+'</div>';
   const advance=see=>{
    engine.nextQuestion(E);save();
    if(see)engGallery(projectId,stage);
    else if(!s.done)resume();
    else summary(u,p,id,s);
   };
   byId('ep-next').onclick=()=>advance(!!stage);
   if(byId('ep-skip'))byId('ep-skip').onclick=()=>advance(false);
   byId('ep-next').focus();
  }
  if(s.solved){result();return;}
  const input=byId('ep-answer');
  input.oninput=()=>{s.draft=input.value;input.removeAttribute('aria-invalid');save();};
  main.querySelectorAll('[data-ep-key]').forEach(k=>k.onclick=()=>{
   if(input.value.length<200){
    input.setRangeText(k.dataset.epKey,input.selectionStart,input.selectionEnd,'end');
    input.oninput();
   }
   input.focus();
  });
  byId('ep-form').onsubmit=e=>{
   e.preventDefault();
   if(s.solved)return;
   const checked=engine.submitAnswer(E,u,input.value);
   save();
   if(checked.correct){result();return;}
   if(checked.valid)expand();
   reply.innerHTML='<div class="feedback"><b>'+(checked.valid?'Try again':'Check the format')+'</b>'+esc(checked.message)+'</div>';
   input.setAttribute('aria-invalid','true');input.focus();input.select();
  };
  actions.innerHTML='<div class="button-line"><button class="textbtn" id="ep-hint">'+icon('idea')+'Show hint</button>'+
   '<button class="textbtn" id="ep-reveal">Show worked solution</button></div>';
  byId('ep-hint').onclick=()=>{
   engine.markHint(E);expand();save();
   reply.innerHTML='<div class="clue"><b>Hint</b>'+esc(q.hint)+(skill?'<p>'+esc(skill.explore)+'</p>':'')+'</div>';
  };
  byId('ep-reveal').onclick=()=>{
   engine.revealSolution(E,u);save();result();
  };
 }

 function summary(u,p,id,s){
  const stats=engine.unitProgress(state.engineering,u),challenge=s.mode==='challenge';
  const projectId='eng'+p.unitId;
  const description=challenge?
   (s.challengeAssisted?'You completed the steps with help. Try again with new numbers when you’re ready.':'You solved all the steps independently.'):
   stats.mastered+' of '+stats.total+' skills secure. Two independent answers secure each skill.';
  transition('topic','<div class="reading panel summary arrive"><div class="eyebrow">Mathematics · '+esc(u.short)+'</div><h1>'+
   (challenge?'Challenge complete':'Practice round complete')+'</h1><p>'+esc(description)+'</p>'+projectMeter(p)+
   '<div class="button-line"><button class="btn primary" id="ep-more">'+(challenge?'Practise more':'Another round')+icon('next')+'</button>'+
   '<button class="btn" id="ep-fair">Make an exhibit</button><button class="textbtn" id="ep-return">Back to '+esc(u.short)+'</button></div></div>'+localNote(),'Progress');
  byId('ep-return').onclick=()=>engUnit(id);
  byId('ep-fair').onclick=()=>openProject(projectId);
  byId('ep-more').onclick=()=>{
   const E=state.engineering;
   if(challenge)return start(id,'practice');
   // Carry the next adaptive retry over a round boundary. Keep a mixed
   // round at three items, stopping sooner when a stage is close.
   const old=E.settings.pace;
   E.settings.pace=credit(p)>=max?3:Math.min(3,remaining(p));
   try{engine.startNextPracticeSet(E,u);}finally{E.settings.pace=old;}
   save();resume();
  };
 }
 return {engPracticePanel:panel,engStart:start,engResume:resume};
})();
