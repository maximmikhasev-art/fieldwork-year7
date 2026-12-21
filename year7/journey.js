// One learning path for every project. Activities supply the subject-specific
// models, tasks and exhibits. Navigation, sequencing and evidence live here.
const pathway = [
 {name:'Explore',action:'study',key:'explore'},
 {name:'Practise',action:'sequence',key:'practice'},
 {name:'Create',action:'play',key:'create'},
 {name:'Review',action:'quiz',key:'review'}
];
const pathsById=new Map(ids.map(id=>{
 const puzzles=sequenceBank[id];
 if(!missions[id]||puzzles?.length!==2||puzzles.some(p=>new Set(p[1]).size!==3)||checkBank(id).length!==6)
   throw Error('Incomplete path '+id);
 return [id,{id,group:parentOf(id),topic:subjects[id],project:missions[id],puzzles}];
}));
const engineeringUnits=[...modules['units-a'].unitsA,...modules['units-b'].unitsB];
const engineeringProjects=modules.projects.projects;
const projectForPath=id=>engineeringProjects.find(p=>'eng'+p.unitId===id);
const engCredits=id=>modules.engine.projectCredits(state.engineering,projectForPath(id).id);
const cleanEngineering=raw=>modules.engine.importProgress(JSON.stringify(raw),engineeringUnits);
const engUnit=id=>learningPath(id);
function cleanJourney(raw){
 const result={id:'',part:'',tiles:{},practice:{},best:{}};
 if(ids.includes(raw?.id)&&[...pathway.map(s=>s.key),'build','path'].includes(raw.part)){
  result.id=raw.id;result.part=raw.part;
 }
 for(const id of ids){
   const best=raw?.best?.[id];if(Number.isInteger(best)&&best>0&&best<=3)result.best[id]=best;
   const n=raw?.practice?.[id];
   if(Number.isSafeInteger(n)&&n>0)result.practice[id]=Math.min(100000,n);
   const t=raw?.tiles?.[id];
   const valid=(v,max)=>Array.isArray(v)&&v.length<=max&&new Set(v).size===v.length&&v.every(x=>[0,1,2].includes(x));
   if(t&&valid(t.order,3)&&t.order.length===3&&valid(t.picks,3)&&[0,1].includes(t.index))
    result.tiles[id]={index:t.index,order:t.order,picks:t.picks,help:!!t.help,won:!!t.won&&t.picks.join()==='0,1,2'};
 }
 return result;
}
function rememberActivity(id,part){
 if(!pathsById.has(id))return;
 state.journey.id=id;state.journey.part=part;
 state.featured=null;
}
function pathFlags(id){
 return [!!state.completed[id],!!state.journey.practice[id],!!made(id),historyOf(id).some(r=>r.ok)];
}
function pathCount(id){return pathFlags(id).filter(Boolean).length;}
function nextPart(id){return pathway[pathFlags(id).indexOf(false)]||null;}
function pathDots(id){
 return '<span class="journey-dots" aria-label="'+pathCount(id)+' of 4 steps complete">'+pathFlags(id).map(on=>'<i class="'+(on?'filled':'')+'"></i>').join('')+'</span>';
}
function pathReturn(id,txt){
 return '<button class="textbtn" data-path="'+id+'">'+esc(txt||'My learning path')+icon('next')+'</button>';
}
function pathNext(id){
 const next=nextPart(id);
 return starLine(id)+'<div class="journey-next">'+(next?
   '<button class="btn primary" data-'+next.action+'="'+id+'">'+esc('Next · '+next.name)+icon('next')+'</button>':
   stamp(id))+pathReturn(id)+'</div>';
}
function groupCard(g){
 const n=g.items.filter(id=>pathCount(id)===4).length;
 const last=g.items.includes(state.journey.id)?state.journey.id:null;
 const note=n?n+' of '+g.items.length+' paths complete':last?'Continue your path':cardsIn(g.id).length+' topics · '+g.items.length+' paths';
 return '<button class="s-card" data-subject="'+g.id+'"><img alt="" src="'+term.cover(g)+'"><span class="s-content"><strong>'+(g.id==='ict'?'Computing · ICT':groupTitle(g))+'</strong><span class="st-feature">'+esc(g.id==='ict'?'Excel & Google Sheets':studios.skills[g.id])+'</span><span>'+esc(note)+'</span></span>'+icon('next')+'</button>';
}
// Keep a single prominent return action. Recommendations rotate by subject on
// a new school day, stay stable within that day and never reset saved work.
function spotlight(){
 const j=state.journey;
 const g=catalogue[Math.floor(Date.parse(schoolDay())/86400000)%catalogue.length];
 const cover=g.items.find(t=>t===g.image)||g.items[0];
 const featured=state.featured;
 const id=featured||j.id||([cover,...g.items].find(t=>pathCount(t)<4)||cover);
 const {topic,project,group}=pathsById.get(id),next=nextPart(id);
 let title=topic.hook,line=topic.summary,button='Open learning path',action='data-path="'+id+'"';
 let label='Try today',extra='<button class="textbtn fp-guide" data-play="'+id+'">Play project</button>';
 if(!featured&&j.id){
   label='Continue';
   const w=progress(id);
   if(j.part==='explore'&&w&&!w.passed){
     line=labelForStage(id,w);
     button='Continue exploring';action='data-study="'+id+'"';
   }else if(j.part==='create'&&fairData().drafts[id]){
     title=project.title;line=project.description;action='data-play="'+id+'"';button='Resume my project';
   }else if(j.part==='practice'&&j.tiles[id]){
     button='Continue puzzle';action='data-sequence="'+id+'"';line='Put the three pieces in order. Your moves are saved.';
   }else if(j.part==='review'&&state.quiz?.id===id){
     button='Continue review';action='data-quiz="'+id+'"';line='Your question and choices are saved.';
   }else if(j.part==='build'&&state.engineering.session&&!state.engineering.session.done){
     const s=state.engineering.session;
     line=projectForPath(id).name+' · Question '+(s.index+1)+' of '+s.items.length;
     button='Continue building';action='data-eng-resume';
   }else if(next){
     line=pathCount(id)+' of 4 steps complete · '+topic.skill;
     button='Continue · '+next.name;action='data-'+next.action+'="'+id+'"';
   }else{
     label='Path complete';line='Return to your exhibit or try a new version.';button='See my work';action='data-exhibit="'+id+'"';
   }
   extra='<button class="textbtn fp-guide" data-path="'+id+'">All steps</button>';
 }
 return '<section class="banner hub-hero arrive"><img class="backdrop" alt="" src="'+art[id]+'"><div class="hero-copy"><div class="eyebrow">'+icon('sun')+esc(label)+' · '+esc(group.name)+'</div><h1>'+esc(title)+'</h1><p>'+esc(line)+'</p><div class="button-line"><button class="btn yellow" '+action+'>'+esc(button)+icon('next')+'</button>'+extra+'</div></div></section>';
}
function labelForStage(id,w){
 return 'Step '+(w.step+1)+' of 3 · '+lessons[id].steps[w.step].title;
}
function home(focus=true){
 const test=upcoming()[0];
 const dates=test?'<button class="textbtn" data-prep="'+parentOf(test).id+'">'+icon('calendar')+esc(subjects[test].skill)+' · '+formatDate(state.tests[test])+'</button>':'';
 const ongoing=!!(state.featured||state.journey.id);
 transition('today',(ongoing?spotlight():'')+studios.home(ongoing)+pickedSummary('today')+dates+
  '<div class="gridhead"><h2>My subjects</h2><div class="sc-nav">'+cardButton('all','All topics','textbtn')+'</div></div>'+
  '<div class="shelf">'+catalogue.map(groupCard).join('')+studios.extras()+studios.shelf()+'</div>'+studios.beyond(ongoing)+localNote(),'Today',focus);
 studios.attachSearch();
 const previous=state.featured;
 byId('mix').onclick=()=>{
  const others=ids.filter(i=>i!==previous&&i!==state.journey.id);
  state.featured=others[Math.floor(Math.random()*others.length)];
  home();
 };
 if(previous)state.featured=null;
}
// A subject is an open index. Jump buttons only scroll, never filter or hide.
function subjectPage(subject,restore=null){
 const g=bySubject(subject),topics=cardsIn(subject);
 const strands=[...new Set(topics.map(t=>t.strand))];
 const active=id=>!!(progress(id)||fairData().drafts[id]||state.journey.tiles[id]||state.quiz?.id===id||
   (state.engineering.session&&!state.engineering.session.done&&id==='eng'+state.engineering.session.unitId));
 const recent=state.journey.id;
 const underway=id=>active(id)||pathCount(id)>0&&pathCount(id)<4;
 const next=(g.items.includes(recent)&&underway(recent)?recent:g.items.find(underway))||g.items.find(id=>!pathCount(id));
 const rows=g.items.map((id,i)=>{
  const {topic,project}=pathsById.get(id);
  const status=active(id)?'In progress':pathCount(id)===4?'Complete':pathCount(id)?pathCount(id)+' of 4 steps':'';
  return '<button class="map-path" data-path="'+id+'"><span class="map-index">'+(pathCount(id)===4?icon('tick'):i+1)+'</span><span><b>'+esc(topic.skill)+'</b><small>'+esc(project.title)+'</small>'+(status?'<em>'+status+'</em>':'')+(pathStars(id)?starLine(id):'')+'</span>'+icon('next')+'</button>';
 }).join('');
 const blocks=strands.map((strand,i)=>{
  const cards=topics.filter(t=>t.strand===strand).map(t=>{
    const item=topicState(t);
    const note=[item.status?'★':item.first?'✓ First step':'',item.pin?'On test list':'',item.status==='retry'?'Try again':item.status==='secure'?'Practised':item.answer?'Started':t.guided?'With teacher':''].filter(Boolean).join(' · ');
    return '<button class="map-topic" data-topic="'+t.id+'"><span>'+esc(t.title)+(note?'<small>'+note+'</small>':'')+'</span>'+icon('next')+'</button>';
  }).join('');
  return '<section class="map-group"><h3 id="area-'+i+'" tabindex="-1">'+esc(strand)+areaLine(topics.find(t=>t.strand===strand))+'</h3>'+cards+'<button class="map-back" data-jump="map-topics">↑ Topic areas</button></section>';
 }).join('');
 const jump=(target,title)=>'<button data-jump="'+target+'">'+esc(title)+'</button>';
 const pick=next?'<button class="btn primary" id="map-start">'+(underway(next)?'Continue':'Guided path')+' · '+esc(subjects[next].skill)+icon('next')+'</button>':'<button class="btn primary" data-fair-group="'+subject+'">See my projects</button>';
 transition('subject','<div class="subject-map"><div class="actionbar"><button class="back" data-go="today">'+icon('back')+'All subjects</button><button class="textbtn" data-prep="'+subject+'">'+icon('revise')+'Test prep</button></div>'+
  '<section class="subject-heading map-head"><div><h1 id="map-title" tabindex="-1">'+(g.id==='ict'?'Computing · ICT':groupTitle(g))+'</h1>'+studios.primary(g.id)+'</div><img src="'+term.cover(g)+'" alt=""></section>'+
  '<div class="map-links" aria-label="Jump to a section">'+jump('st-subtitle',subject==='arabic'?'Language practice':'Term 1')+jump('map-paths','Learning paths')+jump('map-topics','All '+topics.length+' topics')+'</div>'+
  studios.list(g.id)+'<div class="map-columns"><section class="map-paths"><h2 id="map-paths" tabindex="-1">Learning paths ('+g.items.length+')</h2><p>Explore topics beyond this term.</p>'+pick+rows+
  '<button class="textbtn" data-fair-group="'+subject+'">'+icon('fair')+'My exhibits</button></section>'+
  '<section class="map-topics"><h2 id="map-topics" tabindex="-1">All topics ('+topics.length+')</h2><p>Choose a short task or jump to an area.</p>'+
  '<div class="map-links">'+strands.map((s,i)=>jump('area-'+i,s)).join('')+'</div>'+blocks+
  '<div class="journey-tools">'+cardButton(subject,'Search and filter','textbtn')+(sciGroups.includes(subject)?cardButton('combined','Combine all three sciences','textbtn'):'')+'</div></section></div>'+
  '<section id="discover" aria-label="Try an experiment"></section>'+expedition.subjectLink(subject)+'<div class="map-up">'+jump('map-title','↑ Back to top')+'</div>'+localNote()+'</div>',g.name);
 discovery.mount(subject);
 const focusAt=(el,y)=>{
  el.focus({preventScroll:true});
  if(y!==undefined)window.scrollTo(0,y);else el.scrollIntoView({block:'start'});
 };
 main.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>focusAt(byId(b.dataset.jump)));
 main.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.topic;
  topicCard(id,{queue:[id],index:0,back:{subject,fromMap:true,y:scrollY}});
 });
 if(next)byId('map-start').onclick=()=>{
  if(!underway(next))return openTopic(next);
  const j=state.journey;
  if(next===j.id&&active(next)){
   if(j.part==='explore'&&progress(next))return openTopic(next);
   if(j.part==='create'&&fairData().drafts[next])return openProject(next);
   if(j.part==='practice'&&j.tiles[next])return sequenceGame(next);
   if(j.part==='review'&&state.quiz?.id===next)return quiz(next);
   if(j.part==='build'&&next==='eng'+state.engineering.session?.unitId)return engResume();
  }
  learningPath(next);
 };
 if(restore){
  const row=[...main.querySelectorAll('[data-topic]')].find(b=>b.dataset.topic===restore.id);
  if(row)focusAt(row,restore.y);
 }
}
function learningPath(id){
 const {topic:t,group:g,project:m}=pathsById.get(id);
 state.current=id;
 if(state.journey.id!==id)rememberActivity(id,'path');
 save();
 const done=pathFlags(id),worked=workedTopic.get(id);
 const descriptions=[t.skill,'Solve two three-piece puzzles',m.title,'Try a question without clues'];
 const buttons=pathway.map(({name,action},i)=>{
   const current=done.indexOf(false)===i;
   return '<button data-'+action+'="'+id+'" class="jr-step '+(current?'jr-next':'')+'"><span class="jr-num '+(done[i]?'jr-earned':'')+'">'+(done[i]?icon('tick')+'<span class="jr-sr">Completed</span>':i+1)+'</span><span><b>'+name+'</b><small>'+esc(descriptions[i])+'</small></span>'+icon('next')+'</button>';
 }).join('');
 transition('topic','<div class="narrow"><div class="actionbar"><button class="back" data-subject="'+g.id+'">'+icon('back')+esc(g.name)+'</button><button class="textbtn" data-prep="'+g.id+'">Test prep</button></div>'+
  '<section class="subject-heading arrive path-head"><div><div class="eyebrow">'+esc(g.name)+' · '+pathCount(id)+' of 4 complete</div><h1>'+esc(t.hook)+'</h1><p>'+esc(t.summary)+'</p></div><img alt="" src="'+art[id]+'"></section>'+
  starLine(id)+'<p class="fineprint">3 exploration stars · 2 puzzles · 1 project · 6 different review questions</p><div class="jr-steps">'+buttons+'</div>'+(done.every(Boolean)?stamp(id):'')+
  '<section class="jr-reading"><div><div class="eyebrow">'+icon('idea')+'Worked example</div><h3>'+esc(worked.title)+'</h3></div><button class="btn soft" data-reopen="'+worked.id+'">Try it'+icon('next')+'</button></section>'+
  (projectForPath(id)?engPracticePanel(id)+projectAlbum(id):'')+
  '<div class="journey-tools">'+cardButton(g.id,'More topics','textbtn')+'<button class="textbtn" data-go="journal">'+icon('journal')+'My journal</button></div>'+localNote()+'</div>',t.hook);
}
function shuffledTiles(){
 const order=[[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0]];
 return order[Math.floor(Math.random()*order.length)];
}
function sequenceGame(id){
 const j=state.journey,{group:g,topic:t,puzzles}=pathsById.get(id);
 state.current=id;rememberActivity(id,'practice');
 const round=index=>({index,picks:[],order:shuffledTiles(),help:false,won:false});
 const s=j.tiles[id]??=round(0);
 const [prompt,tiles,why]=puzzles[s.index];
 save();
 transition('topic','<div class="narrow"><div class="actionbar"><button class="back" data-path="'+id+'">'+icon('back')+'My learning path</button><button class="textbtn" data-go="today">'+icon('pause')+'Pause</button></div>'+
  '<section class="panel arrive"><div class="eyebrow">'+esc(g.name)+' · Practise · '+(s.index+1)+' of 2</div><h1 class="jr-question">'+esc(prompt)+'</h1>'+
  '<p class="lead">Choose the pieces in order. Tap a chosen piece to move it back.</p><div id="jr-board"></div><div id="jr-feedback" role="status"></div><div class="button-line" id="jr-actions"></div></section>'+localNote()+'</div>',t.skill);
 const board=byId('jr-board'),note=byId('jr-feedback'),actions=byId('jr-actions');
 function draw(){
  const piece=(n,k)=>'<button class="jr-piece" data-piece="'+n+'" aria-pressed="'+(k>=0)+'" '+(s.won?'disabled':'')+'><b>'+(k<0?'+':k+1)+'</b><span>'+esc(tiles[n])+'</span></button>';
  board.innerHTML='<div class="jr-solution">'+[0,1,2].map(k=>s.picks.length>k?piece(s.picks[k],k):'<div class="jr-slot">'+(k+1)+'</div>').join('')+'</div><div class="jr-pool">'+s.order.filter(n=>!s.picks.includes(n)).map(n=>piece(n,-1)).join('')+'</div>';
  note.innerHTML=s.won?'<div class="feedback good"><b>That order works.</b>'+esc(why)+'<br>'+starLine(id)+'</div>':s.help?'<div class="feedback"><b>Start here</b>'+esc(tiles[0])+'</div>':'';
  actions.innerHTML=s.won?'<button class="btn primary" id="jr-next">'+(s.index?'Save practice star':'Next puzzle')+icon('next')+'</button>':
   '<button class="btn primary" id="jr-check" '+(s.picks.length===3?'':'disabled')+'>Check order</button><button class="textbtn" id="jr-clue">Show first piece</button>';
  if(s.won){
    byId('jr-next').onclick=()=>{
     if(!s.index){j.tiles[id]=round(1);return sequenceGame(id);}
     delete j.tiles[id];j.practice[id]=(j.practice[id]||0)+1;
     logRound([]);fairData().pick=g.id;save();
     transition('topic','<div class="narrow"><section class="panel"><div class="eyebrow">Practice saved · '+esc(g.name)+'</div><h1>'+esc(t.skill)+'</h1>'+roundPrize()+pathNext(id)+'</section></div>','Practice saved');
    };
  }else{
    byId('jr-clue').onclick=()=>{s.help=true;save();draw();byId('jr-clue').focus();};
    byId('jr-check').onclick=()=>{
     const first=s.picks.findIndex((v,i)=>v!==i);
     if(first<0){s.won=true;save();draw();byId('jr-next').focus();}
     else {
      note.innerHTML='<div class="feedback"><b>'+(first?'The first piece fits. ':'')+'Try changing position '+(first+1)+'.</b>Tap the piece to return it to the choices, then pick again.</div>';
      board.querySelectorAll('.jr-solution button')[first].focus();
     }
    };
  }
 }
 board.onclick=e=>{
  const b=e.target.closest('button');if(!b||s.won)return;
  const n=Number(b.dataset.piece);
  s.picks=s.picks.includes(n)?s.picks.filter(v=>v!==n):[...s.picks,n];save();draw();
  (board.querySelector('.jr-pool button')||byId('jr-check')).focus();
 };
 draw();
}

