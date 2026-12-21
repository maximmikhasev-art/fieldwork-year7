// Each card belongs to its own flexible topic group. The short 'start' / 'build'
// labels suggest a reading order. They do not encode school years or grades.
const levelName={start:'Start here',build:'Go further',choice:'Options'};
const frameName={C:'Cambridge theme',D:'England KS3',O:'Oman reference',X:'Extension'};
const scopeSections=[...catalogue.map(g=>[g.id,g.name]),['more','Other subjects']];
const sciGroups=['physics','chemistry','biology'];
const allCards=scopeSections.flatMap(([subject,name])=>topicData[subject].topics.map(row=>{
 const [strand,title,level,framework,refs,idea,task,model,id]=row;
 const guided=(topicData[subject].withTeacher||[]).includes(title),move=topicData[subject].firstMoves?.[title];
 return {id,subject,name,guided,move,strand,title,level,framework:framework.split(','),refs:refs.split(','),idea,task,model};
}));
const cardIndex=new Map(allCards.map(t=>[t.id,t]));
const cardsIn=subject=>allCards.filter(t=>subject==='all'||subject===t.subject||(subject==='combined'&&sciGroups.includes(t.subject)));
const topicState=t=>state.study[t.id]||{};
const testTopics=()=>allCards.filter(t=>topicState(t).pin);
const needsWork=()=>allCards.filter(t=>topicState(t).status==='retry');
const validDateText=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
// Ignore records that no longer correspond to a shipped topic, and reconstruct
// only supported text, dates, and status flags from previous profiles.
function studyRecords(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [id,e] of Object.entries(raw)){
  if(!cardIndex.has(id)||!e||typeof e!=='object')continue;
  out[id]={pin:e.pin===true,...(e.first===true?{first:true}:{}),...(e.returned===true?{returned:true}:{}),answer:typeof e.answer==='string'?e.answer.slice(0,650):'',
   status:['retry','secure'].includes(e.status)?e.status:'',date:validDateText(e.date)?e.date:'',
   visits:Number.isInteger(e.visits)&&e.visits>0?Math.min(e.visits,1000000):0,
   due:validDateText(e.due)?e.due:''};
 }
 return out;
}
function changeTopic(t,patch){
 state.study[t.id]={...topicState(t),...patch};save();
}
// Keep only values from this release's published choices when importing a round.
// Notes are plain text. Never restore event handlers, rendered markup or scores.
function practiceState(raw){
 const record=raw&&typeof raw==='object'?raw:{};
 const knownIds=q=>Array.isArray(q)&&q.length>0&&q.length<=3&&new Set(q).size===q.length&&q.every(id=>cardIndex.has(id)&&!cardIndex.get(id).guided);
 const active=record.active;
 const clean={active:null,last:knownIds(record.last)?record.last.slice():[],turn:Number.isSafeInteger(record.turn)&&record.turn>=0?record.turn%10000000:0};
 if(!active||!knownIds(active.queue)||!Number.isInteger(active.index)||active.index<0||active.index>=active.queue.length)return clean;
 const f=active.back||{},string=(s,n)=>typeof s==='string'?s.slice(0,n):'';
 const back={
  subject:[...scopeSections.map(s=>s[0]),'combined','all'].includes(f.subject)?f.subject:'all',
  filter:['any','picked','past','rated','retry','start','build','choice'].includes(f.filter)?f.filter:'any',
  word:string(f.word,80),strand:allCards.some(t=>t.strand===f.strand)?f.strand:'',
  source:Object.hasOwn(frameName,f.source)?f.source:'',unfold:string(f.unfold,125)
 };
 clean.active={queue:active.queue.slice(),index:active.index,back,draft:string(active.draft,650),
  earlier:string(active.earlier,650),shown:active.shown===true,opened:active.opened===true,
  rating:active.shown&&['retry','secure'].includes(active.rating)?active.rating:'',
  move:[1,2].includes(active.move)?active.move:0,side:active.side===1?1:0,scaffold:active.scaffold===true};
 return clean;
}
const practiceData=()=>state.practice||(state.practice=practiceState(null));
function resumeRound(){
 const a=practiceData().active;
 if(!a)return '';
 const t=cardIndex.get(a.queue[a.index]);
 return '<button type="button" class="textbtn sc-resume" data-reopen="'+t.id+'" data-round="resume">Continue · '+(a.index+1)+' of '+a.queue.length+' · '+esc(t.title)+icon('next')+'</button>';
}
function pastTopic(t,today){const e=topicState(t);return !!e.pin&&!!e.due&&e.due<today;}

