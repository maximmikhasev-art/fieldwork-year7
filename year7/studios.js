// Self-contained lessons share the pupil profile, not a second login or gradebook.
// Persist indices and compact drawings only. Never store generated markup or keys.
const studios=(()=>{
 const subjects=[...catalogue,{id:'art',name:'Art & Design'},{id:'drama',name:'Drama'}];
 const skills={mathematics:'Algebra & substitution',physics:'Forces, speed & graphs',chemistry:'Elements & compounds',biology:'Life & classification',english:'Reading & redrafting',geography:'Changing cities',history:'China & the Silk Roads',ict:'Computing · Excel & Sheets',arabic:'Language in daily life',art:'Cubism & composition',drama:'Silent cinema'};
 const byIdMap=new Map(studioPacks.map(s=>[s.id,s]));
 const find=id=>byIdMap.get(id);
 const packs=g=>[...term.pool(g),...studioPacks.filter(s=>s.subject===g&&!term.includes(s))];
 const name=g=>g==='term-ict'?'Spreadsheet check':g.startsWith('term-')?'Term 1 · '+name(g.slice(5)):g==='ict'?'Computing':subjects.find(x=>x.id===g)?.name||'All subjects';
 let returnTo=null;
 const phases=['Experiment','Worked example','Practise','Create'];
 const palette=['#193847','#b14134','#08776c','#d38917','#5d51a1','#e98474','#1478ab'];
 const safe=(x,high=1000000)=>Number.isSafeInteger(x)&&x>=0&&x<=high?x:0;
 const clip=(x,n)=>typeof x==='string'?x.slice(0,n):'';
 const active=()=>state.studios;
 const get=id=>active().work[id]||{};
 const done=id=>!!get(id).sets;
 const ownArt=s=>['art','drama'].includes(s.subject);
 const button=(id,label,p='',cls='btn primary')=>'<button class="'+cls+'" data-lab="'+id+'" data-part="'+p+'">'+esc(label)+icon('next')+'</button>';
 const allBtn=(label='All studios')=>'<button class="textbtn" data-studios="index">'+esc(label)+icon('next')+'</button>';
 const mixButton=(g,label)=>'<button class="btn soft" data-studio-mix="'+g+'">'+icon('shuffle')+esc(label)+'</button>';
 const groupLink=g=>'<button class="back" data-studio-sub="'+g+'">'+icon('back')+esc(name(g))+'</button>';
 function cleanRound(raw,only){
  if(!Array.isArray(raw?.items)||raw.items.length!==3||!raw.items.every(q=>find(q?.id)&&(!only||q.id===only)&&safe(q.n)===q.n))return null;
  const items=raw.items.map(q=>({id:q.id,n:q.n}));
  const pos=safe(raw.pos,3);
  if(pos<3&&!raw.revision&&items[pos].id.startsWith('ict-')){
   raw={...raw,answer:'',hint:false,reveal:false,attempts:0,won:false};
  }
  return {items,pos,revision:2,group:subjects.some(g=>g.id===raw.group||'term-'+g.id===raw.group)||raw.group==='term-all'?raw.group:'all',solo:safe(raw.solo,Math.min(3,pos+Number(!!raw.won))),won:pos<3&&raw.won===true,attempts:safe(raw.attempts),answer:clip(raw.answer,100),hint:!!raw.hint,reveal:!!raw.reveal};
 }
 function cleanRecord(s,r){
  const val=s.controls.map((c,j)=>safe(r?.val?.[j],c.choices.length-1));
  return {val,opened:r?.opened===true||r?.opened==null&&!!r?.val,sheet:ownSheet.clean(r?.sheet),project:ownSheet.clean(r?.project),tools:Array.isArray(r?.tools)?r.tools.slice(0,8).map(x=>clip(x,60)):[],phase:safe(r?.phase,3),step:safe(r?.step,s.steps.length-1),changed:!!r?.changed,read:!!r?.read,
   n:safe(r?.n),sets:safe(r?.sets),points:safe(r?.points),solo:safe(r?.solo),help:safe(r?.help),seen:safe(r?.seen),
   draft:clip(r?.draft,900),first:clip(r?.first,900),marked:s.criteria.map((_,j)=>!!r?.marked?.[j]),made:!!r?.made,
   lines:ownArt(s)&&Array.isArray(r?.lines)?r.lines.slice(0,90).filter(v=>typeof v==='string'&&/^[0-6](?:[0-9a-f]{4}){1,100}$/.test(v)):[],
   set:cleanRound(r?.set,s.id)};
 }
 function clean(raw){
  const work={};
  for(const s of studioPacks)if(raw?.work?.[s.id])work[s.id]=cleanRecord(s,raw.work[s.id]);
  const mix=cleanRound(raw?.mix);
  return {work,last:work[raw?.last]&&find(raw.last)?raw.last:raw?.last==='mix'&&mix?'mix':'',mix,turn:safe(raw?.turn),mixSets:safe(raw?.mixSets)};
 }
 const ensure=s=>active().work[s.id]??=cleanRecord(s,null);
 const icons={
  mathematics:'M4 6h8M8 2v8m6-5 6 6m0-6-6 6M3 17h8m4-2h6m-6 4h6',
  physics:'M2 13h6l4-10 4 17 3-7h3',chemistry:'M8 3h8m-6 0v7l-6 9q0 2 2 2h12q2 0 2-2l-6-9V3M7 15h10',
  biology:'M4 20Q0 4 21 3Q21 24 4 20ZM3 21l12-12',english:'M3 4q5-2 9 2 5-4 9-2v15q-5-2-9 2-5-4-9-2ZM12 6v15',
  geography:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6 3V5',history:'M2 8l10-6 10 6ZM2 21h20M5 11v7m7-7v7m7-7v7',
  ict:'M2 4h20v13H2Zm6 17h8m-4 0v-4M7 13V9m5 4V7m5 6v-2',
  arabic:'M3 4h18v13H9l-5 4v-4H3ZM8 9h8m-6 4h6',art:'M3 20 5 14 17 2l5 5-12 12ZM5 14l5 5M14 5l5 5',
  drama:'M3 7l18-4v5L3 12ZM3 12h18v9H3ZM7 6l4 4m3-5 4 4'
 };
 const symbol=g=>'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[g]+'"/></svg>';
 const patch=g=>'<span class="st-medal" aria-hidden="true">'+symbol(g)+'</span>';
 const award=s=>get(s.id).sets?'★ '+get(s.id).sets+(get(s.id).sets===1?' round':' rounds'):get(s.id).points?get(s.id).points+' correct':get(s.id).val?'Resume':'';
 const list=(g,heading=true)=>{
  const core=term.pool(g),more=packs(g).filter(s=>!term.includes(s)).sort((a,b)=>Number(b.id==='ict-copy')-Number(a.id==='ict-copy'));
  const block=(rows,start=1)=>'<div class="st-rows">'+rows.map((s,j)=>'<button data-lab="'+s.id+'" class="st-row"><span class="st-num">'+(done(s.id)?'★':String(j+start).padStart(2,'0'))+'</span><span><b>'+esc(s.title)+'</b><small>'+esc(s.goal)+'</small>'+(award(s)?'<em>'+esc(award(s))+'</em>':'')+'</span>'+icon('next')+'</button>').join('')+'</div>';
  const content=g==='ict'?block(core.slice(0,4))+'<p class="term-divider">Next in the class plan</p>'+block(core.slice(4),5):block(core);
  return '<section class="st-index"><div class="st-line"><h2 '+(heading?'id="st-subtitle" tabindex="-1"':'')+'>'+term.title(g)+'</h2>'+mixButton(core.length?'term-'+g:g,g==='ict'?'3 questions on skills 1–4':'Practise 3 questions')+'</div>'+
   '<p class="term-lead">'+esc(term.lines[g])+'</p>'+(core.length?content:'')+
   (g==='ict'?'<div class="term-download">'+term.download()+'<span>Six tabs with exercises and worked answers</span></div>':'')+
   (more.length?(core.length?'<h3 class="term-divider">'+(g==='ict'?'Optional · further digital skills':'Further practice')+'</h3>':'')+block(more):'')+'</section>';
 };
 function primary(g){
  const rows=term.pool(g),last=active().last;
  const next=rows.find(s=>s.id===last&&(!done(s.id)||get(s.id).phase===3&&!get(s.id).made))||rows.find(s=>!done(s.id))||rows[0];
  if(!next)return button(packs(g).find(s=>s.id===last)?.id||packs(g)[0].id,rows.length?'Start here':'Open language practice');
  return button(next.id,(get(next.id).opened?'Continue · ':'Start · ')+next.title);
 }
 const cover=g=>{
  const clip=g==='drama';
  const picture=clip?'<rect width="370" height="230" fill="#192d44"/><path fill="#f4c067" d="M175 0 85 230H300L202 0Z"/><path fill="#8f2b40" d="M0 0H159Q127 94 55 115L113 230H0ZM370 0H211Q243 94 315 115L257 230H370Z"/><g stroke="#ef9875" stroke-width="8" fill="none"><path d="M53 0Q36 85 14 115M96 0Q90 85 36 115M317 0Q334 85 356 115M274 0Q280 85 334 115"/></g><g transform="rotate(-10 185 115)"><rect x="108" y="87" width="154" height="94" rx="9" fill="#132638"/><path d="M110 94H260M110 74L254 34" fill="none" stroke="#14273b" stroke-width="24"/><path d="M110 94H260M110 74L254 34" fill="none" stroke="#ffefd7" stroke-width="18" stroke-dasharray="21 16"/><path d="M164 120V163L204 141Z" fill="#fff5c7"/></g>':
  '<rect width="370" height="230" fill="#ffdb87"/><path fill="#24415a" d="M0 0H91L199 230H0Z"/><path fill="#dc6446" d="M0 184 317 0H370V230L261 187 163 230Z"/><path fill="#23685c" d="M21 72 190 160 78 212ZM204 146 370 35 297 211Z"/><path d="M95 73 238 42 216 190 139 176Z" fill="#fff5d4" stroke="#203248" stroke-width="5"/><path d="M171 60 186 183 216 190 238 42Z" fill="#6bc0bc"/><ellipse cx="165" cy="59" rx="74" ry="25" fill="#fff7df" stroke="#223242" stroke-width="5" transform="rotate(-12 165 59)"/><ellipse cx="165" cy="59" rx="57" ry="14" fill="#7a3c39" transform="rotate(-12 165 59)"/><path d="M239 77Q329 83 221 147" stroke="#203248" fill="none" stroke-width="15"/><path d="M91 145 144 132 194 197 134 181Z" fill="#e6953a"/>';
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 230">'+picture+'</svg>');
 };
 const extras=()=>subjects.slice(9).map(g=>'<button class="s-card" data-studio-sub="'+g.id+'"><img src="'+cover(g.id)+'" alt=""><span class="s-content"><strong>'+esc(g.name)+'</strong><span class="st-feature">'+esc(skills[g.id])+'</span><span>'+packs(g.id).length+' studios</span></span>'+icon('next')+'</button>').join('');
 function index(g='all'){
  const single=g!=='all';
  const links=subjects.map(x=>'<button class="btn soft" data-stroll="'+x.id+'">'+symbol(x.id)+esc(x.name)+'</button>').join('');
  const rows=subjects.filter(x=>!single||x.id===g).map(x=>'<section class="st-set"><div class="st-line"><h2 id="st-g-'+x.id+'" tabindex="-1">'+esc(x.name)+'</h2></div>'+list(x.id,false)+'</section>').join('');
  transition('subject','<div class="actionbar"><button class="back" data-go="today">'+icon('back')+'Today</button>'+(single?allBtn():mixButton('all','Mix all subjects'))+'</div>'+
   (single?'<section class="subject-heading map-head"><div><h1>'+esc(name(g))+'</h1>'+primary(g)+'</div><img alt="" src="'+cover(g)+'"></section>':
    '<h1>Learning studios</h1>'+search()+'<p class="lead">Try a model, see the method, practise and make something of your own.</p><div class="st-jumps">'+links+'</div>')+
   rows+(single?'<div class="st-line"><h2>More to try</h2>'+cardButton('more','Other subjects','textbtn')+'</div>':'')+localNote(),'Learning studios');attachSearch();
 }
 function studioCount(){return Object.values(active().work).filter(r=>r.sets).length;}
 function resume(){
  const {last,mix}=active(),s=find(last);
  if(last==='mix'&&mix&&mix.pos<3)return '<section class="st-continue"><div><b>Mixed practice</b> · Question '+(mix.pos+1)+' of 3</div><button class="btn primary" data-studios="mixed">Continue '+icon('next')+'</button></section>';
  if(!s)return '';
  const r=get(s.id);
  return '<section class="st-continue">'+patch(s.subject)+'<div><div class="eyebrow">'+esc(name(s.subject))+' · '+phases[r.phase]+'</div><b>'+esc(s.title)+'</b></div>'+button(s.id,'Continue')+'</section>';
 }
 const extrasById={
  'algebra-negative':'substitution with directed numbers negatives powers','algebra-grouping':'substitution fractions order of operations','algebra-terms':'simplifying expressions coefficients','algebra-products':'algebraic multiplication division fractions','algebra-notation':'algebraic notation expressions',
  'rover-forces':'balanced unbalanced resultant friction','harbour-graph':'distance time graph d-t graph speed','element-map':'periodic table atoms','particle-lens':'mixture atom molecule','formula-reader':'elements compounds',
  'art-viewfinder':'cubism sketch cup perspectives','art-collage':'cubism cubist sketch','art-gallery':'cubism artists','drama-mime':'silent movies film PIGES','drama-placards':'silent movies film comedy','drama-film':'silent movies film comedy',
  'crossing-town':'urbanisation industrial revolution','urban-share':'urbanisation population','green-city':'urbanisation sustainability sustainable cities','services-city':'urbanisation informal settlements',
  'english-redraft':'war horse imaginative writing diary feedback reflection','english-focus':'war horse imaginative writing paragraphs zoom','english-images':'war horse metaphor sensory devices','english-clauses':'tense punctuation',
  'ict-copy':'excel sheets copy formula absolute relative reference fill down fixed cost','ict-cells':'cell reference row column value labels','ict-functions':'sum min max minimum maximum average mean total basic functions range','ict-formulas':'add plus addition subtract subtraction minus division divide multiplication multiply product power exponent indices operators arithmetic formulas modelling copy duplicate','ict-lookup':'vlookup exact lookup','ict-if':'if condition threshold comparison','ict-charts':'charts column line bars graph',
  'ar-evidence':'fluent Arabic inference evidence قراءة استنتاج','algebra-area':'perimeter area rectangle expand single bracket distributive law factorise','algebra-table':'functions coordinates input output table gradient graphs substitution','algebra-compare':'substitution two variables decimal greatest value compare division directed numbers','megacity-growth':'megacity growth migration births natural increase population boundary','voyage-evidence':'voyage Columbus Spain Genoa 1492 Lepanto Taíno exploration silk trade banking','species-key':'classification dichotomous key','flight-forces':'lift thrust drag weight flight','substance-change':'properties chemical change mixture','art-research':'cubism artists evidence picasso braque musicians sketchbook','drama-rehearsal':'silent movies mime drama rehearsal poor wretch disastrous waiter tableau tableaux placards PIGES','ict-design':'presentation document formatting powerpoint',
  'polo-record':'marco polo silk roads','invention-film':'chinese inventions technology printing paper','life-signs':'living organisms characteristics mrs gren'
 };
 const normal=t=>t.toLowerCase().replace(/[-–·]/g,' ').trim();
 const keywords=s=>normal([s.title,s.goal,name(s.subject),s.id,extrasById[s.id]||'',s.subject==='ict'&&term.includes(s)?'spreadsheet spreadsheets excel google sheets':''].join(' '));
 function locate(t){
  const s=find(topicLinks.studio(t));
  return s?'<div class="st-link">'+button(s.id,'See the method · '+s.title,1,'textbtn')+'</div>':'';
 }
 const shelf=()=>'<button class="s-card" data-scope="more"><img alt="" src="'+art.rhythm+'"><span class="s-content"><strong>More subjects</strong><span class="st-feature">Music, design & more</span><span>'+cardsIn('more').length+' extra topics</span></span>'+icon('next')+'</button>';
 function search(){
  return '<section class="st-finder"><div class="st-search"><label for="st-search">Find a lesson</label><input class="line-input" type="search" id="st-search" autocomplete="off" maxlength="90" placeholder="Try SUM, speed, like terms…" aria-controls="st-matches"><button id="st-clear" class="textbtn" hidden>Clear</button></div><div aria-live="polite" id="st-matches"></div></section>';
 }
 function attachSearch(){
  const input=byId('st-search'),clear=byId('st-clear'),panel=byId('st-matches');
  if(!input)return;
  function update(){
   const word=normal(input.value);clear.hidden=!word;
   if(!word){panel.innerHTML='';return;}
   const terms=word.replace(/^=/,'').replace(/[()]/g,' ').split(/\s+/).filter(Boolean);
   const ok=str=>{
    const tokens=str.split(/[^\p{L}\p{N}]+/u);
    return terms.length&&terms.every(w=>tokens.some(t=>t===w||w.length>3&&(t.startsWith(w)||t+'s'===w)));
   };
   const labs=subjects.flatMap(x=>packs(x.id)).filter(s=>ok(keywords(s))).sort((a,b)=>Number(term.includes(b))-Number(term.includes(a)));
   const tasks=allCards.filter(t=>(!terms.includes('if')||topicLinks.terms(t).split(' ').includes('if'))&&ok(normal(t.title+' '+t.name+' '+t.strand+' '+topicLinks.terms(t))));
   panel.innerHTML='<b>'+labs.length+(labs.length===1?' studio':' studios')+' · '+tasks.length+(tasks.length===1?' short topic':' short topics')+'</b><div class="st-rows">'+
    labs.map(s=>button(s.id,name(s.subject)+' · '+s.title,'','st-row')).join('')+
    tasks.map(t=>'<button class="st-row" data-reopen="'+t.id+'">'+esc(t.name+' · '+t.title)+icon('next')+'</button>').join('')+'</div>'+
    (labs.length||tasks.length?'':'<p>Try a shorter word or choose a subject below.</p>');
  }
  input.oninput=update;clear.onclick=()=>{input.value='';update();input.focus();};
 }
 const gallery=['rover-forces','art-collage','harbour-graph','ict-functions','algebra-negative','english-focus','green-city','ar-clock','drama-film','element-map','species-clues','silk-relay'];
 function feature(offset=0){
  const pos=(Math.floor(Date.parse(schoolDay())/86400000)+offset)%gallery.length;
  const s=find(gallery[pos]),r=get(s.id);
  const v=r.val||s.controls.map(()=>0);
  return '<div class="st-cover" aria-hidden="true">'+s.model(v).split('</svg>')[0]+'</svg>'+'</div><div class="st-blurb"><div class="eyebrow">'+esc(name(s.subject))+' · Try today</div><h2>'+esc(s.title)+'</h2><p>'+esc(s.goal)+'</p><div class="st-actions">'+button(s.id,'Try the model',0)+'<button data-preview="'+(offset+1)+'" class="textbtn">'+icon('shuffle')+'Another idea</button></div></div>';
 }
 function home(ongoing){
  const recent=resume();
  return (ongoing?'':'<h1 class="st-hidden-title">Today</h1>')+
   recent+'<section class="st-tools">'+search()+'<div class="st-actions">'+mixButton('term-all','Term 1 · 3 questions')+'<button data-studios="index" class="btn soft">All '+studioPacks.length+' studios '+icon('next')+'</button></div></section>';
 }
 function beyond(ongoing){
  const n=studioCount(),bay=state.bay.last>=0;
  const dashboard=ongoing||bay||resume()?expedition.homeCard(true):
   '<div class="st-dashboard"><section id="st-highlight">'+feature()+'</section>'+expedition.homeCard(false).replace('<h1>','<h2>').replace('</h1>','</h2>')+'</div>';
  return (n?'<div class="st-track"><span>Studio badges · '+n+' of '+studioPacks.length+'</span><progress max="'+studioPacks.length+'" value="'+n+'"></progress><button class="textbtn" data-go="journal">My work '+icon('next')+'</button></div>':'')+'<section class="term-extra">'+dashboard+'<div class="st-actions">'+mixButton('all','Mix all topics')+'<button class="textbtn" id="mix">'+icon('shuffle')+'Surprise me</button></div></section>';
 }
 function log(fair=false){
  const rows=studioPacks.filter(s=>{const r=get(s.id);return fair?r.made||r.sets:r.opened||r.points;});
  if(!rows.length)return '';
  return '<section class="panel st-log"><div class="st-line"><h2>'+(fair?'My studio collection':'My studio work')+'</h2>'+allBtn()+'</div><p>'+studioCount()+' badges · '+active().mixSets+' mixed rounds</p><div class="st-log-grid">'+rows.map(s=>{
   const r=get(s.id);return '<button data-lab="'+s.id+'" data-part="'+(fair&&r.made?3:'')+'">'+(r.sets?patch(s.subject):symbol(s.subject))+'<span><b>'+esc(s.title)+'</b><small>'+r.solo+' of '+r.points+' correct without help'+(r.made?' · Creation saved':'')+'</small></span></button>';
  }).join('')+'</div></section>';
 }
 function draw(s,r){
  return '<div class="st-stage"><div class="st-visual" id="st-visual" aria-live="polite" aria-atomic="true">'+s.model(r.val)+'</div><div class="st-controls"><h2>Try a change</h2>'+
   s.controls.map((c,j)=>'<fieldset><legend>'+esc(c.label)+'</legend><div class="st-actions">'+c.choices.map((v,k)=>'<button type="button" data-lab-change="'+j+'-'+k+'" aria-pressed="'+(r.val[j]===k)+'">'+esc(v)+'</button>').join('')+'</div></fieldset>').join('')+
   '<p id="st-effect" role="status">'+(r.changed?'✓ You tested a change. Try comparing two settings.':'Choose a different setting and watch the result.')+'</p>'+button(s.id,'See the method',1)+'</div></div>';
 }
 function steps(s,r){
  const end=r.step>=s.steps.length-1;
  return '<div class="st-method"><div class="st-line"><h2>Worked example</h2><b>Step '+(r.step+1)+' of '+s.steps.length+'</b></div><ol>'+s.steps.slice(0,r.step+1).map(([title,body],j)=>'<li><b>'+esc(title)+'</b><p dir="auto">'+esc(body)+'</p></li>').join('')+'</ol><div class="st-actions">'+(end?(r.set?.pos===3?'<button id="st-new-set" class="btn primary">Start a new round →</button>':button(s.id,r.set?.pos||r.set?.won?'Continue practice':'Try three questions',2)):'<button id="st-more" class="btn primary">Show next step '+icon('next')+'</button>')+(r.step?'<button class="textbtn" id="st-restart">Start example again</button>':'')+(!end?'<button class="textbtn" id="st-all">Show all steps</button>':'')+'</div></div>';
 }
 // Deterministic permutations survive a reload. Each example is reserved just
 // once, even when moving between a mixed round and an individual studio.
 function newRound(group,only=null){
  let pool=only?[only]:group==='all'?studioPacks:group.startsWith('term-')?term.review(group.slice(5)):packs(group);
  if(!pool.length)pool=packs(group.slice(5));
  const a=active(),turn=++a.turn;
  const order=pool.map((s,j)=>{
   const r=get(s.id);
   const gap=r.help||0;
   return {s,score:(!r.points?3:0)+(gap>0?4:0)+Math.min(8,turn-(r.seen||0))+(Math.random()*.8)};
  }).sort((a,b)=>b.score-a.score);
  const used=new Set(),items=[];
  for(let k=0;k<3;k++){
   const idx=(group==='all'||group==='term-all')&&!only?Math.max(0,order.findIndex(x=>!used.has(x.s.subject))):0;
   const {s}=order.splice(idx,1)[0]||{s:pool[k%pool.length]};
   used.add(s.subject);
   const r=ensure(s);r.seen=turn;
   items.push({id:s.id,n:r.n++});
  }
  return cleanRound({items,group});
 }
 const permute=(id,n,count)=>{
  let z=[...id].reduce((a,x)=>Math.imul(31,a)+x.charCodeAt(0)|0,Math.imul(n+13,7789));
  const ids=Array.from({length:count},(_,i)=>i);
  for(let i=count-1;i>0;i--){z=(Math.imul(1664525,z)+1013904223)>>>0;const j=Math.floor(z/4294967296*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
  return ids;
 };
 const number=x=>{const t=x.trim().replace(/[−–]/g,'-').replace(/٫/g,'.').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)?Number(t):NaN;};
 function practice(set,studio){
  if(set.pos===3){
   const rows=studio?term.pool(studio.subject):[],at=rows.indexOf(studio);
   const following=at>=0?rows[at+1]:null;
   const next=studio?button(studio.id,ownSheet.has(studio.id)||sheetProjects.has(studio.id)?'Make my sheet':'Create something',3)+(following?button(following.id,'Next lesson · '+following.title,'','btn soft'):''):allBtn();
   const goal=studio?'<p>You earned the '+esc(studio.title)+' badge. Replays keep it in your collection.</p>':'<p>Three skills revisited. You can practise each one in its studio.</p>';
   return '<section class="st-method st-done">'+(studio?patch(studio.subject):icon('tick'))+'<h2>Round complete</h2>'+goal+
    '<p><b>'+set.solo+' of 3</b> solved first time without a clue. Every correction counts as practice.</p>'+
    (studio?'':'<div class="st-actions">'+set.items.map(t=>button(t.id,find(t.id).title,0,'btn soft')).join('')+'</div>')+
    '<div class="st-actions">'+next+'<button class="btn soft" id="st-again">'+icon('shuffle')+'New round</button></div></section>';
  }
  const item=set.items[set.pos],s=find(item.id),q=s.make(item.n),answers=q.options;
  const options=q.formula?ownSheet.questions(q,set.answer):answers?permute(item.id,item.n,answers.length).map(j=>'<button type="button" class="st-opt" dir="auto" '+(/^[\u0600-\u06ff]/u.test(answers[j])?'lang="ar"':'')+' data-opt-index="'+j+'" aria-pressed="'+(set.answer===String(j))+'">'+esc(answers[j])+'</button>').join(''):
    '<label for="st-number">Your answer</label><div class="st-actions"><input type="text" class="line-input" id="st-number" inputmode="decimal" autocomplete="off" maxlength="44" value="'+esc(set.answer)+'"><button type="button" class="btn soft" id="st-minus" aria-label="Change sign">±</button></div>';
  const answer=(q.formula&&set.won?set.answer:q.formula)||(answers?answers[q.answer]:q.answer);
  return '<section class="st-method"><div class="st-line"><div class="eyebrow">'+esc(name(s.subject))+' · '+(set.pos+1)+' of 3</div><b>'+('★'.repeat(set.pos+Number(set.won)))+'</b></div>'+
   '<h2 class="st-q" dir="auto" '+(/^[\u0600-\u06ff]/u.test(q.q)?'lang="ar"':'')+'>'+esc(q.q)+'</h2>'+
   (set.won?'<div class="st-correct"><b>★ '+esc(answer)+'</b><p>'+esc(q.why)+'</p></div><button class="btn primary" id="st-next">'+(set.pos===2?'See my results':'Next question')+icon('next')+'</button>':
    '<form id="st-form"><div class="st-options">'+options+'</div><div class="st-actions"><button class="btn primary" type="submit">Check answer '+icon('tick')+'</button><button type="button" class="textbtn" id="st-hint">'+icon('idea')+'Hint</button><button type="button" class="textbtn" id="st-explain">Show solution</button></div></form>'+
    '<div id="st-response" role="status"></div><p id="st-tip" class="st-note"'+(set.hint?'':' hidden')+'>'+esc(q.hint)+'</p>'+
    '<div id="st-why" class="st-note"'+(set.reveal?'':' hidden')+'><b>'+esc(answer)+'</b><p>'+esc(q.why)+'</p><p>Enter the answer to complete this example with help.</p></div>')+'</section>';
 }
 function attachPractice(set,studio){
  const rerender=()=>studio?open(studio.id,2):mixed();
  if(set.pos===3){
   byId('st-again').onclick=()=>{
    if(studio)ensure(studio).set=newRound(studio.subject,studio);
    else active().mix=newRound(set.group);
    rerender();
   };
   return;
  }
  const item=set.items[set.pos],s=find(item.id),q=s.make(item.n);
  if(set.won){
   byId('st-next').onclick=()=>{
    set.pos++;set.won=false;set.answer='';set.hint=false;set.reveal=false;set.attempts=0;
    if(set.pos===3){if(studio)ensure(studio).sets++;else active().mixSets++;}
    rerender();
   };
   return;
  }
  const message=byId('st-response'),input=byId('st-number');
  const hold=value=>{set.answer=value;message.textContent='';save();};
  if(q.formula){const f=byId('st-formula');f.oninput=()=>hold(f.value);ownSheet.keys(f);}
  if(input){
   input.oninput=()=>hold(input.value);
   byId('st-minus').onclick=()=>{input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value;hold(input.value);input.focus();};
  }
  const buttons=main.querySelectorAll('[data-opt-index]');
  buttons.forEach(b=>b.onclick=()=>{
   buttons.forEach(c=>c.setAttribute('aria-pressed',String(b===c)));hold(b.dataset.optIndex);
  });
  function help(key,id){
   set[key]=true;
   const el=byId(id);el.hidden=false;el.scrollIntoView({block:'nearest'});save();
  }
  byId('st-hint').onclick=()=>help('hint','st-tip');
  byId('st-explain').onclick=()=>help('reveal','st-why');
  byId('st-form').onsubmit=e=>{
   e.preventDefault();
   if(q.formula){
    const error=ownSheet.check(q,set.answer);
    if(error){if(set.answer.trim())set.attempts++;message.textContent=error;message.scrollIntoView({block:'nearest'});save();return;}
   }else{
   const value=number(set.answer);
   if(!Number.isFinite(value)){message.textContent=q.options?'Choose an answer first.':'Enter a number. Use ± to change the sign.';return;}
   if(Math.abs(value-q.answer)>1e-8){
    set.attempts++;
    message.textContent=q.wrong?.[value]||q.hint;
    message.scrollIntoView({block:'nearest'});save();return;
   }
   }
   const r=ensure(s),solo=!set.hint&&!set.reveal&&!set.attempts;
   r.points++;if(solo){r.solo++;set.solo++;r.help=Math.max(0,r.help-1);}else r.help=Math.min(r.help+1,3);
   set.won=true;rerender();
  };
 }
 function mixed(group){
  const a=active();
  if(group&&a.mix&&a.mix.pos<3&&a.mix.group!==group){
   showDialog('Keep your current round?','<p>You have a round in progress. Starting another keeps your stars but replaces the remaining questions.</p><div class="st-actions"><button class="btn primary" id="st-keep">Continue current round</button><button class="btn soft" id="st-switch">Start '+esc(name(group))+'</button></div>');
   byId('st-keep').onclick=()=>{modal.close();mixed();};
   byId('st-switch').onclick=()=>{modal.close();a.mix=null;mixed(group);};
   return;
  }
  if(!a.mix||group&&a.mix.pos===3)a.mix=newRound(group||'all');
  const set=a.mix;a.last='mix';save();
  transition('revise','<div class="st-shell"><div class="actionbar">'+allBtn()+'<button class="textbtn" data-go="today">'+icon('pause')+'Pause</button></div><h1>'+esc(name(set.group))+' · Mixed practice</h1>'+practice(set,null)+localNote()+'</div>','Mixed practice');
  attachPractice(set,null);
 }
 const grid='<path d="M200 0V320M400 0V320M0 160H600" stroke="#70878a" stroke-dasharray="6 6" stroke-width="2"/>';
 function sketch(s,r){
  if(!ownArt(s))return '';
  return '<div class="st-drawing"><p>'+(s.subject==='drama'?'Sketch the poses or storyboard in order.':'Use the pencil to combine shapes and viewpoints.')+' You can also describe your plan below.</p><div class="st-actions">'+palette.map((color,i)=>'<button class="st-colour" data-ink="'+i+'" aria-label="'+['Navy','Red','Green','Gold','Purple','Coral','Blue'][i]+' pencil" aria-pressed="'+(i===0)+'" style="--pencil:'+color+'"></button>').join('')+'<button id="st-undo" class="btn soft">Undo stroke</button></div>'+
   '<svg role="img" aria-label="Drawing pad. Use a finger, pencil or mouse. You can write a description below instead." viewBox="0 0 600 320" id="st-pad"><rect width="600" height="320" fill="#fffdf5"/>'+(s.subject==='drama'?grid:'')+'<g id="st-strokes"></g></svg><p id="st-tool" role="status"></p></div>';
 }
 function attachPad(r){
  const pad=byId('st-pad'),ink=byId('st-strokes'),undo=byId('st-undo');
  if(!pad)return;
  let pen=0,stroke=null,pointer=null;
  function render(){
   const items=stroke?[...r.lines,stroke]:r.lines;
   ink.innerHTML=items.map(str=>{
    const pts=str.slice(1).match(/.{4}/g).map(t=>Math.round(parseInt(t.slice(0,2),16)*600/255)+' '+Math.round(parseInt(t.slice(2),16)*320/255));
    return '<path d="M'+pts.join('L')+'l.1 0" fill="none" stroke="'+palette[Number(str[0])]+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
   }).join('');
   undo.disabled=!r.lines.length;
  }
  const paletteButtons=main.querySelectorAll('[data-ink]');
  paletteButtons.forEach(b=>b.onclick=()=>{pen=Number(b.dataset.ink);paletteButtons.forEach(c=>c.setAttribute('aria-pressed',String(b===c)));});
  const encode=(v,size)=>Math.min(255,Math.max(0,Math.round(255*v/size))).toString(16).padStart(2,'0');
  function add(e){
   if(pointer!==e.pointerId)return;
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(pad.getScreenCTM().inverse());
   const t=encode(pt.x,600)+encode(pt.y,320);
   if(stroke.endsWith(t))return;
   if(stroke.length>=401)stroke=stroke[0]+stroke.slice(1).match(/.{4}/g).filter((_,i)=>i%2===0).join('');
   stroke+=t;render();
  }
  pad.onpointerdown=e=>{
   if(pointer!==null)return;
   if(r.lines.length>=90||r.lines.join('').length>=5200){byId('st-tool').textContent='The sketch is full. Undo a stroke to make room.';return;}
   pointer=e.pointerId;pad.setPointerCapture(pointer);stroke=String(pen);add(e);
  };
  pad.onpointermove=add;
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
   if(pointer!==e.pointerId)return;
   if(stroke?.length>=5)r.lines.push(stroke);
   stroke=null;pointer=null;render();save();
  };
  undo.onclick=()=>{r.lines.pop();byId('st-tool').textContent='';render();save();};render();
 }
 function make(s,r){
  return '<section class="st-method st-brief"><h2>Make it yours</h2><p>'+esc(s.apply)+'</p>'+(ownSheet.has(s.id)?ownSheet.worksheet(s,r,true):sheetProjects.has(s.id)?sheetProjects.html(s.id,r):sketch(s,r))+
   (r.first?'<div class="st-note"><b>My first draft</b><p dir="auto">'+esc(r.first)+'</p></div>':'')+
   '<label for="st-draft"><b>'+(r.first?'My redraft':'My work or plan')+'</b></label><textarea dir="auto" rows="5" class="line-input" id="st-draft" maxlength="900" placeholder="Write here or describe what you made on paper.">'+esc(r.draft)+'</textarea><p class="fineprint">Keep names and contact details out of your work.</p>'+
   (r.first?'':'<button class="textbtn" id="st-first">Keep this version and redraft</button>')+
   '<fieldset><legend>Check your own work</legend>'+s.criteria.map((c,j)=>'<label><input type="checkbox" data-st-criterion="'+j+'" '+(r.marked[j]?'checked':'')+'><span>'+esc(c)+'</span></label>').join('')+'</fieldset><div class="st-actions"><button class="btn primary" id="st-publish">'+(r.made?'View in my journal':'Add to my journal')+icon('next')+'</button><button class="btn soft" id="st-print">Print my work</button></div><p id="st-check" role="status"></p></section>';
 }
 function attachMake(s,r){
  if(ownSheet.has(s.id))ownSheet.mount(s,r,()=>{});
  else if(sheetProjects.has(s.id))sheetProjects.mount(s.id,r);
  else attachPad(r);
  byId('st-draft').oninput=e=>{r.draft=e.target.value;save();};
  if(!r.first)byId('st-first').onclick=()=>{
   if(!r.draft.trim()){byId('st-check').textContent='Write your first version above.';return;}
   r.first=r.draft;open(s.id,3);byId('st-draft').focus();
  };
  main.querySelectorAll('[data-st-criterion]').forEach(b=>b.onchange=()=>{r.marked[Number(b.dataset.stCriterion)]=b.checked;save();});
  byId('st-publish').onclick=()=>{
   const message=byId('st-check');
   const problem=ownSheet.has(s.id)?ownSheet.valid(s,r):sheetProjects.has(s.id)?sheetProjects.valid(s.id,r):'';
   if(problem){message.textContent=problem;message.scrollIntoView({block:'nearest'});return;}
   if(!r.lines.length&&!r.draft.trim()){message.textContent='First draw or write something to keep.';return;}
   if(!r.marked.every(Boolean)){message.textContent='Check each point above or keep working. Your draft is saved.';return;}
   r.made=true;save();journal();
  };
  byId('st-print').onclick=()=>{
   const copy=document.createElement('p');copy.className='st-print-copy';copy.dir='auto';copy.textContent=r.draft;
   byId('st-draft').after(copy);window.print();copy.remove();
  };
 }
 const instruments={
  'algebra-negative':[ownNumbers.lesson('algebra-negative'),'Try your own numbers'],'algebra-grouping':[ownNumbers.lesson('algebra-grouping'),'Try your own numbers'],'algebra-formulas':[ownNumbers.lesson('algebra-formulas'),'Try your own numbers'],
  'harbour-graph':[ownGraph,'Draw your own graph'],'survey-speed':[ownSpeed,'Try your own journey'],

 };
 function setupInstrument(kit,r,onChange){
  const box=byId('st-kit'),inputs=[...box.querySelectorAll('input')];
  if(r.tools.length===inputs.length+1)inputs.forEach((el,i)=>el.value=r.tools[i]);
  kit[0].mount();
  const formButtons=box.querySelectorAll('[data-own-form]');
  if(formButtons.length&&r.tools.length)formButtons[safe(Number(r.tools.at(-1)),5)].click();
  function remember(){
   onChange();r.tools=[...inputs.map(el=>el.value.slice(0,60)),box.querySelector('[data-own-form][aria-pressed=true]')?.dataset.ownForm||''];
   save();
  }
  box.addEventListener('input',remember);
  box.addEventListener('click',e=>{if(e.target.closest('button'))remember();});
  box.addEventListener('lostpointercapture',remember);
  byId('st-open-kit').onclick=()=>{box.focus({preventScroll:true});box.scrollIntoView({block:'start'});};
 }
 function open(id,part=''){
  const s=find(id);if(!s)return;
  const r=ensure(s);r.opened=true;active().last=s.id;
  if(part!=='')r.phase=safe(Number(part),3);
  if(r.phase===2&&!r.set)r.set=newRound(s.subject,s);
  const kit=r.phase===0?(s.id==='survey-speed'&&r.tools.length===7?[ownGraph,'Open my saved graph']:instruments[s.id]):null;
  const body=[()=>ownSheet.has(s.id)?ownSheet.worksheet(s,r,false):draw(s,r),()=>steps(s,r),()=>practice(r.set,s),()=>make(s,r)][r.phase]();
  save();
  transition('subject','<div class="st-shell"><div class="actionbar">'+groupLink(s.subject)+allBtn()+'<button class="textbtn" data-go="today">'+icon('pause')+'Pause</button></div>'+
   '<div class="st-line"><h1>'+esc(s.title)+'</h1>'+(kit?'<button id="st-open-kit" class="btn soft">'+kit[1]+' ↓</button>':'')+(r.sets?patch(s.subject):'')+'</div><p class="lead">'+esc(s.goal)+'</p><div class="st-tabs" role="group" aria-label="Lesson sections">'+
   phases.map((text,k)=>'<button data-lab="'+s.id+'" data-part="'+k+'" '+(r.phase===k?'aria-current="step"':'')+'><span>'+([r.changed,r.read,r.sets,r.made][k]?'✓':k+1)+'</span>'+text+'</button>').join('')+'</div><div id="st-content">'+body+'</div>'+(kit?'<div tabindex="-1" id="st-kit">'+kit[0].html()+'<div class="st-actions">'+button(s.id,'See the method',1)+'</div></div>':'')+localNote()+'</div>',s.title);
  function tick(i){const token=main.querySelectorAll('.st-tabs span')[i];if(token)token.textContent='✓';}
  if(kit)setupInstrument(kit,r,()=>{r.changed=true;tick(0);});
  if(r.phase===0&&ownSheet.has(s.id))ownSheet.mount(s,r,()=>{r.changed=true;tick(0);});
  function show(index){
   r.step=index;r.read||=index===s.steps.length-1;save();
   byId('st-content').innerHTML=steps(s,r);wire();if(r.read)tick(1);
   const last=main.querySelector('.st-method li:last-child');last.tabIndex=-1;last.focus({preventScroll:true});last.scrollIntoView({block:'nearest'});main.querySelector('.st-method .st-actions').scrollIntoView({block:'nearest'});
  }
  function wire(){
   if(byId('st-new-set'))byId('st-new-set').onclick=()=>{r.set=null;open(s.id,2);};
   if(byId('st-more'))byId('st-more').onclick=()=>show(r.step+1);
   if(byId('st-all'))byId('st-all').onclick=()=>show(s.steps.length-1);
   if(byId('st-restart'))byId('st-restart').onclick=()=>show(0);
  }
  if(r.phase===0)main.querySelectorAll('[data-lab-change]').forEach(b=>b.onclick=()=>{
   const [j,k]=b.dataset.labChange.split('-').map(Number);
   if(k===r.val[j])return;
   r.val[j]=k;r.changed=true;tick(0);
   b.parentElement.querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
   byId('st-visual').innerHTML=s.model(r.val);
   byId('st-effect').textContent='✓ You changed '+s.controls[j].label.toLowerCase()+'. What is different?';save();
  });
  if(r.phase===1)wire();
  if(r.phase===2)attachPractice(r.set,s);
  if(r.phase===3)attachMake(s,r);
 }
 function handle(d){
  if(d.preview){byId('st-highlight').innerHTML=feature(Number(d.preview));main.querySelector('[data-preview]').focus({preventScroll:true});}
  if(d.studios==='index'){returnTo=null;index();}
  if(d.studios==='mixed')mixed();
  if(d.studioMix)mixed(d.studioMix);
  if(d.studioSub){
   const previous=returnTo;
   if(bySubject(d.studioSub))subjectPage(d.studioSub);else index(d.studioSub);
   if(previous?.group===d.studioSub){
    const btn=main.querySelector('.st-row[data-lab="'+previous.id+'"]');
    if(btn){btn.focus({preventScroll:true});window.scrollTo(0,previous.y);}
   }
   returnTo=null;
  }
  if(d.stroll){const el=byId('st-g-'+d.stroll);el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}
  if(d.lab){
   if(!byId('st-content'))returnTo=main.querySelector('.subject-map,.subject-heading')&&main.querySelector('.st-row[data-lab="'+d.lab+'"]')?{group:find(d.lab)?.subject,id:d.lab,y:scrollY}:null;
   open(d.lab,d.part??'');
  }
 }
 function prep(){
  const mix=active().mix;
  return '<section class="st-revise">'+search()+'<h2>Three questions</h2><p>Choose a subject or mix class topics. Try a hint if you get stuck.</p><div class="st-actions">'+(mix&&mix.pos<3?'<button data-studios="mixed" class="btn primary">Continue · '+(mix.pos+1)+' of 3</button>':mixButton('term-all','Mix Term 1'))+allBtn()+'</div><div class="st-jumps term-revision">'+subjects.map(g=>mixButton(term.pool(g.id).length?'term-'+g.id:g.id,g.id==='arabic'?'Arabic · extra':g.id==='ict'?'Spreadsheets 1–4':name(g.id))).join('')+'</div></section>';
 }
 return {clean,extras,primary,home,beyond,list,handle,log,prep,skills,studioCount,allBtn,done,locate,shelf,attachSearch};
})();
