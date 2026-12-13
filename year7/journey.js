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
 const result={id:'',part:'',tiles:{},practice:{}};
 if(ids.includes(raw?.id)&&[...pathway.map(s=>s.key),'build','path'].includes(raw.part)){
  result.id=raw.id;result.part=raw.part;
 }
 for(const id of ids){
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
 return '<div class="journey-next">'+(next?
   '<button class="btn primary" data-'+next.action+'="'+id+'">'+esc('Next · '+next.name)+icon('next')+'</button>':
   stamp(id))+pathReturn(id)+'</div>';
}
function groupCard(g){
 const n=g.items.filter(id=>pathCount(id)===4).length;
 const last=g.items.includes(state.journey.id)?state.journey.id:null;
 const note=n?n+' of '+g.items.length+' paths complete':last?'Continue your path':cardsIn(g.id).length+' topics · '+g.items.length+' paths';
 return '<button class="s-card" data-subject="'+g.id+'"><img alt="" src="'+art[g.image]+'"><span class="s-content"><strong>'+groupTitle(g)+'</strong><span>'+esc(note)+'</span></span>'+icon('next')+'</button>';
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
 transition('today',spotlight()+pickedSummary('today')+dates+
  '<div class="gridhead"><h2>My subjects</h2><div class="sc-nav">'+cardButton('all','All topics','textbtn')+'<button class="textbtn" id="mix">'+icon('shuffle')+'Surprise me</button></div></div>'+
  '<div class="shelf">'+catalogue.map(groupCard).join('')+'</div>'+localNote(),'Today',focus);
 const previous=state.featured;
 byId('mix').onclick=()=>{
  const others=ids.filter(i=>i!==previous&&i!==state.journey.id);
  state.featured=others[Math.floor(Math.random()*others.length)];
  home();
 };
 if(previous)state.featured=null;
}
function subjectPage(subject){
 const g=bySubject(subject),done=g.items.filter(id=>pathCount(id)===4).length;
 const rows=g.items.map(id=>{
  const {topic:t,project:m}=pathsById.get(id);
  const status=pathCount(id)===4?'View path':(pathCount(id)||progress(id)||fairData().drafts[id]||state.journey.tiles[id]?'Continue':'Start path');
  return '<article class="activity-card route-card"><div class="route-copy"><div class="eyebrow">'+esc(t.skill)+'</div>'+
   '<h2>'+esc(t.hook)+'</h2><p>'+esc(t.summary)+'</p></div><div class="route-open">'+pathDots(id)+
   '<button class="btn primary" data-path="'+id+'" aria-label="'+status+' · '+esc(t.skill)+'">'+status+icon('next')+'</button></div>'+
   '<div class="route-quick"><button class="textbtn" data-study="'+id+'">'+(progress(id)?'Resume':state.completed[id]?'My work':'Explore')+'</button>'+
   '<button class="textbtn" data-play="'+id+'">'+icon('fair')+esc(m.title)+'</button><button class="textbtn" data-quiz="'+id+'">Quick check</button></div></article>';
 }).join('');
 transition('subject','<div class="narrow"><div class="actionbar"><button class="back" data-go="today">'+icon('back')+'All subjects</button><button class="textbtn" data-prep="'+g.id+'">'+icon('revise')+'Test prep</button></div>'+
  '<section class="subject-heading arrive"><div><div class="eyebrow">Year 7 · '+g.items.length+' learning paths</div><h1>'+groupTitle(g)+'</h1><p>'+(done?done+' of '+g.items.length+' paths complete':'Explore, practise, create and review.')+'</p></div><img src="'+art[g.image]+'" alt=""></section>'+
  '<div class="journey-tools">'+cardButton(g.id,'Browse '+cardsIn(g.id).length+' topics','textbtn')+(sciGroups.includes(g.id)?cardButton('combined','Combine all three sciences','textbtn'):'')+'<button class="textbtn" data-fair-group="'+g.id+'">'+icon('fair')+'My exhibits</button></div><div class="list">'+rows+'</div>'+localNote()+'</div>',g.name);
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
  '<div class="jr-steps">'+buttons+'</div>'+(done.every(Boolean)?stamp(id):'')+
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
  note.innerHTML=s.won?'<div class="feedback good"><b>That order works.</b>'+esc(why)+'</div>':s.help?'<div class="feedback"><b>Start here</b>'+esc(tiles[0])+'</div>':'';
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