// Work from a filtered pool. An active date takes priority. Within one date
// allow a supported retry, then prefer fresh subjects, varied strands and the
// least recently seen material. A pupil can deliberately choose a past test.
function planRound(rows,history=false){
 const today=schoolDay(),p=practiceData();
 const pool=rows.filter(t=>!t.guided&&(history||!pastTopic(t,today)));
 const seen=new Map();
 for(const t of pool)if(topicState(t).date)seen.set(t.subject,(seen.get(t.subject)||0)+1);
 const sequence=[];
 const rank=t=>{
  const e=topicState(t);
  const previous=p.last.indexOf(t.id),retry=e.status==='retry',fresh=!e.status;
  const repeatInSet=sequence.some(u=>topicState(u).status==='retry');
  const target=retry&&!repeatInSet;
  const used=sequence.some(u=>u.subject===t.subject);
  const sameArea=sequence.some(u=>u.strand===t.strand&&u.subject===t.subject);
  const order={start:0,build:1,choice:2};
  // A single supported retry can lead. Past tests stay put until requested.
  // Once a scheduled topic has been rated positively today, let the next
  // scheduled topics through. No completed trio can block tomorrow’s list.
  const alreadyPractised=e.date===today&&e.status==='secure';
  return [!history&&e.pin&&e.due?(alreadyPractised?'2':'1')+e.due:'3',
   target?0:1,previous===-1?0:1,used?1:0,fresh?0:retry?2:1,
   order[t.level],sameArea?1:0,e.date||'',seen.get(t.subject)||0,e.visits||0,
   previous<0?0:(previous+Math.max(p.last.length-1,0))%p.last.length];
 };
 function compare(a,b){
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;
  return 0;
 }
 while(sequence.length<3&&pool.length){
  const ranked=pool.map(t=>({t,key:rank(t)}));
  ranked.sort((a,b)=>compare(a.key,b.key));
  const pick=ranked[0].t;
  sequence.push(pick);pool.splice(pool.indexOf(pick),1);
 }
 // A narrow filter can leave only the same two or three cards. Change
 // their order next time and show the choice explicitly in the preview.
 if(sequence.length>1&&sequence.every((t,i)=>t.id===p.last[i]))sequence.push(sequence.shift());
 return sequence;
}

// Every saved round records both its task and the exact step the pupil reached.
function beginPracticeCard(queue,index,back){
 const t=cardIndex.get(queue[index]),e=topicState(t),p=practiceData();
 const side=((t.id.charCodeAt(t.id.length-1)+index+p.turn)%2);
 p.active={queue,index,back:{...back},earlier:e.answer||'',draft:'',shown:false,rating:'',move:0,opened:false,side,scaffold:e.status==='retry'};
 topicCard(t.id,p.active);
}

