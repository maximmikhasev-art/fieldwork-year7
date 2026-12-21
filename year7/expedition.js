// Each chapter can be investigated independently. The pupil's actual results
// feed the next model. Never accept a badge or a progress count from a file.
const expedition=(()=>{
 const chapters=[
  {name:'The wadi',verb:'Restore the pool',question:'Can a dry pool support life again?',end:'Water reaches the pool and plants can grow again.',stages:coastWater},
  {name:'The beacon',verb:'Light the beacon',question:'Can sunlight send a message after dark?',end:'A signal shines across the bay after sunset.',stages:coastBeacon},
  {name:'The museum',verb:'Open the museum',question:'Who repaired the compass, and where did it go?',end:'The compass has a story, and visitors can find it.',stages:coastMuseum}
 ];
 const total=()=>levels().reduce((a,b)=>a+b,0);
 const levels=()=>state.bay.runs.map(r=>r.solved.length);
 const activeRun=i=>state.bay.runs[i].replay||state.bay.runs[i];
 const subject=s=>bySubject(s.subject).name;
 const nextIndex=()=>chapters.findIndex((_,i)=>activeRun(i).solved.length<3);
 // The dhow records participation in ordinary lessons as well as the expedition.
 const colours=['#fa7854','#78daf7','#ffc040','#7dde85','#ec7f9a','#32d6bf','#be9eff','#f8d944','#e5574c'];
 const flags=()=>catalogue.map((g,i)=>g.items.some(id=>pathStars(id)>0)||studioPacks.some(s=>s.subject===g.id&&studios.done(s.id))||cardsIn(g.id).some(t=>topicState(t).status)?colours[i]:null);
 const landscape=(a,i)=>coastArt(a,i,flags());
 function flagShelf(){
  const f=flags(),n=f.filter(Boolean).length;
  return '<section class="bay-flags"><h2>Flags on my dhow · '+n+' of 9</h2><p>Earn a studio badge, a topic star or a path star in a subject to fly its flag on the sailing boat.</p><div class="bay-actions">'+catalogue.map((g,i)=>
    '<button class="btn soft" data-subject="'+g.id+'">'+(f[i]?'<svg aria-hidden="true" width="19" height="22" viewBox="0 0 19 22"><path fill="'+f[i]+'" stroke="#173648" d="M2 21V2L17 8 2 14Z"/></svg>':'')+esc(g.name)+(f[i]?' ✓':'')+'</button>').join('')+'</div></section>';
 }
 const valid=(s,v)=>Array.isArray(v)&&v.length===s.controls.length&&s.controls.every((c,k)=>Number.isInteger(v[k])&&v[k]>=0&&v[k]<c.choices.length);
 function readRun(ch,raw){
  const solved=[];
  for(const s of ch.stages){
   const v=raw?.solved?.[solved.length];
   if(!valid(s,v)||!s.check(v,solved).ok)break;
   solved.push(v.slice());
  }
  const step=ch.stages[solved.length];
  const draft=step&&valid(step,raw?.draft)?raw.draft.slice():[];
  return {solved,draft,hint:!!step&&raw?.hint===true};
 }
 function clean(raw){
  const runs=chapters.map((ch,i)=>{
   const data=raw?.runs?.[i],run=readRun(ch,data);
   // Replaying a chapter leaves the original award visible in the world.
   if(run.solved.length===3&&data?.replay){
    const rerun=readRun(ch,data.replay);
    if(rerun.solved.length<3)run.replay=rerun;
   }
   return run;
  });
  const last=Number.isInteger(raw?.last)&&chapters[raw.last]?raw.last:-1;
  return {last,runs};
 }
 const trail=(n,max=3)=>'<span class="bay-trail" aria-hidden="true">'+Array.from({length:max},(_,k)=>'<i class="'+(k<n?'won':'')+'"></i>').join('')+'</span>';
 const mapLink=(label='Bay map',cls='textbtn')=>'<button class="'+cls+'" data-bay="map">'+label+icon('next')+'</button>';
 const chapterLink=(i,label,cls='btn primary')=>'<button class="'+cls+'" data-bay-chapter="'+i+'">'+esc(label)+icon('next')+'</button>';
 const back=()=>'<div class="actionbar"><button class="back" data-bay="map">'+icon('back')+'Bay map</button><button class="textbtn" data-go="today">'+icon('pause')+'Pause</button></div>';
 const badge=(s)=>'<span class="bay-prize"><span aria-hidden="true">★</span> '+esc(s.reward)+'</span>';
 const head=(text,n)=>'<div class="eyebrow">'+esc(text)+' · '+n+' of 9 stars</div>';
 const heroName='Turtle Bay';
 function homeCard(compact){
  const n=total(),last=state.bay.last;
  const i=last>=0&&activeRun(last).solved.length<3?last:chapters.findIndex((_,j)=>activeRun(j).draft.length||activeRun(j).solved.length===1||activeRun(j).solved.length===2);
  const run=i>=0?activeRun(i):null,active=run&&run.solved.length<3;
  const title=active?chapters[i].verb:heroName;
  const line=active?subject(chapters[i].stages[run.solved.length])+' · '+chapters[i].stages[run.solved.length].title:
   n===9?'Your bay is alive again. Look for the turtle in the water.':'Bring a pool back to life, send a signal at sea and solve a museum mystery.';
  const label=active?'Continue':n===9?'See the restored bay':n?'Explore the bay':'Start adventure';
  const action=active?chapterLink(i,label,'btn yellow')+mapLink():mapLink(label,'btn yellow');
  if(compact)return '<section class="bay-strip">'+landscape(levels())+'<div><b>Turtle Bay · '+n+' of 9 stars</b><p>'+esc(active?line:'Three adventures across nine subjects')+'</p></div><div class="bay-actions">'+action+'</div></section>';
  return '<section class="bay-hero"><div>'+head(active?'Turtle Bay':'Coastal adventure',n)+'<h1>'+esc(title)+'</h1><p>'+esc(line)+'</p><div class="bay-actions">'+action+'</div></div>'+landscape(levels())+'</section>';
 }
 function subjectLink(id){
  const i=chapters.findIndex(ch=>ch.stages.some(s=>s.subject===id));
  if(i<0)return '';
  const ch=chapters[i],r=activeRun(i),k=r.solved.length,s=ch.stages[k];
  return '<div class="bay-hook">'+chapterLink(i,'Turtle Bay · '+ch.verb,'textbtn')+'<span>'+esc(s?(k?'Continue with ':'Starts with ')+subject(s):'Restored · See the result')+'</span></div>';
 }
 function journalCard(){
  if(!total())return '';
  return '<section class="panel bay-record"><h2>Turtle Bay · '+total()+' of 9 stars</h2>'+(total()===9?'<button class="textbtn" data-bay-film="3">'+crest()+'View my finale</button>':'')+chapters.map((ch,i)=>{
   const n=levels()[i];
   return n?'<div>'+chapterLink(i,ch.name+' · '+n+' of 3','textbtn')+
    '<div class="bay-actions">'+ch.stages.slice(0,n).map(badge).join('')+'</div></div>':'';
  }).join('')+mapLink('Visit my bay')+'</section>';
 }
 function map(){
  const n=total();
  const cards=chapters.map((ch,i)=>{
   const run=activeRun(i),k=run.solved.length;
   return '<article class="bay-card">'+
    '<div class="bay-count">'+trail(k)+'<b>'+(k===3?'Restored':(k+' of 3'+(k||run.draft.length?' · In progress':'')))+'</b></div>'+
    '<h2>'+ch.name+'</h2><p>'+esc(k===3?ch.end:ch.question)+'</p><ol>'+
     ch.stages.map((s,j)=>'<li'+(j===k?' aria-current="step"':'')+'><span>'+(j<k?'★':j+1)+'</span>'+esc(subject(s))+'</li>').join('')+
     '</ol>'+chapterLink(i,k===3?'See the result':k||run.draft.length?'Continue · '+subject(ch.stages[k]):ch.verb,k===3?'btn soft':'btn primary')+
     (run!==state.bay.runs[i]?'<button class="textbtn" data-bay-film="'+i+'">View original result</button>':'')+'</article>';
  }).join('');
  transition('bay','<div class="bay-map"><div class="actionbar"><button class="back" data-go="today">'+icon('back')+'All subjects</button>'+head('My bay',n)+'</div>'+
   '<div class="bay-intro"><div><h1>Turtle Bay</h1><p>'+(n===9?'All three landmarks restored. You earned the Turtle Bay crest.':'Choose any investigation. Every solved step changes this fictional bay in Oman.')+'</p></div>'+
   (n===9?'<button class="btn primary" data-bay-film="3">See the finale '+icon('next')+'</button>':'')+'</div>'+
   '<div class="bay-wide">'+landscape(levels())+'</div><div class="bay-cards">'+cards+'</div>'+flagShelf()+localNote()+'</div>',heroName);
 }
 const actionNote=(s,v)=>s.controls.map((c,j)=>c.label+' · '+c.choices[v[j]]).join(' / ');
 function stage(i){
  const ch=chapters[i],r=activeRun(i),k=r.solved.length;
  if(k===3)return film(i);
  state.bay.last=i;
  const s=ch.stages[k],prev=ch.stages[k-1];
  if(!r.draft.length)r.draft=s.controls.map(()=>0);
  const v=r.draft;
  save();
  const controls=s.controls.map((c,j)=>'<fieldset><legend>'+esc(c.label)+'</legend><div class="bay-actions">'+
   c.choices.map((choice,b)=>'<button type="button" class="bay-pick" data-bay-pick="'+j+'-'+b+'"'+(/[\u0600-\u06FF]/.test(choice)?' lang="ar" dir="rtl"':'')+' aria-pressed="'+(v[j]===b)+'">'+esc(choice)+'</button>').join('')+'</div></fieldset>').join('');
  transition('bay','<div class="bay-lab">'+back()+
   '<div class="bay-stagehead"><div class="eyebrow">'+esc(ch.name)+' · '+esc(subject(s))+' · Step '+(k+1)+' of 3'+(r!==state.bay.runs[i]?' · Replay':'')+'</div>'+trail(k)+'</div>'+
   '<h1>'+esc(s.title)+'</h1><p class="bay-question">'+esc(s.question)+'</p>'+
   '<div class="bay-work"><div class="bay-evidence"><div id="bay-model" aria-live="polite" aria-atomic="true"></div>'+
   (prev?'<p class="bay-note"><b>From '+esc(subject(prev))+'</b> · '+esc(prev.finding)+'<br>'+esc(actionNote(prev,r.solved[k-1]))+'</p>':'')+'</div>'+
   '<div class="bay-board"><div id="bay-options">'+controls+'<div class="bay-actions"><button class="btn primary" id="bay-test">Check my solution '+icon('tick')+'</button>'+
   '<button class="textbtn" id="bay-clue" aria-expanded="'+r.hint+'" aria-controls="bay-hint">'+icon('idea')+'Clue</button></div>'+
   '<p class="bay-note" id="bay-hint"'+(r.hint?'':' hidden')+'>'+esc(s.clue)+'</p></div>'+
   '<div id="bay-result" role="status" tabindex="-1"></div></div></div>'+localNote()+'</div>',s.title);
  const feedback=byId('bay-result');
  function refresh(){
   const model=byId('bay-model');
   const oldPanel=model.querySelector('.bay-panel')?.getAttribute('transform');
   model.innerHTML=s.render(v,r.solved);
   const panel=model.querySelector('.bay-panel');
   if(oldPanel&&panel&&motionEnabled()&&!state.options.focus){
    const angle=Number(oldPanel.match(/rotate\((-?\d+)/)[1]);
    panel.animate([{transform:'translate(156px,98px) rotate('+angle+'deg)'},{transform:'translate(156px,98px) rotate('+(-45*v[0])+'deg)'}],{duration:380,easing:'ease-out'});
   }
  }
  refresh();
  main.querySelectorAll('[data-bay-pick]').forEach(b=>b.onclick=()=>{
   const [j,index]=b.dataset.bayPick.split('-').map(Number);
   v[j]=index;
   b.parentElement.querySelectorAll('button').forEach((a,n)=>a.setAttribute('aria-pressed',String(n===index)));
   feedback.innerHTML='';refresh();save();
  });
  byId('bay-clue').onclick=e=>{
   r.hint=!r.hint;byId('bay-hint').hidden=!r.hint;
   e.currentTarget.setAttribute('aria-expanded',String(r.hint));save();
   if(r.hint)byId('bay-hint').scrollIntoView({block:'nearest'});
  };
  byId('bay-test').onclick=()=>{
   const answer=s.check(v,r.solved);
   if(!answer.ok){
    feedback.innerHTML='<p class="bay-note">'+esc(answer.message)+'</p>';
    feedback.scrollIntoView({block:'nearest'});
    return;
   }
   const replay=r!==state.bay.runs[i];
   r.solved.push(v.slice());r.draft=[];r.hint=false;
   if(replay&&k===2)state.bay.runs[i]=r;
   save();
   byId('bay-options').hidden=true;
   const next=ch.stages[k+1];
   feedback.innerHTML='<div class="bay-success">'+badge(s)+'<p>'+esc(answer.message)+'</p>'+
    (answer.message!==s.finding?'<p>'+esc(s.finding)+'</p>':'')+
    '<div class="bay-preview">'+landscape(levels())+'</div><button class="btn primary" id="bay-next">'+(next?'Next · '+esc(subject(next)):'See '+esc(ch.name.toLowerCase())+' come to life')+icon('next')+'</button></div>';
   main.querySelector('.bay-stagehead .bay-trail').outerHTML=trail(k+1);
   byId('bay-next').onclick=()=>stage(i);
   feedback.focus({preventScroll:true});
   feedback.scrollIntoView({block:'nearest'});
  };
 }
 const crest=()=>'<svg class="bay-crest" viewBox="0 0 88 92" role="img" aria-label="Turtle Bay crest"><path fill="#136b66" stroke="#ebb35b" stroke-width="4" d="M44 3 83 16V49Q80 74 44 89Q8 74 5 49V16Z"/><path fill="#86e1bd" d="M34 37Q8 20 15 53L35 45M54 37Q80 20 73 53L53 45M32 54 25 68 41 62M56 54 63 68 47 62"/><circle cx="44" cy="26" r="7" fill="#86e1bd"/><path fill="#133e48" stroke="#ffdc88" stroke-width="3" d="M44 30Q23 31 31 55L44 66 57 55Q65 31 44 30Z"/><path stroke="#ffdc88" fill="none" d="m44 37 9 7-3 10H38L35 44ZM44 37V30M35 44 30 42M53 44 58 42M38 54 35 59M50 54 53 59"/></svg>';
 function film(i){
  const finale=i===3,ch=chapters[i],next=nextIndex();
  if(finale?total()!==9:!ch||levels()[i]!==3)return map();
  const nextButton=finale?mapLink('Explore the bay','btn primary'):total()===9?'<button class="btn primary" data-bay-film="3">See the finale '+icon('next')+'</button>':next>=0?chapterLink(next,'Next · '+chapters[next].verb):'';
  const result=finale?'Turtle Bay restored':ch.name+' restored';
  const story=finale?'The pool is green, the beacon shines and the museum is open. Can you spot a turtle in the water?':ch.end;
  const recap=finale?chapters.map((a,j)=>'<button class="btn soft" data-bay-film="'+j+'">'+a.name+'</button>').join(''):
   '<button class="btn soft" id="bay-revisit">'+(state.bay.runs[i].replay?'Resume replay':'Try this investigation again')+'</button>';
  const record=finale?'':'<section class="bay-evidence-log"><h2>Your discoveries</h2>'+ch.stages.map((s,j)=>'<article>'+badge(s)+'<div><b>'+esc(subject(s))+'</b> · '+esc(actionNote(s,state.bay.runs[i].solved[j]))+'<p>'+esc(s.finding)+'</p></div></article>').join('')+'</section>';
  transition('bay','<div class="bay-film">'+back()+'<div class="bay-intro"><div><h1>'+result+'</h1><p>'+story+'</p></div>'+(finale?crest():trail(3))+'</div>'+
    '<div id="bay-screen">'+landscape(levels(),i)+'</div><div class="bay-actions bay-deck"><button id="bay-play" class="btn yellow">Play scene · 6 seconds</button><button class="btn soft" id="bay-compare">Show before</button>'+nextButton+'</div>'+
    '<p class="fineprint" id="bay-static" hidden>Still pictures are on. Use “Show before” to compare the two scenes.</p><div class="bay-actions">'+recap+'</div>'+record+localNote()+'</div>',result);
  if(!finale)byId('bay-revisit').onclick=()=>{
   state.bay.runs[i].replay??=readRun(ch,null);stage(i);
  };
  const play=byId('bay-play'),compare=byId('bay-compare'),screen=byId('bay-screen');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let timer,before=false;
  function stop(){
   clearTimeout(timer);screen.firstElementChild.classList.remove('coast-playing');
   play.textContent='Replay scene · 6 seconds';
  }
  function update(){
   const still=media.matches||state.options.focus||state.options.stills;
   if(still)stop();
   play.hidden=!!still;byId('bay-static').hidden=!still;
  }
  function frame(old){
   before=old;
   const a=levels().map((n,j)=>old&&(finale||i===j)?0:n);
   screen.innerHTML=landscape(a,i);
   compare.textContent=old?'Show after':'Show before';
  }
  compare.onclick=()=>{stop();frame(!before);};
  play.onclick=()=>{
   if(screen.firstElementChild.classList.contains('coast-playing'))return stop();
   frame(false);
   screen.firstElementChild.classList.add('coast-playing');
   play.textContent='Stop scene';timer=setTimeout(stop,6100);
  };
  const obs=new MutationObserver(update);
  obs.observe(document.documentElement,{attributes:true,attributeFilter:['data-stills','data-focus']});
  media.addEventListener('change',update);update();
  cleanup=()=>{stop();obs.disconnect();media.removeEventListener('change',update);};
 }
 function handle(d){
  if(d.bay==='map')map();
  if(d.bayChapter!==undefined)stage(Number(d.bayChapter));
  if(d.bayFilm!==undefined)film(Number(d.bayFilm));
 }
 return {clean,homeCard,subjectLink,journalCard,handle,total};
})();