// Illustration pages are project rewards. They never navigate to another app.
function projectAlbum(id){
 const p=projectForPath(id),n=Math.floor(engCredits(id)/5);
 return '<div class="jr-album"><button class="textbtn" data-album="'+id+'">'+icon('journal')+esc(p.name)+' · '+Math.min(n,4)+' of 4 stages'+icon('next')+'</button></div>';
}
function engGallery(id,stage=0){
 const p=projectForPath(id);
 if(!p)return;
 const credits=engCredits(id),unlocked=Math.min(4,Math.floor(credits/5));
 const n=Number.isInteger(stage)&&stage>=0&&stage<=unlocked?stage:0;
 const drawing=modules['project-art'].getProjectArt(p.id,n);
 const title=n?p.stages[n-1].name:p.name;
 transition('topic','<div class="narrow"><div class="actionbar"><button class="back" data-path="'+id+'">'+icon('back')+'My learning path</button><button class="textbtn" data-go="journal">My journal</button></div>'+
 '<section class="panel"><div class="eyebrow">Mathematics · '+unlocked+' of 4 stages earned</div><h1 class="jr-question">'+esc(title)+'</h1>'+
 '<div class="jr-gallery">'+['Design',...p.stages.map(x=>x.name)].map((s,i)=>'<button class="btn '+(n===i?'primary':'soft')+'" '+(i>unlocked?'disabled':'')+' data-album="'+id+'" data-stage="'+i+'" aria-pressed="'+(i===n)+'">'+esc(s)+(i>unlocked?' · '+(i*5-credits)+' to go':'')+'</button>').join('')+'</div>'+
 '<div id="jr-film" class="'+(motionEnabled()?'is-playing':'')+'">'+drawing+'</div>'+
 '<p class="lead">'+esc(n?p.stages[n-1].result:p.description)+'</p>'+
 '<div class="button-line">'+(n>1?'<button class="btn" id="jr-replay">'+(motionEnabled()?'Replay':'Play once')+'</button>':'')+
 (unlocked<4?'<button class="btn primary" data-eng-start="'+id+'" data-eng-mode="mission">Build next stage · '+(5-credits%5)+' to go</button>':'')+
 '<button class="btn soft" data-play="'+id+'">'+esc(missions[id].title)+icon('next')+'</button></div></section>'+localNote()+'</div>',title);
 const replay=byId('jr-replay');
 if(replay){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)replay.hidden=true;
  replay.onclick=()=>{
   const film=byId('jr-film');
   if(!motionEnabled()){openSettings();return;}
   film.classList.remove('is-playing');void film.offsetWidth;film.classList.add('is-playing');
  };
  const label=()=>replay.textContent=motionEnabled()?'Replay':'Motion settings';label();
  modal.addEventListener('close',label);cleanup=()=>modal.removeEventListener('close',label);
 }
}
function journeyRecord(){
 const active=ids.filter(id=>pathCount(id)||state.journey.tiles[id]||state.work[id]||fairData().drafts[id]);
 const albums=ids.filter(id=>projectForPath(id)&&engCredits(id)>0);
 const session=state.engineering.session;
 if(!active.length&&!albums.length&&!session)return '';
 return '<section class="panel jr-journal"><h2>My learning paths</h2>'+
 (session&&!session.done?'<button class="textbtn" data-eng-resume>Resume '+esc(projectForPath('eng'+session.unitId).name)+icon('next')+'</button>':'')+
 active.map(id=>'<button class="jr-record" data-path="'+id+'"><span>'+esc(subjects[id].name)+' · '+esc(subjects[id].skill)+'</span>'+pathDots(id)+icon('next')+'</button>').join('')+
 (albums.length?'<h3>Project drawings and trials</h3>'+albums.map(projectAlbum).join(''):'')+'</section>';
}