function relatedProject(t){
 if(pathForCard.has(t.id))return pathForCard.get(t.id);
 const {subject:s,strand:a,title:b}=t;
 switch(s){
  case 'mathematics':
   if(/Fractions|Ratio/.test(a))return 'rhythm';
   if(/coordinate|graph|quadrant|midpoint/i.test(b))return 'eng5';
   if(/algebra|equation|expression|formula|substitut/i.test(a+' '+b))return 'eng4';
   if(/multiple|factor|cube|square number|prime|root|divisib/i.test(b))return 'eng2';
   if(/ordering|place value|standard form|rounding|powers of|decimal place/i.test(b))return 'eng1';
   if(/area|perimeter|triangle|parallelogram/i.test(b))return 'eng6';
   if(/speed|decimal|time/i.test(b))return 'race';
   if(/number|arithmetic|operation|integer/i.test(a+' '+b))return 'eng3';
   return 'maths';
  case 'physics':return /space|shadow|light|spectrum|lenses/i.test(a+' '+b)?'science':'physics2';
  case 'chemistry':return /Particles|Earth/.test(a)?'chemistry':'chemistry2';
  case 'biology':return /Ecology|Working scientifically|Life and/.test(a)?'biology2':'biology';
  case 'english':return /Reading|Fiction/.test(a)?'english2':'english';
  case 'geography':return /Weather|water cycle|rainfall|population|sustainability/i.test(a+' '+b)?'geography2':'geography';
  case 'history':return /Medieval Britain|centur|cause|timeline|Church/i.test(a+' '+b)?'history2':'history';
  case 'ict':return /Data and/.test(a)?'ict2':/digital|citizen|Network/i.test(a)?'safety':'computing';
  case 'arabic':return /^Foundation/.test(a)?'arabic':'arabic2';
  default:return /Music/.test(a)?'rhythm':/Drama|languages/i.test(a)?'english':/art/i.test(a)?'safety':/physical|design and/i.test(a)?'physics2':'english2';
 }
}

