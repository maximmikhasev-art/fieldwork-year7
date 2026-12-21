// A project is an optional, playable application of each lesson. Keep the last
// two completed attempts separate from edits, ratings and retrieval scores.
const missions=Object.create(null);
function addMission(id,m){if(!ids.includes(id)||missions[id])throw Error('Duplicate project '+id);missions[id]=m;}
paths.fair='M3 21h18M5 21V11m14 10V11M3 9l3-6h12l3 6M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M9 9l1-6m5 6-1-6m-4 18v-5h4v5';
const sameValues=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fairLooks=[
 ['Sunset','#092447','#485991','#ffba6d','#a23614'],
 ['Sea glass','#002f44','#0d7878','#9adfcb','#0d5853'],
 ['Night sky','#091838','#373768','#b478ab','#4e3375'],
 ['Desert sun','#382c4f','#ad5552','#ffda71','#973b25']
];
function cleanFair(raw){
 const f={drafts:{},shelf:{},count:{},last:'',rounds:0,look:0,pins:{},pick:'',race:null};
 if(!raw||typeof raw!=='object')return f;
 const count=n=>Number.isInteger(n)&&n>=0&&n<=1000000?n:0;
 for(const id of ids){
  const m=missions[id];if(!m)continue;
  const shelf=Array.isArray(raw.shelf?.[id])?raw.shelf[id].slice(0,2):[];
  for(const item of shelf){
   if(!validDateText(item?.date)||!item.data)continue;
   const data=m.clean(item.data);
   if(m.check(data).ok)(f.shelf[id]??=[]).push({data,date:item.date});
  }
  if(f.shelf[id])f.count[id]=Math.max(count(raw.count?.[id]),f.shelf[id].length);
  const d=raw.drafts?.[id];
  if(d?.data)f.drafts[id]={data:m.clean(d.data),clue:!!d.clue};
 }
 if(f.drafts[raw.last]&&ids.includes(raw.last))f.last=raw.last;
 for(const g of catalogue)if(g.items.includes(raw.pins?.[g.id])&&f.shelf[raw.pins[g.id]])f.pins[g.id]=raw.pins[g.id];
 f.rounds=count(raw.rounds);
 f.look=Math.min(count(raw.look),f.rounds,3);
 if(bySubject(raw.pick))f.pick=raw.pick;
 if(raw.race)f.race=readRaceDraft(raw.race);
 return f;
}
function fairData(){return state.fair??=cleanFair(null);}
function logRound(topicIds){
 const f=fairData();
 f.rounds=Math.min(1000000,f.rounds+1);
 const g=cardIndex.get(topicIds[0])?.subject;
 if(bySubject(g))f.pick=g;
}
function roundPrize(){
 const f=fairData();
 const msg=f.rounds<4?'You opened the '+fairLooks[f.rounds][0]+' sky. Choose it for your exhibition.':'Your exhibition now has '+f.rounds+' practice stars. Each one marks a finished round.';
 return '<div class="fp-prize">'+emblem('fair')+'<div><b>New practice star</b><p>'+esc(msg)+'</p><button class="textbtn" data-go="fair">Visit my fair '+icon('next')+'</button></div></div>';
}
const exhibitPaths={
 mathematics:'M3 17 11 4l10 13Z M8 17l3-5 3 5 M5 21h14',
 physics:'M14 2 4 14h7l-1 8 10-13h-7Z',
 chemistry:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10m-6 3h.4',
 biology:'M21 3C8 3 2 6 5 16c6 7 16 2 16-13ZM3 21l13-13M9 15V9m3 3h5',
 english:paths.journal,geography:'m2 19 7-13 4 8 3-5 6 10ZM6 12h6m2 1h4',
 history:'M2 9 12 3l10 6ZM3 21h18M5 18h14M6 12v6m6-6v6m6-6v6',
 ict:'m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 arabic:'M5 4h14q2 0 2 2v9q0 2-2 2h-7l-5 4v-4H5q-2 0-2-2V6q0-2 2-2M7 9h10m-7 4h7',
 fair:'M12 2l3 6.5 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'
};
function emblem(id){return '<span class="fp-medal"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+exhibitPaths[id]+'"/></svg></span>';}
function made(id){return fairData().shelf[id]?.[0];}
function projectLink(id,txt){
 if(!missions[id])return '';
 return '<button class="textbtn fp-link" data-play="'+id+'">'+esc(txt||missions[id].title)+icon('next')+'</button>';
}
function projectTile(id){
 const d=fairData().drafts[id],m=missions[id];
 if(!m)return '';
 return '<button class="fp-tile" data-play="'+id+'"><div class="eyebrow">'+(d?'Continue':made(id)?'View my exhibit':'Play')+'</div><strong>'+esc(m.title)+'</strong><span>'+esc(m.description)+'</span>'+icon('next')+'</button>';
}
function recordProject(id,data,update=false){
 const f=fairData(),g=parentOf(id),now={data:JSON.parse(JSON.stringify(data)),date:schoolDay()};
 if(!missions[id].check(now.data).ok)throw Error('Incomplete exhibit');
 const older=made(id);
 if(!older||!update){
  f.shelf[id]=older?[now,older]:[now];
  f.count[id]=(f.count[id]||0)+1;
 }else f.shelf[id][0]=now;
 f.pick=g.id;f.pins[g.id]=id;
 delete f.drafts[id];
 if(f.last===id)f.last='';
 save();
}
function openProject(id,replay=false,exhibit=false){
 if(!exhibit)rememberActivity(id,"create");
 const m=missions[id];if(!m)return;
 if(id==='race')return openPhoto(replay,exhibit);
 const f=fairData(),g=parentOf(id);
 if(made(id)&&(exhibit||(!f.drafts[id]&&!replay)))return displayProject(id);
 state.featured=null;
 const d=f.drafts[id]??={data:m.init(f.count[id]||0),clue:false};f.last=id;f.pick=g.id;save();
 transition('fair','<div class="narrow fp-narrow"><div class="actionbar"><button class="back" data-fair-group="'+g.id+'">'+icon('back')+'My fair</button><button class="textbtn" id="fp-stop">'+icon('pause')+'Pause</button></div><section class="panel fp-play arrive"><div class="eyebrow">'+esc(g.name)+' · '+esc(subjects[id].skill)+'</div><h1>'+esc(m.title)+'</h1><div id="fp-body"></div><div id="fp-help"></div><div class="feedback" id="fp-reply" hidden tabindex="-1" role="status"></div><div class="row fp-checks"><button class="btn primary" id="fp-submit">'+esc(m.action||'Check my answer')+'</button><button class="textbtn" id="fp-clue">Give me a clue</button></div></section>'+localNote()+'</div>',m.title);
 const root=byId('fp-body'),msg=byId('fp-reply');
 let detach;
 function paint(){
  if(typeof detach==='function')detach();
  const before=document.activeElement,sel='input,button,textarea,select,[tabindex="0"]';
  const index=[...root.querySelectorAll(sel)].indexOf(before);
  root.innerHTML=m.render(d.data,false);
  detach=m.setup(root,d.data,(patch,redraw=true)=>{
   if(!root.isConnected||f!==fairData())return;
   Object.assign(d.data,patch);save();msg.hidden=true;
   if(redraw)paint();
  });
  if(index>=0){
   let target=(before.id&&byId(before.id))||[...root.querySelectorAll(sel)].find(b=>Object.keys(before.dataset).length&&sameValues(before.dataset,b.dataset))||root.querySelectorAll(sel)[index];
   if(target?.disabled)target=[...root.querySelectorAll(sel)].find(button=>!button.disabled);
   target?.focus({preventScroll:true});
  }
 }
 cleanup=()=>{if(typeof detach==='function')detach();};
 function help(){
  byId('fp-help').innerHTML=d.clue?'<div class="clue" tabindex="-1"><b>Clue</b>'+esc(typeof m.hint==='function'?m.hint(d.data):m.hint)+'</div>':'';
  byId('fp-clue').textContent=d.clue?'Hide clue':'Give me a clue';
 }
 byId('fp-clue').onclick=()=>{d.clue=!d.clue;save();help();if(d.clue)reveal(byId('fp-help').firstChild);};
 byId('fp-stop').onclick=()=>{save();home();};
 byId('fp-submit').onclick=()=>{
  const outcome=m.check(d.data);
  if(!outcome.ok){msg.hidden=false;msg.innerHTML='<b>Try this</b>'+esc(outcome.message);reveal(msg);return;}
  recordProject(id,d.data);displayProject(id,0,true);
 };
 paint();help();
}
function displayProject(id,i=0,fresh=false){
 const f=fairData(),m=missions[id],g=parentOf(id),versions=f.shelf[id];
 if(!versions?.[i])return openProject(id);
 const item=versions[i],other=versions[1-i];
 const action=f.drafts[id]?'Resume my next version':'Make another version';
 transition('fair','<div class="narrow fp-narrow"><div class="actionbar"><button class="back" data-fair-group="'+g.id+'">'+icon('back')+'My fair</button><button id="fp-print" class="textbtn">Print exhibit</button></div><section class="panel fp-play fp-earned"><div class="fp-title">'+emblem(g.id)+'<div><div class="eyebrow">'+(fresh?'New exhibit saved':(i?'Previous version':'On display')+' · '+esc(formatDate(item.date)))+'</div><h1>'+esc(m.title)+'</h1></div></div><div class="feedback good"><b>'+esc(m.summary(item.data))+'</b>'+esc(m.check(item.data).message)+'</div><div class="button-line fp-done"><button class="btn primary" data-fair-group="'+g.id+'">See my fair'+icon('next')+'</button><button class="btn soft" data-remake="'+id+'">'+action+'</button><button class="textbtn" data-quiz="'+id+'">'+nextReviewLabel(id)+'</button></div>'+
 (other?'<div class="fp-diff"><b>'+(i?'Latest':'Previous')+' version</b><p>'+esc(m.summary(other.data))+'</p><button id="fp-compare" class="textbtn">View '+(i?'latest':'previous')+' version</button></div>':'')+
 pathNext(id)+'<div class="fp-frozen">'+m.render(item.data,true)+'</div></section>'+localNote()+'</div>',m.title);
 main.querySelectorAll('.fp-frozen button,.fp-frozen select,.fp-frozen input,.fp-frozen textarea').forEach(e=>e.disabled=true);
 if(id==='rhythm') {
  const area=main.querySelector('.fp-frozen');
  const model={...item.data,beat:-1};
  const replay=()=>{
    area.innerHTML=m.render(model,true);
    if(area.querySelector('[data-pt="step"]'))m.setup(area,model,patch=>{
      Object.assign(model,patch);replay();area.querySelector('[data-pt="step"]')?.focus({preventScroll:true});
    });
  };
  replay();
 }
 if(other)byId('fp-compare').onclick=()=>displayProject(id,1-i);
 byId('fp-print').onclick=()=>window.print();
}
function fairPanel(){
 const f=fairData(),saved=ids.filter(made),run=ids.filter(id=>f.drafts[id]);
 if(!saved.length&&!run.length&&!f.rounds)return '';
 return '<div class="fp-hall"><div class="gridhead"><h2>My exhibits</h2><button data-go="fair" class="textbtn">Visit the fair'+icon('next')+'</button></div><div class="fp-list">'+saved.map(id=>'<button class="fp-record" data-exhibit="'+id+'">'+emblem(parentOf(id).id)+'<span><strong>'+esc(missions[id].title)+'</strong><small>'+esc(missions[id].summary(made(id).data))+'</small></span>'+icon('next')+'</button>').join('')+run.map(id=>projectLink(id,'Continue · '+missions[id].title)).join('')+'</div></div>';
}
function decorations(count){
 // One light per completed practice round, then a new string for each group of 24.
 let dots='';
 for(let i=0;i<24;i++){
  const x=15+30*i,y=20+(1-Math.pow((i%12-5.5)/5.5,2))*29;
  dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(i<count?5:3)+'" fill="'+(i<count?'#ffdb79':'#c3dbea')+'" opacity="'+(i<count?1:0.5)+'"/>';
 }
 return '<svg aria-hidden="true" viewBox="0 0 720 70"><path d="M15 20Q180 78 345 20L375 20Q540 78 705 20" fill="none" stroke="#fff8" stroke-width="1.6"/>'+dots+'</svg>';
}
function fairView(){
 const f=fairData(), g=bySubject(f.pick)||catalogue[0];
 const finished=catalogue.filter(a=>a.items.some(made)),n=finished.length;
 const marks=n===9?'All nine subjects on display':n+' of 9 subjects on display';
 const lights=fairLooks[f.look];
 const stalls=catalogue.map(sub=>{
  const has=sub.items.some(made),active=sub===g;
  return '<button class="fp-stall" aria-pressed="'+active+'" data-fair-group="'+sub.id+'">'+emblem(sub.id)+'<span>'+esc(sub.name)+'</span><small>'+(has?icon('tick')+' On display':sub.items.some(id=>f.drafts[id])?'In progress':'Open')+'</small></button>';
 }).join('');
 const images=g.items.filter(made),display=images.includes(f.pins[g.id])?f.pins[g.id]:images[0];
 const review=g.items.filter(id=>checkEvidence(id).later>0);
 const work=display?'<section class="fp-featured"><div class="fp-summary"><div class="eyebrow">On display</div><h3>'+esc(missions[display].title)+'</h3><p>'+esc(missions[display].summary(made(display).data))+'</p><button class="textbtn" data-exhibit="'+display+'">View my work'+icon('next')+'</button></div><img alt="" src="'+art[display]+'"></section>':'';
 const choose=images.length>1?'<div class="fp-pin"><b>Choose your display</b><div class="button-line">'+images.map(id=>'<button data-pinwork="'+id+'" aria-pressed="'+(display===id)+'" class="btn">'+esc(missions[id].title)+'</button>').join('')+'</div></div>':'';
 const sky=fairLooks.map((s,i)=>i<=f.rounds?'<button class="btn" aria-pressed="'+(i===f.look)+'" data-sky="'+i+'">'+s[0]+'</button>':'').join('');
 transition('fair','<div class="fp-fair"><section class="fp-scene" style="--sky:'+lights[1]+';--horizon:'+lights[2]+';--glow:'+lights[3]+'"><img alt="" class="fp-scenery" src="'+art.english+'">'+decorations(f.rounds?((f.rounds-1)%24)+1:0)+'<div class="fp-skytext"><h1>Muscat Discovery Fair</h1><p>'+marks+' · '+f.rounds+' practice '+(f.rounds===1?'star':'stars')+'</p></div></section>'+
  '<div class="fp-skyrow"><span>Finish a project to display it here. Each practice round lights a star.</span><details><summary>Choose the sky</summary><div class="button-line">'+sky+'</div><p class="fineprint">'+(f.rounds<3?'Finish a topic round to open '+fairLooks[f.rounds+1][0]+'.':'You can choose any sky.')+'</p></details></div>'+
  '<div class="fp-stalls" aria-label="Choose a subject">'+stalls+'</div><section id="fp-section"><div class="gridhead"><h2 tabindex="-1" id="fp-group-name">'+groupTitle(g)+'</h2><button class="textbtn" data-subject="'+g.id+'">Guided activities '+icon('next')+'</button></div>'+work+choose+
  (review.length?'<div class="fp-recall">'+icon('tick')+' You solved a new example on another day · '+esc(review.map(id=>subjects[id].skill).join(', '))+'</div>':'')+
  '<div class="fp-tiles">'+g.items.map(projectTile).join('')+'</div></section>'+
  (n?'<div class="fp-tour"><button class="btn primary" id="showcase">Open my exhibition '+icon('next')+'</button><span class="fineprint">Choose one exhibit per subject. Print or show it on this screen.</span></div>':'')+
  studios.log(true)+localNote()+'</div>','My fair');
 if(n)byId('showcase').onclick=showcase;
}
function showcase(){
 const f=fairData();
 const pins=catalogue.map(g=>f.pins[g.id]||g.items.find(made)).filter(Boolean);
 const scene=fairLooks[f.look];
 transition('fair','<div class="narrow"><div class="actionbar"><button class="back" data-go="fair">'+icon('back')+'My fair</button><button class="textbtn" id="fp-print">Print exhibition</button></div><section class="fp-scene" style="--sky:'+scene[1]+';--horizon:'+scene[2]+';--glow:'+scene[3]+'"><img class="fp-scenery" alt="" src="'+art.english+'">'+decorations(f.rounds?((f.rounds-1)%24)+1:0)+'<div class="fp-skytext"><h1>My Muscat exhibition</h1><p>'+pins.length+' of 9 subjects · '+f.rounds+' practice '+(f.rounds===1?'star':'stars')+'</p></div></section><div class="fp-display">'+pins.map(id=>'<section class="fp-piece"><img src="'+art[id]+'" alt=""><div><div class="eyebrow">'+esc(parentOf(id).name)+'</div><h2>'+esc(missions[id].title)+'</h2><p>'+esc(missions[id].summary(made(id).data))+'</p><button class="textbtn" data-exhibit="'+id+'">Open exhibit'+icon('next')+'</button></div></section>').join('')+'</div></div>','My exhibition');
 byId('fp-print').onclick=()=>window.print();
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||b.disabled)return;
 const a=b.dataset;
 if(a.play||a.remake||a.exhibit)openProject(a.play||a.remake||a.exhibit,!!a.remake,!!a.exhibit);
 if(a.fairGroup||a.pinwork||a.sky!==undefined){
  const f=fairData();
  if(a.fairGroup)f.pick=a.fairGroup;
  if(a.pinwork)f.pins[parentOf(a.pinwork).id]=a.pinwork;
  if(a.sky!==undefined)f.look=+a.sky;
  const inside=b.classList.contains('fp-stall');
  save();fairView();
  if(a.sky!==undefined){main.querySelector('.fp-skyrow details').open=true;main.querySelector('[data-sky="'+a.sky+'"]').focus({preventScroll:true});}
  else if(inside||a.pinwork){byId('fp-group-name').focus({preventScroll:true});if(byId('fp-section').getBoundingClientRect().bottom>innerHeight)byId('fp-section').scrollIntoView({block:'start'});}
 }
});