// A path stamp recognises a complete experience, including an independent
// question. Keep the check record separate from this participation award.
function stamp(id){
 const g=parentOf(id);
 return '<div class="jr-stamp">'+emblem(g.id)+'<span><b>Path complete · '+esc(g.name)+'</b><span>'+esc(subjects[id].skill)+'</span></span><button class="textbtn" data-exhibit="'+id+'">My exhibit '+icon('next')+'</button></div>';
}
function stampBook(){
 const finished=ids.filter(id=>pathCount(id)===4);
 if(!finished.length)return '';
 return '<section class="stamp-book"><h2>My path stamps</h2><p>One stamp for exploring, practising, creating and answering a review question correctly.</p><div class="stamp-grid">'+finished.map(id=>'<button class="stamp-card" data-path="'+id+'"><img alt="" src="'+art[id]+'">'+emblem(parentOf(id).id)+'<span>'+esc(subjects[id].skill)+'</span></button>').join('')+'</div></section>';
}

// Derive awards from evidence rather than a balance of spendable points.
// One mark per distinct task. Using a clue or returning later cannot remove it.
function pathStars(id){
 const j=state.journey,w=progress(id),s=j.tiles[id];
 const explore=state.completed[id]?3:Math.max(j.best[id]||0,w?w.step+Number(w.passed):0);
 const puzzles=j.practice[id]?2:s?s.index+Number(s.won):0;
 return explore+puzzles+Number(!!made(id))+new Set(historyOf(id).filter(x=>x.ok).map(x=>x.index)).size;
}
function starLine(id){
 const n=pathStars(id);
 return '<div class="fw-stars"><span aria-hidden="true">★</span> '+n+' of 12 path stars</div>';
}
function areaAward(t){
 const rows=cardsIn(t.subject).filter(x=>x.strand===t.strand);
 const n=rows.filter(x=>topicState(x).status).length;
 return {n,total:rows.length,earned:n===rows.length};
}
function areaLine(t){
 const {n,total,earned}=areaAward(t);
 return '<span class="fw-area">'+(earned?'★ Area badge earned':n+' of '+total+' topic stars')+'</span>';
}
function topicReward(t){
 const {n,total,earned}=areaAward(t),item=topicState(t);
 const message=earned?'Area badge earned · '+t.strand:(total-n)+' more '+(total-n===1?'topic':'topics')+' for the '+t.strand+' badge';
 return '<div class="fw-prize">'+emblem(earned&&bySubject(t.subject)?t.subject:'fair')+'<div><b>Topic star · '+n+' of '+total+'</b><p>'+esc(message)+'</p>'+(item.returned?'<small>Return badge · You revisited this on another day.</small>':'')+'</div></div>';
}
function rewardBook(){
 const rows=scopeSections.map(([key,name])=>{
  const topics=cardsIn(key),g=bySubject(key);
  const total=topics.filter(t=>topicState(t).status).length;
  const stars=g?g.items.reduce((n,id)=>n+pathStars(id),0):0;
  const first=topics.filter(t=>topicState(t).first).length;
  const again=topics.filter(t=>topicState(t).returned).length;
  if(!total&&!stars&&!first)return '';
  const badges=topics.filter((t,i)=>topics.findIndex(x=>x.strand===t.strand)===i&&areaAward(t).earned);
  const counts=[total+' topic star'+(total===1?'':'s'),stars&&stars+' path star'+(stars===1?'':'s'),first&&first+' first step'+(first===1?'':'s'),again&&again+' return badge'+(again===1?'':'s')].filter(Boolean);
  return '<div class="fw-collection">'+emblem(g?key:'fair')+'<div><b>'+esc(name)+'</b><p>'+counts.join(' · ')+'</p>'+badges.map(t=>'<span class="fw-badge">★ '+esc(t.strand)+'</span>').join('')+'</div></div>';
 }).join('');
 return rows?'<section class="panel fw-book"><h2>My stars and badges</h2><p>Stars record practice. Quick checks show what you can answer on your own.</p>'+rows+'</section>':'';
}
