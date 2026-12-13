// Language, story and evidence workshops. All choices are local, including the
// first guess in a mystery. Each imported field is a bounded integer.
(() => {
 const asInt=(n,max,def=-1)=>Number.isInteger(n)&&n>=0&&n<=max?n:def;
 const result=(ok,message)=>({ok,message}),tryThis=message=>result(false,message),good=message=>result(true,message);
 const ar=s=>'<bdi dir="rtl" lang="ar">'+esc(s)+'</bdi>';
 const svg=(w,h,body)=>'<svg class="pw-visual" aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
 const wrap=body=>'<div class="pw">'+body+'</div>';
 const slip=(heading,t,cls='pw-slip')=>'<div class="'+cls+'"><strong>'+heading+'</strong>'+t+'</div>';
 function btn(k,v,label,on,cls=''){
   return '<button type="button" class="pw-btn '+cls+'" data-pw="'+k+'" data-pw-v="'+v+'"'+(on==null?'':' aria-pressed="'+on+'"')+'>'+label+'</button>';
 }
 function options(s,k,prompt,items,tall=false){
   return '<div role="group" aria-label="'+esc(prompt)+'"><span class="pw-header">'+esc(prompt)+'</span><div class="pw-choices">'+items.map((item,i)=>btn(k,i,tall?'<span aria-hidden="true" class="pw-mark">'+(s[k]===i?'✓':String.fromCharCode(i+65))+'</span><span>'+item+'</span>':item,s[k]===i,tall?'pw-full':'')).join('')+'</div></div>';
 }
 function registerPlay(id,fields,mission,action){
   function clean(raw){
     const out={v:asInt(raw?.v,1,0)};
     for(const [k,limit] of Object.entries(fields))out[k]=asInt(raw?.[k],limit);
     return out;
   }
   addMission(id,{...mission,clean,init:(n=0)=>clean({v:n%2}),setup(root,s,patch){
     root.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{
       const k=b.dataset.pw,v=Number(b.dataset.pwV);
       patch(action?action(s,k,v):{[k]:v});
     });
   }});
 }
 // Two simultaneous drafts. Both have the same subject and setting.
 const scenes=[
   {first:'A boat',verbs:['drifted','lurched','glided','jerked'],where:'by the pier.',second:'The ropes',sounds:['rattled','whispered','snapped','hummed']},
   {first:'A lantern',verbs:['swung wildly','swayed gently','shuddered','floated quietly'],where:'above the deck.',second:'The waves',sounds:['murmured','crashed','lapped','thundered']}
 ];
 const word=(array,i)=>i<0?'___':array[i];
 function line(s,n){
   const a=scenes[s.v];return a.first+' '+word(a.verbs,s['move'+n])+' '+a.where+' '+a.second+' '+word(a.sounds,s['noise'+n])+'.';
 }
 // Tide and light respond to the words chosen in each draft.
 const rough=(s,i)=>i>=0&&i%2!==s.v;
 function harbour(s,n){
   const m=rough(s,s['move'+n]),sound=s['noise'+n],w=sound>=0&&sound%2===s.v;
   const light=m?'#bdc6de':'#ffe6bf';
   let paths='';
   for(let i=0;i<3;i++)paths+='<path d="M-5 '+(72+i*10)+' '+Array(9).fill('q8 '+(w?-13:-3)+' 17 0t17 0').join(' ')+'" stroke="#c9f1ea" stroke-width="2" fill="none"/>';
   return svg(280,102,'<path fill="'+light+'" d="M0 0H280V102H0z"/><circle cx="58" cy="33" r="22" fill="#ffc05b"/><path fill="#9c8390" d="M0 51L27 34 48 47 102 21 159 46 234 16 280 34V71H0Z"/><path fill="#355a69" d="M0 45L59 56 123 38 166 49 208 40 280 48V72H0Z"/><path fill="#167c86" d="M0 62H280V102H0z"/>'+paths+
    '<g transform="translate(141 72) rotate('+(m?-10:1)+')"><path d="M-47 -9Q0 2 49 -13L36 6H-31Z" fill="#8a452f" stroke="#53291b" stroke-width="2"/><path d="M-43 -4L37 -2" stroke="#ffae56" stroke-width="3"/><path d="M-6 -58V-5" stroke="#2b2333" stroke-width="3"/><path fill="#fff9e6" d="M-9 -54L-37 -13L-9 -10ZM-3 -49L34 -16L-3 -10Z"/><path fill="#da573d" d="M-6 -57L13 -52L-6 -46Z"/><path fill="#ffbb38" stroke="#603a2a" d="M-11 -22h10v12h-10z"/></g><path stroke="#54302c" stroke-width="6" d="M219 51V89M261 51V89M212 61H280"/>'+(m?'<path stroke="#58567a" d="M26 6l-8 15m20-8-10 16m64-26-9 18m103-9-11 21M261 13l-9 17" stroke-width="2"/>':''));
 }
 registerPlay('english',{move0:3,noise0:3,move1:3,noise1:3},{
   title:'Two moods, one harbour',description:'Direct two versions of the same scene. Can a reader tell which feels tense?',
   hint:'Try “drifted” or “swayed gently” for a soft movement. Choose a sound that fits it. Make the other scene feel sudden or loud.',
   action:'Check my scenes',
   render(s,done){
     const a=scenes[s.v];
     return wrap((done?'':'<p>Choose a movement and a sound for each scene. Keep one calm and make the other tense. Watch the water and the sky change.</p>')+
       '<div class="pw-row">'+[0,1].map(n=>'<div class="pw-card" role="group" aria-label="'+(n?'Tense':'Calm')+' scene"><strong>'+(n?'Tense':'Calm')+'</strong>'+harbour(s,n)+'<p class="pw-quote" aria-live="polite">'+esc(line(s,n))+'</p>'+
       (done?'':options(s,'move'+n,'Movement',a.verbs)+options(s,'noise'+n,'Sound',a.sounds))+'</div>').join('')+'</div>'+
       '<p class="pw-note">Read both scenes aloud or silently. Which word changes the mood most for you?</p>');
   },
   check(s){
     for(const n of [0,1]){
       const m=s['move'+n],w=s['noise'+n],a=scenes[s.v];
       if(m<0||w<0)return tryThis('Complete the '+(n?'tense':'calm')+' scene. Each gap takes one choice.');
       if(rough(s,m)!==!!n)return tryThis('“'+a.verbs[m]+'” suggests '+(n?'a gentle motion. Try one that sounds sudden.':'a sudden movement. Which alternative feels smooth?'));
       if((w%2===s.v)!==!!n)return tryThis('The movement fits. “'+a.sounds[w]+'” suggests '+(n?'a softer sound. Try a stronger one.':'a sharp sound. Look for a quieter one.'));
     }
     return good('You changed the mood by changing the movement and sound. Both scenes still describe the same place.');
   }, summary:s=>'Calm • '+line(s,0)+' Tense • '+line(s,1)
 });
 // Alternate endings are mutually exclusive. The initial guess is low stakes.
 const files=[
   {intro:'Sami says this is his first visit to the cottage. He knows about the key behind the clock and the loose tile.',names:['An envelope','A photo album'],
    clues:['His aunt sent him a plan showing both the key and the tile.','A dated photo shows Sami inside the cottage last year.'],q:'Has Sami been inside before?'},
   {intro:'Noor says she has never been backstage. She finds a hidden switch behind the curtain without looking.',names:['A film still','A phone message'],
    clues:['Last year’s film shows Noor backstage using that switch.','A friend texted Noor the exact location of the switch.'],q:'Has Noor been backstage before?'}
 ];
 const findings=['A previous visit has direct support.','It could still be a first visit.','The clue proves this is a first visit.'];
 const initial=['I suspect an earlier visit.','Someone may have given directions.','I need another clue.'];
 function envelope(photo){
   return svg(100,78,photo?'<g transform="rotate(-7 48 40)"><rect x="9" y="6" width="82" height="66" rx="3" fill="#fff" stroke="#6f8995"/><rect x="15" y="12" width="70" height="48" fill="#516784"/><path fill="#ffcf7c" d="M23 21h23v23H23z"/><circle fill="#ca895b" cx="61" cy="28" r="9"/><path fill="#71c2b4" d="M45 60v-9a16 15 0 0 1 32 0v9Z"/><path stroke="#233848" d="M53 25q7-13 17 0" stroke-width="5"/></g>':'<path d="M6 31L50 2L94 31V71H6Z" fill="#d28348"/><rect x="16" y="14" width="68" height="46" rx="3" fill="white" stroke="#be844a"/><path d="M26 24h48M26 32h33" stroke="#728799" stroke-width="3"/><path d="M6 31L50 54L94 31V71H6Z" fill="#ffcc76" stroke="#be844a"/><circle cx="50" cy="53" r="8" fill="#ac4832"/>');
 }
 function ending(f,s,j,done){
   const a=(s.first+j)%2;
   return '<div class="pw-reveal"><div class="pw-call">'+envelope(a!==s.v)+'<div><strong>Ending '+(j+1)+' · '+f.names[a]+'</strong>'+f.clues[a]+'</div></div>'+
    (done?slip('My verdict',findings[s['claim'+j]],'pw-status'):options(s,'claim'+j,'What does this ending support?',findings,true))+'</div>';
 }
 registerPlay('english2',{idea:2,first:1,claim0:2,claim1:2},{
   title:'The second clue',description:'Make a first guess, then test it against two different endings.',
   hint:'A picture can show somebody in a place. Directions can explain someone’s knowledge, even if they have never visited.',
   action:'Check my verdicts',
   render(s,done){
     const f=files[s.v];
     let body=slip(f.q,f.intro);
     if(s.first<0) body+=options(s,'idea','What is your first thought? Any guess is fine.',initial,true);
     else body+=slip('First thought',initial[s.idea]||'I need another clue.','pw-status');
     if(s.idea>=0&&s.first<0) body+=options(s,'first','Open one clue first',f.names);
     if(s.first>=0){
       body+=ending(f,s,0,done);
       if(s.claim0>=0) body+='<p><strong>Rewind.</strong> In this version only the other clue exists. Read it on its own.</p>'+ending(f,s,1,done);
     }
     return wrap(body);
   },check(s){
     if(s.idea<0||s.first<0)return tryThis('Choose a first thought and open a clue. You can change your mind.');
     for(const i of [0,1]){
       const claim=s['claim'+i],note=(s.first+i)%2===s.v;
       if(claim<0)return tryThis('Choose a verdict for ending '+(i+1)+'.');
       if(claim!==(note?1:0))return tryThis('Ending '+(i+1)+' · '+(note?'Directions explain how someone could know the secret. Do they prove a visit happened or never happened?':'Look at where the person was last year. What does the image show?'));
     }
     return good('The directions leave room for several explanations. The image places the person there earlier. You changed your verdict with the evidence.');
   },summary(s){const f=files[s.v];return initial[s.idea]+' '+[0,1].map(i=>f.names[(s.first+i)%2]+' • '+findings[s['claim'+i]]).join(' ');}
 });
 // Classroom reconstruction using the same pottery types as the Qalhat lesson.
 const pots=['Chinese porcelain','Indian pottery','Omani pottery'];
 const origins=['China','India','Oman'];
 function bowl(n){
   const paint=['#e9f6fb','#fa9962','#ffcc65'][n],ink=['#24547a','#86322a','#894d26'][n];
   return svg(160,92,'<rect width="160" height="92" rx="9" fill="#efe7d3"/><ellipse cx="80" cy="79" rx="55" ry="7" fill="#213239" opacity=".12"/><g stroke="'+ink+'" fill="'+paint+'" stroke-width="2"><path d="M57 62v13q23 7 46 0V62"/><path d="M17 27q15 62 89 37 31-11 37-37Z"/><ellipse cx="80" cy="27" rx="63" ry="11"/><ellipse cx="80" cy="27" rx="53" ry="6" fill="'+ink+'" fill-opacity=".23"/><path d="M24 40q56 13 112 0m-10 13q-46 14-92 0" fill="none"/>'+Array.from({length:7},(_,i)=>'<g transform="translate('+(39+13*i)+' '+(51-(3-i)**2/2)+')">'+['<path d="M-5 0Q1-8 5 0Q0 7-5 0" fill="'+ink+'"/>','<path d="M-6 -4L0 4L6 -4" fill="none"/>','<circle r="3"/>'][n]+'</g>').join('')+'</g>');
 }
 const firstLabels=['Everything here came from one place.','This piece reached Oman from abroad.','The maker personally brought it here.'];
 const unknowns=['Who carried these pieces?','Were they found in Qalhat?','Which exact route did each take?'];
 function pairLabel(){return ['Both pieces came from abroad.','One piece came from abroad and one was made in Oman.','Both travelled together on one ship.'];}
 function second(s){return s.crate===s.v?1-s.v:2;}
 registerPlay('history',{draft:2,crate:1,label:2,question:2},{
   title:'The missing label',description:'Unpack a second find at Qalhat and rewrite your museum display.',
   hint:'Start with the place where each piece was made. You know the origins and the find site. Did the pottery record its journey?',
   action:'Open my exhibition',
   render(s,done){
     const i=s.v,j=second(s),opened=s.crate>=0;
     const tray=n=>'<div class="pw-tray">'+bowl(n)+'<b>'+pots[n]+'</b><small>Made in '+origins[n]+'</small></div>';
     let body='<p>Both finds are from Qalhat in Oman. These are illustrated examples of pottery types found there.</p><div class="pw-row">'+tray(i)+(opened?tray(j):'<div class="pw-status"><strong>Second find</strong>Choose a draft label to unlock the crates.</div>')+'</div>';
     if(!opened){
       body+=options(s,'draft','Which label would you try for the first find?',firstLabels,true);
       if(s.draft>=0)body+=options(s,'crate','Keep the draft and unpack one crate',['Crate A','Crate B']);
     }else{
       body+=slip('First draft · before seeing crate '+(s.crate?'B':'A'),firstLabels[s.draft]||'Draft');
       if(done)body+=slip('Final display',pairLabel()[s.label]+' '+unknowns[s.question],'pw-status');
       else body+=options(s,'label','Revise the label to fit both objects',pairLabel(s),true)+options(s,'question','Leave visitors a question the finds cannot answer',unknowns,true)+btn('reset',0,'Try a different crate',null);
     }
     return wrap(body);
   },
   check(s){
     if(s.crate<0||s.draft<0)return tryThis('Pick a first draft, then unpack one crate. Your draft can change.');
     if(s.label<0||s.question<0)return tryThis('Choose a new label and a question for visitors.');
     if(s.label===2)return tryThis('Neither piece names a ship. Compare the two places of manufacture with Oman.');
     if(s.label!==(second(s)===2?1:0))return tryThis('One piece was made in '+origins[s.v]+' and the other in '+origins[second(s)]+'. How many crossed into Oman?');
     if(s.question===1)return tryThis('Visitors already know both pieces turned up at Qalhat. Which detail of the journey is still missing?');
     return good('Your exhibit links origins to the find site. Carrying the pieces and tracing their routes are questions for more evidence.');
   },summary:s=>pots[s.v]+' and '+pots[second(s)]+' • '+pairLabel()[s.label]+' '+unknowns[s.question]
 },(s,k,v)=>k==='reset'?{crate:-1,label:-1,question:-1}:{[k]:v});
 // The evidence cards are summaries of material covered in the lesson, never
 // fabricated eyewitness quotations or facsimiles of primary sources.
 const archive=[
   ['Sky record','Halley’s Comet was seen in April 1066.'],
   ['Coronation record','Harold was crowned on 6 January 1066. William was crowned on 25 December 1066.'],
   ['Hastings record','William won at Hastings on 14 October 1066.'],
   ['Beliefs','Some people took the comet as a warning.']
 ];
 const stories=[
   {headline:'The comet appeared after William won at Hastings.',need:[0,2],titles:['The April comet came before the October victory.','The comet appeared in October.','The comet made William win.'],key:0},
   {headline:'William was already crowned when he won at Hastings.',need:[1,2],titles:['William was crowned in January.','William’s coronation made him win.','The October victory came before the December coronation.'],key:2}
 ];
 const append=(a,b,v)=>a===v?[b,-1]:b===v?[a,-1]:a<0?[v,-1]:b<0?[a,v]:[b,v];
 function comet(){
   return svg(140,85,'<rect width="140" height="85" fill="#152e51"/><g fill="#ffe1a5">'+Array.from({length:18},(_,i)=>'<circle cx="'+((i*53+11)%134)+'" cy="'+((i*i*7+9)%81)+'" r="'+(i%2+.9)+'"/>').join('')+'</g><path d="M25 62Q57 15 128 6Q84 16 59 43L117 22Q59 55 39 71Z" fill="#fcad60"/><path d="M29 60Q65 26 99 19L42 65Z" fill="#faecac"/><circle cx="33" cy="60" r="15" fill="#fff9dd"/>');
 }
 registerPlay('history2',{a:3,b:3,title:2},{
   title:'Check the 1066 headline',description:'Choose two records to check a claim before a museum prints it.',
   hint:'Name the two events in the headline. Find a date for each one. Dates give their order. To explain a cause, you would need another link.',
   action:'Send my correction',
   render(s,done){
     const item=stories[s.v],selected=[s.a,s.b].filter(v=>v>=0);
     let body='<div class="pw-call">'+comet()+'<div><strong>Draft headline · check this claim</strong>'+item.headline+'</div></div>';
     if(!done)body+='<p>Choose two records. Pick a third to replace the oldest, or tap a record again to remove it.</p><div class="pw-choices">'+archive.map(([name],i)=>btn('src',i,name,selected.includes(i))).join('')+'</div>';
     body+=slip('Evidence file · '+selected.length+' of 2',selected.length?selected.map(i=>'<div class="pw-line">'+archive[i][1]+'</div>').join(''):'Open a record to read its summary.');
     if(selected.length===2)body+=done?slip('Corrected headline',item.titles[s.title],'pw-status'):options(s,'title','Which headline can you print?',item.titles,true);
     return wrap(body);
   },check(s){
     const item=stories[s.v];
     if(s.a<0||s.b<0)return tryThis('Collect a record for each event in the draft.');
     if(!item.need.every(i=>i===s.a||i===s.b))return tryThis('Look for a date for '+(s.v?'William’s coronation':'the comet')+' and one for Hastings. Replace the record you do not need.');
     if(s.title<0)return tryThis('You have both dates. Select a corrected headline.');
     if(s.title!==item.key)return tryThis(item.titles[s.title].includes('made')?'Which headline uses dates without assuming one event caused the other?':'Compare the months on both records. Which event came first?');
     return good('You caught an error in the order of events. Both dates back up the new headline.');
   },summary:s=>'Corrected museum headline • '+stories[s.v].titles[s.title]
 },(s,k,v)=>{if(k!=='src')return {[k]:v};const [a,b]=append(s.a,s.b,v);return {a,b,title:-1};});
 // Shop labels are read right to left. The physical road is always viewed
 // from the same pavement. Arrays name the shops from left to right.
 const shops=['المخبز','المكتبة','المقهى'],names=['Bakery','Bookshop','Café'],sides=['يَسار','يَمين'];
 const rows=[[0,1,2],[1,0,2],[2,0,1],[1,2,0]];
 const pin='<svg class="pw-pin" aria-hidden="true" viewBox="0 0 26 26"><path d="M13 25Q-3 10 7 4Q13-1 19 4Q29 10 13 25Z" fill="currentColor"/><circle cx="13" cy="10" r="4" fill="white"/></svg>';
 function shop(i){
   const hue=['#ae4a2a','#11685d','#345982'][i];
   const logo=['<rect x="24" y="32" width="42" height="19" fill="#ffc670" rx="10"/><path d="M33 34l4 7m6-7 4 7m6-7 4 7"/>','<path d="M45 55q-9-6-20-4V30q14 0 20 5 9-6 20-5v21q-12-2-20 4ZM45 35v19"/>','<path d="M62 35q11 0 5 8l-8 3M26 34h35q-2 20-17 20T26 34ZM22 55h45"/><path d="M39 32q-5-5 0-8m9 8q-5-5 0-8"/>'][i];
   return svg(90,66,'<rect x="7" y="5" width="76" height="57" fill="#f1cb94"/><rect x="16" y="14" width="58" height="48" fill="#fff9ec"/>'+Array.from({length:7},(_,j)=>'<path fill="'+(j%2?'#fff':hue)+'" d="M'+(10+j*10)+' 1h10v15q-5 9-10 0Z"/>').join('')+'<g fill="none" stroke="'+hue+'" stroke-width="2.2">'+logo+'<path d="M5 62h80"/></g>');
 }
 const sign=s=>shops[rows[s.v][s.v?2:0]]+' على '+(sides[s.side]||'…')+' '+shops[rows[s.v][1]]+'.';
 function street(order,mark,select){
   return '<div class="pw-strip" dir="ltr">'+order.map((i,j)=>{
     const tile=shop(i)+ar(shops[i])+'<small>'+names[i]+'</small>'+(mark===j?pin:'');
     return select?btn('visit',j,tile,mark===j,'pw-tile'):'<div class="pw-tray">'+tile+'</div>';
   }).join('')+'</div>';
 }
 registerPlay('arabic',{side:1,visit:2},{
   title:'Follow my sign',description:'Guide a visitor through the souq, then follow a sign on another street.',
   action:'Check both journeys',
   hint:'Stand facing the shops. From the middle shop, يمين points right and يسار points left. On the second street, start from the shop named last.',
   render(s,done){
     const streetA=rows[s.v],streetB=rows[s.v+2],loc=s.side<0?-1:2*s.side;
     let body='<p><strong>1 · Be the guide.</strong> The visitor is at the '+names[streetA[1]].toLowerCase()+'. Guide them to the '+names[streetA[s.v?2:0]].toLowerCase()+'. Face the shops.</p>'+
       street(streetA,loc<0?1:loc,false)+'<div class="pw-caption" aria-live="polite">'+ar(sign(s))+(loc>=0?'<p>The visitor reaches the '+names[streetA[loc]].toLowerCase()+'.</p>':'')+'</div>';
     if(!done)body+=options(s,'side','Choose the missing direction',sides.map(ar))+'<details class="pw-help"><summary>Word help</summary>'+ar(sides[0])+' left · '+ar(sides[1])+' right</details>';
     if(s.side>=0)body+='<p><strong>2 · Be the visitor.</strong> On this new street, start at the '+names[streetB[1]].toLowerCase()+'. Follow the Arabic sign. Choose the shop next door.</p><div class="pw-caption">'+ar('اذهب إلى المحلّ على '+sides[1-s.v]+' '+shops[streetB[1]]+'.')+'</div>'+street(streetB,s.visit,!done);
     return wrap(body);
   },check(s){
     if(s.side<0)return tryThis('Choose the direction from the middle shop to the destination.');
     if(s.side!==s.v)return tryThis('Look where the visitor arrived. Try the opposite direction on the first street.');
     if(s.visit!==2*(1-s.v))return tryThis('On the new street, start in the middle. The direction in the sign has changed. Choose the shop that it points to.');
     return good('You guided the visitor to their destination and followed the next sign yourself. The direction is always from the reference shop.');
   },summary:s=>sign(s)+' I followed the new sign to the '+names[rows[s.v+2][s.visit]].toLowerCase()+'.'
 });
 // Three-panel stories with the same ending viewed through two lenses.
 const panels=[
   ['وَجَدَ الصَّيّادونَ ثُقوبًا في الشِّباكِ.','أَحْضَروا خَيْطًا لِإِصْلاحِها.','بَعْدَ الإِصْلاحِ عادوا إِلى البَحْرِ.'],
   ['وَجَدَ الصَّيّادونَ قَوارِبَهُمْ مُتَّسِخَةً.','غَسَلوا القَوارِبَ بِالْماءِ.','بَعْدَ الغَسْلِ أَبْحَروا.']
 ];
 const glosses=[['They found holes in the nets.','They brought thread to repair them.','After the repair they went back to sea.'],['They found their boats dirty.','They washed the boats with water.','After washing, they set sail.']];
 const dem=['هؤلاء','هذه'];
 const noun=(s)=>s.zoom?'صيّادون':s.v?'قواربُ':'شِباكٌ';
 const adj=s=>s.zoom?['ماهِرون','ماهِرةٌ']:s.v?['نَظيفون','نَظيفةٌ']:['سَليمون','سَليمةٌ'];
 const caption=s=>[dem[s.d]||'…',noun(s),adj(s)[s.adj]||'…'].join(' ')+'.';
 const boat=(x,y)=>'<g transform="translate('+x+' '+y+')"><path fill="#a95332" d="M-25 0H26L12 11h-27Z"/><path d="M-23 3h44" stroke="#ffcb61" stroke-width="3"/><path fill="#fff8da" d="M-5 -2V-27L16 -2Z"/><path d="M-6 0V-30" stroke="#3d3942" stroke-width="2"/></g>';
 function panel(v,j){
   let inner='';
   if(j===2)inner=boat(32,60)+boat(76,53)+boat(114,65);
   else if(!v&&!j)inner='<rect x="24" y="14" width="90" height="57" fill="#aed5c7"/><path d="'+Array.from({length:9},(_,i)=>'M'+(24+i*11)+' 14v57').join(' ')+Array.from({length:6},(_,i)=>'M24 '+(14+i*11)+'h90').join(' ')+'" stroke="#134e61" stroke-width="2"/><path fill="#245f79" d="M55 23l14 10 15-3 7 18-19 11-14-7Z"/>';
   else if(!v)inner='<rect x="39" y="16" width="46" height="54" rx="4" fill="#9f482b"/><path stroke="#ffbc58" stroke-width="5" d="'+Array.from({length:6},(_,i)=>'M34 '+(23+i*7)+'l55 3').join(' ')+'M85 57q46 1 18 19"/><path d="M93 15l21 49" stroke="white" stroke-width="4"/>';
   else if(!j)inner=boat(45,45)+boat(95,59)+'<g fill="#603822"><circle cx="47" cy="49" r="5"/><circle cx="32" cy="46" r="4"/><circle cx="92" cy="65" r="5"/></g>';
   else inner=boat(75,62)+'<path d="M30 32q25-42 58-19" stroke="#236e97" fill="none" stroke-width="6"/><path fill="#1d7aa2" d="M87 17q-14 20 0 20t0-20M107 23q-14 20 0 20t0-20"/>';
   return svg(144,83,'<rect width="144" height="83" fill="#a5dcde"/><circle cx="118" cy="17" r="11" fill="#ffe381"/><path fill="#236783" d="M0 52q35-6 68 1t76-1v32H0Z"/>'+inner);
 }
 const seq=s=>[s.i,s.j,s.k].filter(x=>x>=0);
 const pick=(s,k,v)=>{
   if(k==='zoom')return {zoom:v,d:-1,adj:-1};
   if(k!=='panel')return {[k]:v};
   const ids=seq(s);const order=ids.includes(v)?ids.filter(x=>x!==v):[...ids,v];
   return {i:order[0]??-1,j:order[1]??-1,k:order[2]??-1};
 };
 registerPlay('arabic2',{i:2,j:2,k:2,zoom:1,d:1,adj:1},{
   title:'Picture editor',description:'Put three harbour scenes in order and write a caption for the final shot.',
   action:'Publish my story',
   hint:'Find the problem first and the return to sea last. Use هؤلاء and a plural ending for the fishermen. Use هذه and a feminine singular ending for the objects.',
   render(s,done){
     const a=seq(s),v=s.v,order=done?a:v?[1,2,0]:[2,0,1];
     let body=(done?'':'<p>Choose the pictures from first to last. Tap a picture again to remove it. The numbers show your order.</p>')+
       '<div class="pw-strip" dir="ltr">'+order.map(i=>{
         const t=panel(v,i)+'<span class="pw-mark">'+(a.includes(i)?a.indexOf(i)+1:'+')+'</span>'+ar(panels[v][i]);
         return done?'<div class="pw-tray">'+t+'</div>':btn('panel',i,t,a.includes(i),'pw-tile');
       }).join('')+'</div>';
     if(!done)body+='<details class="pw-help"><summary>Read the picture clues in English</summary>'+order.map(i=>'<p class="pw-line">'+glosses[v][i]+'</p>').join('')+'</details>';
     if(a.length===3){
       if(!done)body+=options(s,'zoom','Choose the subject of your final caption',[v?'Boats':'Nets','Fishermen']);
       if(s.zoom>=0){
         body+='<div class="pw-caption" aria-live="polite">'+ar(caption(s))+'</div>';
         if(!done)body+='<div class="pw-row">'+options(s,'d','First word',dem.map(ar))+options(s,'adj','Last word',adj(s).map(ar))+'</div>';
       }
     }
     return wrap(body);
   },check(s){
     if(seq(s).length<3)return tryThis('Place all three scenes before adding a caption.');
     if(seq(s).join('')!=='012')return tryThis('The fishermen find a problem before doing anything about it. Begin with '+(s.v?'the dirty boats.':'the holes in the nets.'));
     if(s.zoom<0||s.d<0||s.adj<0)return tryThis('Choose the subject and complete both words of the caption.');
     if(s.d!==1-s.zoom||s.adj!==1-s.zoom)return tryThis((s.d===1-s.zoom?'The first word fits. ':'Check the first word. ')+(s.zoom?'Fishermen are people. Use a plural form for them.':'These are plural objects. Use feminine singular agreement.'));
     return good('Your story follows a problem through to its solution. The two words in your caption agree with '+(s.zoom?'the fishermen.':'the objects.'));
   },summary:s=>caption(s)+' My three scenes show how the fishermen '+(s.v?'cleaned their boats.':'repaired the nets.')
 },pick);
})();