function cardButton(group,text,cls='btn soft',filter='any'){
 return '<button class="'+cls+'" data-scope="'+group+'" data-filter="'+filter+'">'+esc(text)+icon('next')+'</button>';
}
function openCardsBar(group){
 const n=cardsIn(group).length,g=bySubject(group);
 const science=sciGroups.includes(group)?'<button class="textbtn" data-scope="combined">Combine all three sciences</button>':'';
 return '<section class="browse-bar"><div><strong>Topic practice</strong><p class="fineprint">'+n+' short explanations, tasks and model answers.</p>'+science+'</div>'+
  cardButton(group,'Browse '+n+' topics','btn primary')+'</section>';
}
function pickedSummary(location){
 const picked=testTopics(),again=needsWork(),rated=allCards.filter(t=>topicState(t).status);
 const dates=picked.map(t=>topicState(t).due).filter(d=>d>=schoolDay()).sort();
 const round=resumeRound();let summary='';
 if(location==='journal'&&!rated.length&&!picked.length&&!round)return '';
 if(location==='today'&&!picked.length&&!state.cardRecent&&!round)return '';
 if(location==='journal')summary='<b>My topic practice</b><p class="fineprint">'+rated.length+' self-checks · '+again.length+' to revisit. Your own ratings are separate from quiz scores.</p>';
 if(round)summary+=round;
 else if(location==='today'&&state.cardRecent&&cardIndex.has(state.cardRecent)){
  const recent=cardIndex.get(state.cardRecent);
  summary+='<button class="textbtn sc-resume" data-reopen="'+recent.id+'">Continue · '+esc(recent.title)+icon('next')+'</button>';
 }
 if(picked.length) summary+='<button class="textbtn" data-scope="all" data-filter="picked">My test list ('+picked.length+')'+(dates.length?' · '+esc(formatDate(dates[0])):'')+icon('next')+'</button>';
 if(location==='journal'&&again.length)summary+=cardButton('all','Practise again','textbtn','retry');
 if(location==='journal'&&rated.length)summary+=cardButton('all','Review my answers','textbtn','rated');
 if(location==='revise')summary+=cardButton('all','Choose topics for a test','textbtn');
 return summary?'<section class="sc-status">'+summary+'</section>':'';
}
function topicBrowse(subject='all',filter='any',back=null){
 const preset=back||{subject,filter,word:'',strand:'',source:'',unfold:''};
 const valid=scopeSections.some(g=>g[0]===preset.subject)||['combined','all'].includes(preset.subject);
 if(!valid)preset.subject='all';
 let rows,section=bySubject(preset.subject);
 const choices=[['all','All subjects'],...scopeSections.slice(0,4),['combined','Science together'],...scopeSections.slice(4)];
 const option=([key,txt])=>'<option value="'+esc(key)+'">'+esc(txt)+'</option>';
 const viewName=()=>choices.find(x=>x[0]===preset.subject)[1];
 const levels=[['any','All topics'],...Object.entries(levelName),['picked','My test list'],['past','Past tests'],['retry','Practise again'],['rated','My self-checks']];
 const path=section?'<button class="back" data-subject="'+section.id+'">'+icon('back')+section.name+'</button>':'<button class="back" data-go="today">'+icon('back')+'Today</button>';
 transition('browse','<div class="narrow"><div class="actionbar">'+path+'<button id="picked" class="textbtn">My test list ('+testTopics().length+')</button></div>'+
  '<h1>All topics</h1><p class="lead">Choose one idea to explore. Add the topics your teacher has set to your test list.</p>'+
  '<section class="sc-controls"><div class="sc-fields"><label>Subject<select id="sc-sub" class="line-input">'+choices.map(option).join('')+'</select></label>'+
  '<label>Show<select id="sc-kind" class="line-input">'+levels.map(option).join('')+'</select></label>'+
  '<label>Find a topic<input type="search" id="sc-search" class="line-input" maxlength="80" placeholder="e.g. forces or grammar" dir="auto"></label></div>'+
  '<details class="sc-refine"><summary>More filters and curriculum notes</summary><div class="sc-fields"><label>Area<select id="sc-strand" class="line-input"></select></label><label>Reference<select id="sc-frame" class="line-input">'+[['','All references'],...Object.entries(frameName)].map(option).join('')+'</select></label></div>'+
  '<p class="fineprint">“Start here” and “Go further” suggest an order. “Options” includes language routes and local examples. Your teacher decides what is on a test. A reference matches a theme, not an official exam question.</p><p class="fineprint" id="sc-scope"></p></details></section>'+
  '<div class="sc-resulthead"><b id="sc-count" aria-live="polite"></b><button id="sc-run" class="btn primary"></button></div>'+
  '<div id="sc-preview"></div><div id="sc-plan"></div><div id="sc-list"></div>'+localNote()+'</div>','All topics');
 const sub=byId('sc-sub'),kind=byId('sc-kind'),search=byId('sc-search'),strand=byId('sc-strand'),frame=byId('sc-frame'),list=byId('sc-list');
 sub.value=preset.subject;kind.value=preset.filter;search.value=preset.word;frame.value=preset.source;
 if(preset.strand||preset.source)main.querySelector('.sc-refine').open=true;
 const normal=s=>s.normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').toLowerCase().trim();
 function strands(){
  const a=cardsIn(sub.value);
  strand.innerHTML=[['','All areas'],...Array.from(new Set(a.map(t=>t.strand))).map(s=>[s,s])].map(option).join('');
  strand.value=preset.strand;
  byId('sc-scope').textContent=topicData[sub.value]?.scope||(sub.value==='combined'?'Cambridge Science covers biology, chemistry, physics, Earth and Space, scientific enquiry and applications.':'The nine subject areas follow the supplied list. Other subjects are optional tasters. Use the current class topics to choose priorities.');
 }
 function draw(restoreFocus){
  Object.assign(preset,{subject:sub.value,filter:kind.value,word:search.value,strand:strand.value,source:frame.value});
  const words=normal(search.value).split(/\s+/).filter(Boolean);
  const today=schoolDay();
  rows=cardsIn(sub.value).filter(t=>{
   const data=topicState(t), f=kind.value;
   if(strand.value&&t.strand!==strand.value||frame.value&&!t.framework.includes(frame.value))return false;
   if(f==='picked'?!data.pin:f==='past'?!pastTopic(t,today):f==='retry'?data.status!=='retry':f==='rated'?!data.status:f!=='any'&&t.level!==f)return false;
   const haystack=normal([t.name,t.strand,t.title,t.idea,t.task].join(' '));
   return words.every(word=>haystack.includes(word));
  });
  const past=kind.value==='past',isPlan=past||kind.value==='picked', run=byId('sc-run');
  byId('sc-count').textContent=rows.length+' '+(rows.length===1?'topic':'topics')+' · '+viewName();
  const pending=resumeRound(),queue=planRound(rows,past);
  run.hidden=!queue.length;
  const sameSet=queue.length===practiceData().last.length&&queue.every(t=>practiceData().last.includes(t.id));
  run.textContent=pending?'Start another set':sameSet?'Review this set':queue.length>1?'Try '+queue.length+' topics':'Try 1 topic';
  run.onclick=()=>{
    if(!queue.length)return;
    beginPracticeCard(queue.map(t=>t.id),0,preset);
  };
  const old=rows.filter(t=>pastTopic(t,today)).length;
  let preview='';
  if(pending)preview+='<div class="sc-paused">'+pending+'<p class="fineprint">Starting another set replaces the current one. Your notes stay in your journal.</p></div>';
  if(queue.length){
   const different=new Set(queue.map(t=>t.subject)).size===queue.length;
   const names=queue.map(t=>(different&&['all','combined'].includes(sub.value)?t.name:t.title));
   const tag=queue.some(t=>topicState(t).status==='retry')?'With extra help':past?'Past test':sameSet?'Same topics':'Up next';
   preview+='<div class="sc-up"><strong>'+tag+'</strong><span>'+names.map(esc).join(' → ')+'</span></div>';
  }
  if(!past&&old&&(isPlan||!queue.length))preview+='<div class="sc-up">Past tests stay out of new sets. '+cardButton(sub.value,'Review past tests','textbtn','past')+'</div>';
  if(rows.length&&!queue.length&&!old)preview+='<p class="fineprint">Open the topic below with your teacher. It stays out of automatic sets.</p>';
  byId('sc-preview').innerHTML=preview;
  byId('sc-plan').innerHTML=isPlan&&rows.length?'<form id="sc-date" class="sc-schedule"><label for="sc-when">Test date for these '+rows.length+(rows.length===1?' topic':' topics')+'</label><input type="date" required class="line-input" id="sc-when" min="'+schoolDay()+'"><button class="btn soft" type="submit">Set date</button><button class="textbtn" id="sc-unschedule" type="button">Clear date</button></form><p class="fineprint" role="status" id="sc-notice"></p>':'';
  if(isPlan&&rows.length){
   const dates=new Set(rows.map(t=>topicState(t).due));
   if(dates.size===1&&[...dates][0])byId('sc-when').value=[...dates][0];
   const schedule=due=>{
     rows.forEach(t=>state.study[t.id]={...topicState(t),due});save();draw();
     byId('sc-notice').textContent=due?'Date saved for '+formatDate(due)+'.':'Date cleared. Topics are still on your list.';
   };
   byId('sc-date').onsubmit=e=>{e.preventDefault();schedule(byId('sc-when').value);};
   byId('sc-unschedule').onclick=()=>schedule('');
  }
  if(!rows.length){
   list.innerHTML='<section class="panel empty"><h2>'+(isPlan&&!testTopics().length?'Build your test list':'No topics match yet')+'</h2><p class="lead">'+(isPlan?'Browse the subjects and select “Add” beside the topics you want to practise.':'Try another filter or a shorter search.')+'</p><div class="button-line">'+cardButton('all','Show all topics')+'</div></section>';return;
  }
  const groups=new Map();
  for(const item of rows){
   const group=item.subject+'-'+item.strand;
   if(!groups.has(group))groups.set(group,[]);
   groups.get(group).push(item);
  }
  const row=t=>{
    const e=topicState(t);
    return '<div class="sc-line"><button type="button" data-card="'+t.id+'"><b>'+esc(t.title)+'</b><small>'+levelName[t.level]+(t.guided?' · With a teacher':'')+(e.status==='secure'?' · I got it':e.status==='retry'?' · Practise again':e.answer?' · Draft':'')+(e.due?(pastTopic(t,today)?' · Past test ':' · Test ')+esc(formatDate(e.due)):'')+'</small></button>'+
     '<button type="button" class="sc-add" aria-label="'+(e.pin?'Remove from test list':'Add to test list')+' · '+esc(t.title)+'" aria-pressed="'+!!e.pin+'" data-pin="'+t.id+'">'+(e.pin?icon('tick')+' Added':'+ Add')+'</button></div>';
  };
  list.innerHTML=[...groups].map(([group,set])=>{
   const t=set[0], head=(['all','combined'].includes(sub.value)?t.name+' · ':'')+t.strand;
   return '<details class="sc-group" '+((rows.length<=10||preset.unfold===group||words.length&&rows.length<25)?'open':'')+'><summary>'+esc(head)+'<span>'+set.length+'</span></summary>'+set.map(row).join('')+'</details>';
  }).join('');
  if(restoreFocus){
    const b=list.querySelector('[data-pin="'+restoreFocus+'"]');
    if(b){b.closest('details').open=true;b.focus({preventScroll:true});}
  }
 }
 const reset=()=>{preset.unfold='';draw();};
 sub.onchange=()=>{preset.strand='';strands();reset();};
 kind.onchange=reset;search.oninput=reset;strand.onchange=reset;frame.onchange=reset;
 byId('picked').onclick=()=>topicBrowse('all','picked');
 list.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  const key=button.dataset.card||button.dataset.pin;if(!key)return;
  const t=cardIndex.get(key);preset.unfold=t.subject+'-'+t.strand;
  if(button.dataset.pin){
   const value=!topicState(t).pin;
   changeTopic(t,{pin:value,due:''});byId('picked').textContent='My test list ('+testTopics().length+')';
   draw(key);
   if(!list.querySelector('[data-pin="'+key+'"]'))byId('picked').focus({preventScroll:true});
  }else topicCard(key,{back:{...preset},queue:[key],index:0});
 };
 strands();draw();
 if(back?.scrollTo){const b=list.querySelector('[data-card="'+back.scrollTo+'"]');if(b){b.closest('details').open=true;b.focus();b.scrollIntoView({block:'center'});}}
}
function firstMove(t,ctx) {
 if(!t.move||t.guided)return '';
 const [question,yes,no]=t.move,opts=ctx.side?[no,yes]:[yes,no];
 return '<details class="sc-first" id="sc-first" '+'open'+'>'+
 '<summary>Try a first step</summary><p id="sc-miniq">'+esc(question)+'</p>'+
 '<div role="group" class="button-line" aria-labelledby="sc-miniq">'+
 opts.map((v,i)=>'<button type="button" class="btn soft" data-sc-first="'+(i===ctx.side?1:2)+'">'+esc(v)+'</button>').join('')+
 '</div><p id="sc-tip" role="status"></p></details>';
}
function topicCard(id,context){
 const t=cardIndex.get(id);if(!t)return topicBrowse();
 const p=practiceData(),ctx=context||{back:{subject:t.subject,filter:'any',word:'',strand:'',source:''},queue:[id],index:0};
 const batch=ctx===p.active;
 const data=topicState(t);
 if(!batch){
   ctx.scaffold=data.status==='retry';ctx.opened=false;ctx.side=(p.turn+t.id.charCodeAt(t.id.length-1))%2;
   ctx.draft=data.answer||'';ctx.move=0;
 }
 const sourceLinks=t.refs.map(k=>topicData[t.subject].sources[k]).map(info=>'<li><a href="'+esc(info.url)+'" rel="noopener noreferrer" target="_blank">'+esc(info.label)+' ↗</a></li>').join('');
 state.cardRecent=id;save();
 const backToList=()=>ctx.back.fromMap?subjectPage(t.subject,{id,y:ctx.back.y}):topicBrowse(ctx.back.subject,ctx.back.filter,{...ctx.back,scrollTo:id});
 const caption=batch?'Question '+(ctx.index+1)+' of '+ctx.queue.length:t.strand;
 const progressBar=batch?'<div class="sc-track" aria-hidden="true">'+ctx.queue.map((key,i)=>'<span class="'+(i<ctx.index?'done':i===ctx.index?'here':'')+'"></span>').join('')+'</div>':'';
 const assist=ctx.scaffold?(t.move?'Try the first step below. Then put the answer into your own words.':'Read the idea, then close it and explain one part from memory.'):'';
 transition('topic','<div class="narrow"><div class="actionbar"><button class="back" id="sc-back">'+icon('back')+'Topics</button>'+
   (batch?'<button class="textbtn" id="sc-pause">'+icon('pause')+'Pause</button>':'')+'<button class="textbtn" id="sc-pin"></button></div>'+
   (!batch&&pathForCard.has(t.id)?pathReturn(pathForCard.get(t.id)):'')+'<section class="panel sc-activity arrive">'+progressBar+'<div class="eyebrow">'+esc(t.name+' · '+caption)+'</div><h1>'+esc(t.title)+'</h1>'+
   (t.guided?'<p class="sc-together">Explore this with your teacher. Ask them to choose suitable source material.</p>':assist?'<p class="fineprint sc-support">'+assist+'</p>':'')+
   '<details id="sc-learn" class="sc-learn" '+(!batch||ctx.scaffold&&!t.move?'open':'')+'><summary>Learn the idea</summary><p>'+esc(t.idea)+'</p></details>'+
   '<p class="sc-task">'+esc(t.task)+'</p>'+firstMove(t,ctx)+
   '<label for="sc-notes">My answer <span class="fineprint">Optional. You can also say it or draw it on paper.</span></label>'+
   '<textarea id="sc-notes" maxlength="650" dir="auto" class="line-input" rows="3" placeholder="Write your thinking here…">'+esc(ctx.draft)+'</textarea>'+
   '<div id="sc-compare" class="button-line"><button class="btn primary" id="sc-reveal">Compare my answer</button></div>'+
   '<div id="sc-model" hidden><div class="feedback good" tabindex="-1" id="sc-feedback"><b>Model answer</b>'+esc(t.model)+'</div>'+
   '<p class="fineprint">Compare your reasoning. Choose either answer below to earn a practice star.</p><div class="button-line">'+
   '<button class="btn soft" id="sc-retry">Practise again</button><button class="btn primary" id="sc-got">I got it</button></div></div>'+
   '<div id="sc-end" aria-live="polite"></div>'+
   (batch?'':studios.locate(t))+'<details class="sc-citations"><summary>About this topic</summary><p>'+esc(levelName[t.level])+' · '+esc(t.framework.map(k=>frameName[k]).join(' · '))+'</p><p>'+esc(topicData[t.subject].scope)+'</p><ul>'+sourceLinks+'</ul><p>Links open online. These original examples are for practice. Your teacher sets the exact test content.</p></details></section>'+localNote()+'</div>',t.title);
 byId('sc-back').onclick=backToList;
 if(batch)byId('sc-pause').onclick=()=>{save();home();};
 const refreshPin=()=>{const e=topicState(t);byId('sc-pin').innerHTML=e.pin?icon('tick')+' On my test list':'+ Add to test list';byId('sc-pin').setAttribute('aria-pressed',String(!!e.pin));};
 refreshPin();
 byId('sc-pin').onclick=()=>{changeTopic(t,{pin:!topicState(t).pin,due:''});refreshPin();};
 const draft=byId('sc-notes');
 draft.oninput=()=>{ctx.draft=draft.value;changeTopic(t,{answer:draft.value});};
 if(batch&&ctx.earlier){
  draft.placeholder='Try this again from memory…';
  const older=document.createElement('details');older.className='sc-previous';older.innerHTML='<summary>My earlier answer</summary><p dir="auto">'+esc(ctx.earlier)+'</p>';draft.after(older);
 }
 const first=byId('sc-first');
 if(first){
   function paintMove(){
    first.querySelectorAll('[data-sc-first]').forEach(b=>b.setAttribute('aria-pressed',String(ctx.move===Number(b.dataset.scFirst))));
    const tip=byId('sc-tip');
    tip.textContent=ctx.move?(ctx.move===1?'✓ First step solved. ':'Take another look. ')+t.move[3]:'';
    tip.className=ctx.move===1?'good':'';
   }
   paintMove();
   first.ontoggle=()=>{if(first.isConnected){ctx.opened=first.open;if(batch)save();}};
   first.querySelectorAll('[data-sc-first]').forEach(b=>b.onclick=()=>{
     ctx.move=Number(b.dataset.scFirst);if(ctx.move===1&&!topicState(t).first)changeTopic(t,{first:true});paintMove();if(batch)save();
     byId('sc-tip').scrollIntoView({block:'nearest'});
   });
 }
 function showModel(){
   byId('sc-compare').hidden=true;byId('sc-model').hidden=false;
 }
 byId('sc-reveal').onclick=()=>{ctx.shown=true;save();showModel();reveal(byId('sc-feedback'));};
 function displayRating(){
   const status=ctx.rating,atEnd=ctx.index===ctx.queue.length-1;
   byId('sc-retry').setAttribute('aria-pressed',String(status==='retry'));
   byId('sc-got').setAttribute('aria-pressed',String(status==='secure'));
   const msg=status==='retry'?'Saved to Practise again in My journal.':data.status==='retry'?'You revisited this idea and now feel more confident.':'Self-check saved in My journal.';
   byId('sc-end').innerHTML=topicReward(t)+'<p>'+msg+'</p><button id="sc-next" class="btn primary">'+
    (atEnd?(batch?'Finish session':'Back to topics'):'Next question')+icon('next')+'</button>'+
    (!batch&&!t.guided?'<div class="sc-match">'+projectLink(relatedProject(t))+'</div>':'');
   byId('sc-next').onclick=()=>{
     if(batch){
       if(atEnd)roundEnd(ctx);
       else beginPracticeCard(ctx.queue,ctx.index+1,ctx.back);
     }else backToList();
   };
 }
 function rate(status){
   // A self-rating is the pupil’s opinion, never an automatically scored answer.
   const visits=(topicState(t).visits||0)+(ctx.rating?0:1);
   ctx.rating=status;
   if(!batch)state.cardRecent='';
   const earlier=topicState(t).date;
   changeTopic(t,{status,date:schoolDay(),visits,...(earlier&&earlier<schoolDay()?{returned:true}:{})});
   displayRating();reveal(byId('sc-next'));
 }
 byId('sc-retry').onclick=()=>rate('retry');byId('sc-got').onclick=()=>rate('secure');
 if(ctx.shown){showModel();if(ctx.rating)displayRating();}
}
function roundEnd(ctx){
 const p=practiceData();
 if(ctx!==p.active)return;
 const set=ctx.queue.map(id=>cardIndex.get(id)),toRepeat=set.filter(t=>topicState(t).status==='retry');
 p.active=null;p.last=ctx.queue.slice();p.turn=(p.turn+1)%10000000;
 state.cardRecent='';
 logRound(ctx.queue.slice());save();
 const suggestion=relatedProject(toRepeat[0]||set[0]);
 const msg=toRepeat.length?'You chose '+toRepeat.length+' to revisit. Next time, try the first step with help.':'Your self-checks are saved. Try these ideas another day.';
 transition('topic','<div class="reading"><section class="panel"><div class="eyebrow">'+icon('tick')+'Session saved</div><h1 class="shorttitle">You tried '+set.length+(set.length===1?' topic':' topics')+'</h1><p class="lead">'+msg+'</p>'+
   roundPrize(ctx.queue.slice())+
   '<div class="list">'+set.map(t=>'<button class="btn soft sc-review" data-reopen="'+t.id+'">'+esc(t.title)+' · '+(topicState(t).status==='retry'?'Practise again':'I got it')+'</button>').join('')+'</div>'+
   '<div class="sc-play"><b>Try a project</b>'+projectLink(suggestion)+'</div>'+
   '<div class="button-line"><button class="btn primary" id="sc-return">Back to topics</button><button class="btn" data-go="today">Done for now</button></div></section>'+localNote()+'</div>','Session saved');
 byId('sc-return').onclick=()=>topicBrowse(ctx.back.subject,ctx.back.filter,ctx.back);
}
document.addEventListener('click',e=>{
 const item=e.target.closest('button');if(!item||item.disabled)return;
 if(item.dataset.scope)topicBrowse(item.dataset.scope,item.dataset.filter||'any');
 if(item.dataset.reopen){
  const a=practiceData().active;
  const ctx=a&&a.queue[a.index]===item.dataset.reopen?a:null;
  topicCard(item.dataset.reopen,ctx);
 }
});
