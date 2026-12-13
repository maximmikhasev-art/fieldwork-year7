// Model-based missions. The preview, feedback and saved work use the same calculation.
(()=>{
 const int=(x,max,min=0,otherwise=min)=>Number.isInteger(x)&&x>=min&&x<=max?x:otherwise;
 const yes=message=>({ok:true,message}),no=message=>({ok:false,message});
 const wrap=html=>'<div class="pt-box">'+html+'</div>';
 const note=t=>'<p class="pt-note" role="status">'+t+'</p>';
 const btn=(k,v,t,on,extra='')=>'<button type="button" data-pt="'+k+'" data-val="'+v+'" '+(on==null?'':'aria-pressed="'+on+'" ')+extra+'>'+t+'</button>';
 const pick=(s,k,title,labels)=>'<div class="pt-choose" role="group" aria-label="'+esc(title)+'">'+labels.map((t,i)=>btn(k,i,t,i===s[k])).join('')+'</div>';
 const step=(k,title,value,lo,hi,unit='')=>'<div class="pt-line"><strong>'+title+'</strong><div class="pt-step">'+[-1,0,1].map(d=>d?btn(k,value+d,d<0?'−':'+',null,'aria-label="'+(d<0?'Decrease ':'Increase ')+title+'" '+(value+d<lo||value+d>hi?'disabled':'')):'<b>'+value+unit+'</b>').join('')+'</div></div>';
 function wire(root,s,patch,custom={}){
  root.querySelectorAll('button[data-pt]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.pt,n=Number(b.dataset.val);
    if(Object.hasOwn(custom,k))custom[k](n);
    else patch({[k]:n});
  });
 }
 const setup=(root,s,patch)=>wire(root,s,patch);
 function graphic(name,body,height=162,w=348){
  return '<svg class="pt-viz" viewBox="0 0 '+w+' '+height+'" role="img" aria-label="'+esc(name)+'">'+body+'</svg>';
 }

 // When the plan changes, the narrow band of shade spans the full length.
 const sites=[{f:28,a:14,g:28},{f:32,a:18,g:34},{f:30,a:16,g:30}];
 function plan(s){
  const site=sites[s.n],length=site.f/2-s.w;
  return {...site,length,covered:s.d*length,grass:(s.w-s.d)*length};
 }
 function drawPlot(s){
  const p=plan(s),w=p.length*18,h=s.w*18,x=174-w/2,y=109-h/2;
  let tiles='';
  for(let i=0;i<p.length;i++)for(let j=0;j<s.w;j++){
   const X=x+18*i,Y=y+18*j;
   tiles+='<rect x="'+X+'" y="'+Y+'" width="18" height="18" fill="'+(j<s.d?'#245674':'#9bcc79')+'" stroke="#fff" stroke-width=".9"/>'+
   '<path d="M'+(X+5)+' '+(Y+13)+(j<s.d?'l8 -8m-3 8l3 -3':'l-1 -6 5 6 3 -9')+'" fill="none" stroke="'+(j<s.d?'#b9e3fa':'#408353')+'" stroke-width="1.3"/>';
  }
  const oryx='<g transform="translate('+(x+w*.6)+' '+(y+h-19)+') scale(.78)"><path d="M-13 14v-13h18v13m-24-3 3-13 15 3 3 11" fill="none" stroke="#3e372c" stroke-width="2"/><path d="M-18 1l1-11 19 1 7-10 5 3-4 15-18 3Z" stroke="#594936" fill="ivory"/><path d="M7-16 22-9l2-4-11-7M12-18 3-34m7 16L-2-34M-16-10l-7 9" stroke="#302c23" stroke-width="2" fill="ivory"/></g>';
  return graphic('A plot '+s.w+' m by '+p.length+' m. Shade covers '+s.d+' full rows.',
  '<rect width="348" height="202" rx="12" fill="#f5ecd1"/><g fill="#2f5747" font-size="14" font-weight="bold" text-anchor="middle"><text x="174" y="'+(y-11)+'">'+p.length+' m</text><text x="'+(x-23)+'" y="114">'+s.w+' m</text></g>'+tiles+
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="#705234" stroke-width="3"/>'+oryx,202);
 }
 addMission('maths',{
  title:'Build a shaded nursery',description:'Keep an oryx calf cool with a fixed length of fence.',
  init:n=>({n:n%3,w:4,d:1}),clean:s=>({n:int(s.n,2),w:int(s.w,8,4),d:int(s.d,3,1)}),
  render(s,done){
   const p=plan(s);
   return wrap('<p>Use <b>'+p.f+' m</b> of fence. Leave at least <b>'+p.a+' m²</b> in shade and <b>'+p.g+' m²</b> of grass in the sun. Each square is 1 m².</p><div class="pt-duo">'+drawPlot(s)+'<div>'+
    (!done?step('w','Plot width',s.w,4,8,' m')+step('d','Shade depth',s.d,1,3,' m'):'')+
    note('Fence = 2 × ('+s.w+' + '+p.length+') = '+p.f+' m<br>Blue shade · '+p.covered+' m²<br>Green grass · '+p.grass+' m²')+'</div></div>');
  },setup,action:'Test the site',
  check(s){
   const p=plan(s);
   if(p.covered<p.a)return no('You need '+(p.a-p.covered)+' m² more shade. Try covering an extra row or making the rows longer.');
   if(p.grass<p.g)return no('Your shade works. The grass needs '+(p.g-p.grass)+' m² more. Try a wider plot or one less row of shade.');
   return yes('Both targets met. The shaded and sunny areas add up to '+(p.grass+p.covered)+' m² inside the fence.');
  },
  hint:'Choose a width of 6 or 7 m. Make the shade two rows deep. Each row covers the length of the plot.',
  summary(s){const p=plan(s);return 'My '+s.w+' m × '+p.length+' m nursery uses '+p.f+' m of fence for '+p.covered+' m² of shade and '+p.grass+' m² of sunny grass.';}
 });

 // Sounds are brief and only respond to an explicit tap in sound mode.
 const patterns=[[1,0,1,2,1,0,2,2],[2,1,0,0,2,1,0,0],[0,1,2,0,1,2,0,1]];
 const sounds=['Rest','Low','High'];
 const countNotes=a=>a.filter(Boolean).length;
 let audio;
 function tone(v){
  if(!v||!soundEnabled())return;
  try{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   if(!audio||audio.state==='closed')audio=new AC();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   const t=audio.currentTime, osc=audio.createOscillator(),env=audio.createGain();
   osc.frequency.value=v===1?220:330;
   env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(.068,t+.01);
   env.gain.exponentialRampToValueAtTime(.001,t+.16);
   osc.connect(env);env.connect(audio.destination);osc.start(t);osc.stop(t+.17);
  }catch(e){/* The silent score remains available. */}
 }
 function bar(a,marker=-1){
  return graphic(a.map(x=>sounds[x]).join(', '),a.map((v,i)=>'<g transform="translate('+(i*43+3)+' 1)"><rect x="1" y="2" width="37" height="55" rx="6" fill="'+['#ebf1f3','#c7e6df','#ffe2a1'][v]+'" stroke="'+(marker===i?'#923e20':'#6e858a')+'" stroke-width="'+(marker===i?3:1)+'"/><path d="M9 '+[28,37,17][v]+'h21" stroke="'+['#627575','#086253','#945100'][v]+'" stroke-width="'+(v?7:2)+'" stroke-linecap="round"/><text x="20" y="52" text-anchor="middle" font-size="12" fill="#132e38">'+(i+1)+'</text></g>').join(''),62);
 }
 addMission('rhythm',{
  title:'Remix the beat',description:'Move the silence and keep the same fraction of music.',
  init:n=>({n:n%3,seq:[...patterns[n%3]],beat:-1}),
  clean:s=>({n:int(s.n,2),seq:Array.from({length:8},(_,i)=>int(s.seq?.[i],2)),beat:int(s.beat,7,-1)}),
  render(s,done){
   const ref=patterns[s.n];
   return wrap('<p>Move at least one rest. Keep <b>'+countNotes(ref)+'/8</b> of the bar sounding. Use both pitches.</p><b>Original</b>'+bar(ref)+'<b>My mix · '+countNotes(s.seq)+'/8 sounding</b>'+bar(s.seq,s.beat)+
   (done?'<p>'+s.seq.map(v=>sounds[v]).join(' · ')+'</p><div class="pt-choose">'+btn('step',1,'Step through my mix')+'</div>'+note(soundEnabled()?'Sound on':'Turn on Sound in Settings to listen.'): '<p>Tap a slot to cycle through rest, low and high.</p><div class="pt-notes">'+s.seq.map((v,i)=>btn('slot',i,(i+1)+' · '+sounds[v],null,'class="pt-tone'+v+'"')).join('')+'</div><div class="pt-choose">'+btn('step',1,'Step through')+btn('roll',1,'Shift right')+btn('reset',0,'Restore')+'</div>'+
    note((s.beat>=0?'Slot '+(s.beat+1)+' · '+sounds[s.seq[s.beat]]+' · ':'')+(soundEnabled()?'Sound on':'Silent score · Sound is optional in Settings'))));
  },
  setup(root,s,patch){wire(root,s,patch,{
   slot(i){const seq=[...s.seq];seq[i]=(seq[i]+1)%3;tone(seq[i]);patch({seq,beat:i});},
   roll(){patch({seq:[s.seq[7],...s.seq.slice(0,7)],beat:-1});},
   reset(){patch({seq:[...patterns[s.n]],beat:-1});},
   step(){const i=(s.beat+1)%8;tone(s.seq[i]);patch({beat:i});}
  });},
  check(s){
   const ref=patterns[s.n],gap=countNotes(ref)-countNotes(s.seq);
   if(gap)return no('Your mix has '+countNotes(s.seq)+' sounding slots. '+(gap>0?'Add '+gap+' more.':'Turn '+(-gap)+' into rests.'));
   if(!s.seq.includes(1)||!s.seq.includes(2))return no('Keep the same number of rests. Try changing the pitch of one note.');
   if(ref.every((v,i)=>!!v===!!s.seq[i]))return no('Your rests are in their old places. Swap a rest with a note or shift the whole pattern.');
   return yes('The rests moved, yet the fraction of the bar filled with sound stayed at '+countNotes(ref)+'/8.');
  },
  action:'Check the remix',hint:'A shift moves the last slot to the start. Does that change how much of the bar is silent?',
  summary:s=>'My remix keeps '+countNotes(s.seq)+'/8 sounding. '+s.seq.map(v=>sounds[v]).join(' · ')+'.'
 });

 // One horizontal step is 100 metres. Vertical distance is exaggerated for readability.
 const rises=[[10,20,30],[20,30,20],[30,20,10]];
 function slope(s){
  const r=rises[s.n],cap=100+r.reduce((a,b)=>a+10*b,0);
  return {r,cap,run:s.run.reduce((a,b)=>a+b*100,0),bad:r.findIndex((h,i)=>h>10*s.run[i])};
 }
 function profile(s){
  const {r}=slope(s);let x=27,y=135,route='M27 135',segments='';
  const contour=Array.from({length:8},(_,i)=>'<path d="M27 '+(135-16*i)+'h300" stroke="#aecdbb" stroke-dasharray="3 3"/><text x="23" y="'+(139-16*i)+'" text-anchor="end" fill="#33566b" font-size="11">'+10*i+'</text>').join('');
  r.forEach((a,i)=>{
   const dx=32*s.run[i],dy=1.6*a,hot=a>10*s.run[i];
   route+='l'+dx+' -'+dy;
   segments+='<path d="M'+x+' '+y+'l'+dx+' -'+dy+'" stroke="'+(hot?'#af3b25':'#076254')+'" stroke-width="4"/><text x="'+(x+dx/2)+'" y="'+(y-dy/2-9)+'" font-weight="bold" text-anchor="middle" font-size="13" fill="#173340">'+String.fromCharCode(65+i)+(hot?' !':'')+'</text>';
   x+=dx;y-=dy;
  });
  return graphic('Side view, from the start to the summit. Vertical scale exaggerated.','<rect width="348" height="160" rx="10" fill="#e5f4fa"/><path fill="#c4e3c5" d="'+route+'V135Z"/>'+contour+segments+'<path d="M'+x+' '+y+'v-18h14l-6 5 6 5h-14" stroke="#354852" stroke-width="1.5" fill="#ffbf55"/><path d="M27 135h300" stroke="#456466"/>'+Array.from({length:10},(_,i)=>'<text x="'+(27+i*32)+'" y="151" font-size="11.5" fill="#153d4e" text-anchor="middle">'+i*100+'</text>').join(''),160);
 }
 addMission('geography',{
  title:'A trail through the Hajar',description:'Shape three sections of a mountain trail to avoid steep climbs.',
  init:n=>({n:n%3,run:[1,1,1]}),clean:s=>({n:int(s.n,2),run:[0,1,2].map(i=>int(s.run?.[i],3,1))}),
  render(s,done){
   const m=slope(s);
   return wrap('<p>Allow at most <b>10 m of rise per 100 m</b> of horizontal distance in each section. You have up to <b>'+m.cap+' m</b> of horizontal distance altogether.</p>'+profile(s)+'<p class="fineprint">Side view in metres · Height exaggerated · ! means too steep</p>'+
    m.r.map((rise,i)=>'<div class="pt-line"><b>'+'ABC'[i]+' · Rise '+rise+' m</b>'+(done?s.run[i]*100+' m across':'<div class="pt-choose">'+[1,2,3].map(k=>btn('run'+i,k,k*100+' m',s.run[i]===k,'aria-label="Section '+'ABC'[i]+', '+k*100+' metres across"')).join('')+'</div>')+'</div>').join('')+
    note('Horizontal distance · '+m.run+' of '+m.cap+' m'+(m.bad>=0?' · Section '+'ABC'[m.bad]+' too steep':' · All slopes within the limit')));
  },
  setup(root,s,patch){wire(root,s,patch,Object.fromEntries([0,1,2].map(i=>['run'+i,k=>{const run=[...s.run];run[i]=k;patch({run});}])));},
  action:'Approve the route',hint:'For a 20 m climb, two stretches of 100 m are enough. Make the steepest section longer first.',
  check(s){
   const m=slope(s);
   if(m.bad>=0)return no('Section '+'ABC'[m.bad]+' climbs '+m.r[m.bad]+' m in '+s.run[m.bad]*100+' m across. Give it more horizontal distance.');
   return m.run>m.cap?no('Every slope fits. Trim '+(m.run-m.cap)+' m from a gentler section to stay within the budget.'):yes('Your route fits. Each climb stays at or below 10 m per 100 m across.');
  },
  summary:s=>'My trail rises '+rises[s.n].reduce((a,b)=>a+b)+' m over '+slope(s).run+' m horizontally. Section lengths on the map are '+s.run.map(v=>v*100+' m').join(', ')+'.'
 });

 // Same illustrative climate means as the original exhibition lesson.
 const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 const temp=[19,21,24,29,33,35,34,33,31,28,24,21],rain=[16,18,14,6,3,1,0,1,2,7,9,14];
 const shows=[['Film night',27,7],['Book fair',23,12],['Sky watch',29,5]];
 function allowed(s){
  const [,t,r]=shows[s.event],max=t+(s.kit===0?2:0),water=r+(s.kit===1?4:0);
  return {max,water,fit:months.map((m,i)=>temp[i]<=max&&rain[i]<=water)};
 }
 addMission('geography2',{
  title:'Pick an exhibition night',description:'Choose a festival, equip the venue and find a month that fits.',
  init:n=>({event:n%3,kit:-1,month:-1,advice:-1}),
  clean:s=>({event:int(s.event,2),kit:int(s.kit,1,-1),month:int(s.month,11,-1),advice:int(s.advice,1,-1)}),
  render(s,done){
   const m=allowed(s);
   return wrap((done?'<b>'+shows[s.event][0]+'</b>':pick(s,'event','Event',shows.map(v=>v[0]))+
    '<p>Spend one token. Fans raise the event’s temperature limit by 2 °C. A canopy raises its rain limit by 4 mm. Switch kits to compare.</p>'+pick(s,'kit','Equipment',['Fans · +2 °C','Canopy · +4 mm']))+
    note('Event limits · Up to '+m.max+' °C and '+m.water+' mm of rain · '+m.fit.filter(Boolean).length+' months fit')+
    '<p>Choose a month. These are sample climate averages. A tick means the month meets both limits.</p><div class="pt-months">'+
    months.map((x,i)=>btn('month',i,'<b>'+x+(m.fit[i]?' ✓':'')+'</b><span>'+temp[i]+' °C</span><span>'+rain[i]+' mm</span>',i===s.month,'aria-label="'+x+', '+temp[i]+' degrees, '+rain[i]+' mm, '+(m.fit[i]?'fits':'outside limits')+'"')).join('')+'</div>'+
    '<strong>What will you tell visitors?</strong>'+pick(s,'advice','Announcement',['Check the forecast nearer the day.','A dry night is guaranteed.']));
  },setup,action:'Save event plan',hint:'Try both kits. Check the month against both limits. A long-term average can hide extremes.',
  check(s){
   if(s.kit===-1)return no('Choose either fans or a canopy to equip the venue.');
   if(s.month===-1)return no('Choose a month that fits both limits.');
   const m=allowed(s),i=s.month;
   if(!m.fit[i])return no(temp[i]>m.max?months[i]+' is too warm on average. Check the temperature limit.':months[i]+' is too wet on average. Check the rain limit.');
   if(s.advice!==0)return no('The month fits. How much can a long-term average tell us about one evening? Choose a message.');
   return yes('Both averages fit your event. You also planned a forecast check for the actual evening.');
  },
  summary:s=>shows[s.event][0]+' in '+months[s.month]+' with '+(s.kit?'a canopy':'fans')+'. The averages of '+temp[s.month]+' °C and '+rain[s.month]+' mm meet both limits.'
 });

 const labels=['Team Coral','Survey chart','School address','Personal number'];
 const posterNames=['Reef blue','Sunset','Mangrove'];
 const survey=s=>[12,9,15][s.n];
 const headlines=s=>[survey(s)+' nests counted this week',survey(s)+' turtles return every week','Each nest has '+survey(s)+' eggs'];
 addMission('safety',{
  title:'Team Coral design studio',description:'Edit a public poster with a fair headline and no personal details.',
  init:n=>({n:n%3,style:n%3,headline:-1,bits:[1,1,1,1]}),
  clean:s=>({n:int(s.n,2),style:int(s.style,2),headline:int(s.headline,2,-1),bits:labels.map((_,i)=>int(s.bits?.[i],1))}),
  render(s,done){
   const total=survey(s),a=Math.floor(total/3),days=[a-1,a,total-2*a+1];
   return wrap('<p>In a fictional survey the team counted <b>'+total+' new nests this week</b>. Keep the team name and chart. Remove personal details. Nothing is posted online.</p>'+
    '<div class="pt-duo"><div class="pt-poster pt-p'+s.style+'"><img alt="Sea turtle" src="'+art.computing+'"/><div>'+
    (s.bits[0]?'<b>TEAM CORAL</b>':'')+'<p>'+(headlines(s)[s.headline]||'Choose a headline')+'</p>'+
    (s.bits[1]?'<div class="pt-columns">'+days.map((n,i)=>'<span>'+n+'<i style="height:'+n*6+'px"></i>Site '+'ABC'[i]+'</span>').join('')+'</div>':'')+
    labels.slice(2).map((v,i)=>s.bits[i+2]?'<small>'+v+' · visible</small>':'').join('')+'</div></div>'+
    (done?'':'<div><strong>Show on poster</strong><div class="pt-choose">'+labels.map((v,i)=>btn('bits',i,(s.bits[i]?'✓ ':'')+v,!!s.bits[i])).join('')+'</div><b>Colour</b>'+pick(s,'style','Colour',posterNames)+'</div>')+'</div>'+
    (done?'':'<strong>Choose a headline</strong>'+pick(s,'headline','Claim',headlines(s))));
  },
  setup(root,s,patch){wire(root,s,patch,{bits(i){const bits=[...s.bits];bits[i]=1-bits[i];patch({bits});}});},
  action:'Approve my poster',hint:'Could a detail let someone locate or contact a pupil? Limit the headline to what was counted this week.',
  check(s){
   if(s.bits[2]||s.bits[3])return no('Remove the '+(s.bits[2]?'school address':'personal number')+' before sharing the design.');
   if(!s.bits[0]||!s.bits[1])return no('Keep both Team Coral and the chart visible. They tell readers who did the count and what they found.');
   if(s.headline!==0)return no('The team counted nests for one week. Which headline sticks to this evidence?');
   return yes('The chart backs up the headline. Your design keeps personal details private.');
  },
  summary:s=>'My '+posterNames[s.style]+' poster reports '+survey(s)+' nests counted in one week without personal details.'
 });

 const beaches=['Qurum','Seeb','Yiti'];
 const nestCounts=[[[7,5,3],[4,6,3]],[[4,5,3],[7,4,5]],[[8,4,5],[5,6,3]]];
 function tally(s){
  const cells=nestCounts[s.n].map(row=>[...row]);
  if(s.row>=0)cells[1][s.row]+=s.delta;
  const [a,b]=cells.map(x=>x.reduce((v,h)=>v+h));
  return {cells,a,b};
 }
 function cleanTally(s){
  const n=int(s.n,2),row=int(s.row,2,-1),min=row<0?0:-nestCounts[n][1][row];
  return {n,row,delta:row<0?0:int(s.delta,8,min,0),formula:int(s.formula,2,-1)};
 }
 addMission('ict2',{
  title:'A tie in the turtle survey',description:'Change one record in a simulation and make the chart balance.',
  init:n=>({n:n%3,row:-1,delta:0,formula:-1}),clean:cleanTally,
  render(s,done){
   const {cells,a,b}=tally(s);
   return wrap('<p>Use this <b>fictional copy</b> to test a “what if”. Select one Wednesday count, then change it until the totals match. Real survey counts stay unchanged.</p>'+
   '<div class="pt-duo"><table class="pt-table"><thead><tr><th>Beach</th><th>Tue · B</th><th>Wed · C</th></tr></thead><tbody>'+
   beaches.map((v,i)=>'<tr><td>'+(i+2)+' · '+v+'</td><td>'+cells[0][i]+'</td><td>'+btn('row',i,cells[1][i],s.row===i,'aria-label="C'+(2+i)+', '+v+', '+cells[1][i]+'"')+'</td></tr>').join('')+
   '</tbody></table><div><b>Nests by day</b>'+[a,b].map((v,i)=>'<div class="pt-bar"><span>'+(i?'Wed':'Tue')+'</span><span><i style="width:'+(v/25*100)+'%"></i></span><b>'+v+'</b></div>').join('')+
   (s.row>=0?step('delta','Change to C'+(s.row+2),s.delta,-nestCounts[s.n][1][s.row],8):'<p>Choose a cell in C.</p>')+'</div></div>'+
   '<strong>Which formula totals all three Wednesday counts?</strong>'+
   pick(s,'formula','Formula',['=SUM(B2:B4)','=SUM(C2:C4)','=SUM(C2:C3)']));
  },
  setup(root,s,patch){wire(root,s,patch,{row:i=>patch({row:i,delta:0})});},
  action:'Test the formula',hint:'Find the difference between the totals. Apply that change to one cell in column C. Include rows 2 through 4.',
  check(s){
   const {a,b}=tally(s);
   if(s.row===-1)return no('Select one count in column C to edit its copy.');
   if(a!==b)return no(b>a?'Wednesday has more. Reduce your selected count.':'Wednesday has fewer. Increase your selected count.');
   if(s.formula!==1)return no('The totals match. Check the column letter and make sure the formula includes every beach.');
   return yes('Both days total '+a+'. The formula follows the cells, so changing one count updates the whole column total.');
  },
  summary:s=>'I changed C'+(s.row+2)+' by '+(s.delta>0?'+':'')+s.delta+' in a copy. Both totals reached '+tally(s).a+' nests.'
 });

 const initialLoops=['RUR','RRU','URR'];
 const hazards=[['B2','B3','D1'],['B3','C3','E2'],['A2','B2','C1']];
 const letters='RULD', arrows=['→','↑','←','↓'], words=['Right','Up','Left','Down'];
 const formatLoop=code=>[...code].map(l=>words[letters.indexOf(l)]).join(', ');
 const cell=(x,y)=>'ABCDE'[x]+(y+1);
 function trace(code,tile){
  let x=0,y=2,issue='',path=[[x,y]];
  const prog=code.length===3?code.repeat(2):code;
  for(let i=0;i<prog.length;i++){
   const k=letters.indexOf(prog[i]);
   x+=[1,0,-1,0][k];y+=[0,-1,0,1][k];
   if(x<0||y<0||x>4||y>2){issue='Move '+(i+1)+' leaves the map.';break;}
   if(cell(x,y)===tile){issue='Move '+(i+1)+' hits coral at '+tile+'.';break;}
   path.push([x,y]);
  }
  const last=path[path.length-1];
  return {path,issue,spot:cell(...last)};
 }
 function reef(s){
  const tile=hazards[s.n][s.tile]||'E3',sim=trace(s.code,tile);
  let scene='<rect width="348" height="208" rx="10" fill="#eaf4f6"/>';
  const X=i=>53+i*64,Y=i=>53+i*60;
  for(let i=0;i<5;i++)scene+='<text x="'+X(i)+'" y="18" text-anchor="middle" fill="#20475c" font-size="15">'+'ABCDE'[i]+'</text>';
  for(let i=0;i<3;i++)scene+='<text x="13" y="'+(Y(i)+4)+'" text-anchor="middle" fill="#20475c" font-size="15">'+(i+1)+'</text>';
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const k=cell(i,j);
   scene+='<g transform="translate('+X(i)+' '+Y(j)+')"><rect x="-32" y="-30" width="64" height="60" stroke="#489697" fill="'+((i+j)%2?'#c8ece4':'#dcf3ee')+'"/>';
   if(k===tile)scene+='<path d="M-15 18h31M0 17v-34m0 23-14-10v-8M0 9l15-11v-8M0-6l8-10" fill="none" stroke="#b84127" stroke-width="6" stroke-linecap="round"/>';
   if(k==='E1')scene+='<path d="M-17 16v-36l30 9-30 10" fill="#f7c650" stroke="#61471d" stroke-width="2"/>';
   scene+='</g>';
  }
  const line=path=>path.map(p=>X(p[0])+','+Y(p[1])).join(' ');
  const end=sim.path[sim.path.length-1];
  scene+='<polyline points="'+line(sim.path)+'" stroke="#14578d" stroke-width="5" stroke-linejoin="round" fill="none"/>'+
   '<g transform="translate('+X(end[0])+' '+Y(end[1])+')"><path d="M-8-6q-20-15-12 4l10 3-7 10q-3 9 13 0h8q16 9 13 0L11 1l10-4q7-18-13-3Z" fill="#629d6a" stroke="#245638" stroke-width="1.5"/><circle cy="-14" r="6" fill="#557f39" stroke="#143d2a"/><ellipse rx="12" ry="14" fill="#284d32" stroke="#759f59" stroke-width="2"/><path d="M0-9 8-3 6 7-6 7-8-3Z" stroke="#dfd6a4" stroke-width="1.5" fill="#48764b"/></g>';
  return graphic('Grid A to E from left to right. Rows 1 to 3 downwards. Start A3, goal E1, coral '+tile+', turtle '+sim.spot+'.',scene,208);
 }
 addMission('computing',{
  title:'Redesign the reef',description:'Move one coral tile and repair a loop that no longer works.',
  init:n=>({n:n%3,tile:-1,code:initialLoops[n%3]}),
  clean:s=>({n:int(s.n,2),tile:int(s.tile,2,-1),code:typeof s.code==='string'&&/^[RULD]{0,3}$/.test(s.code)?s.code:''}),
  render(s,done){
   const tile=hazards[s.n][s.tile]||'E3',sim=trace(s.code,tile);
   return wrap('<p>Move the coral onto the original route. Write a new block of <b>three arrows</b>. It runs twice from A3. Reach the flag at E1.</p>'+
    '<div class="pt-duo">'+reef(s)+'<div><b>Coral · '+tile+'</b>'+
    (done?'':pick(s,'tile','Move coral to',hazards[s.n]))+
    '<p>Block · '+(s.code?formatLoop(s.code):'Choose arrows')+'</p>'+
    note(sim.issue||(s.code.length<3?'Preview · '+s.code.length+' of 3 arrows':'After two runs · '+sim.spot))+'</div></div>'+
    (done?'':'<div class="pt-choose">'+words.map((v,i)=>btn('arrow',i,arrows[i]+' '+v,null,s.code.length===3?'disabled':'')).join('')+'</div><div class="pt-choose">'+btn('undo',0,'Undo arrow',null,s.code?'':'disabled')+btn('clear',0,'Clear block')+btn('restore',0,'Restore route')+'</div>'));
  },
  setup(root,s,patch){wire(root,s,patch,{
   arrow:i=>patch({code:(s.code+letters[i]).slice(0,3)}),undo:()=>patch({code:s.code.slice(0,-1)}),
   clear:()=>patch({code:''}),restore:()=>patch({tile:-1,code:initialLoops[s.n]})
  });},
  action:'Test my loop',hint:'Each block needs two rights and one up. Try moving the up arrow to a different position in the block.',
  check(s){
   if(s.tile<0)return no('Choose a new position for the coral to start the puzzle.');
   if(s.code.length<3)return no('Add '+(3-s.code.length)+' more '+(s.code.length===2?'arrow.':'arrows.'));
   const t=trace(s.code,hazards[s.n][s.tile]);
   if(t.issue)return no(t.issue+' Change the order in your block.');
   return t.spot==='E1'?yes('Success. The same three instructions took the turtle around the coral in six moves.'):no('You stopped at '+t.spot+'. The goal is four columns right and two rows up from A3.');
  },
  summary:s=>'I put the coral at '+hazards[s.n][s.tile]+'. Repeating '+formatLoop(s.code)+' twice took the turtle safely to E1.'
 });
})();
