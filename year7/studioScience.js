// Original science models. Each caption also describes the changing evidence.
;(()=>{
 const ink='#153448', cream='#fff8de', gold='#ffc468', sky='#addef2', teal='#146158', mint='#9ee8c7', coral='#ff9378';
 const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
 const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const line=(d,c=ink,w=2)=>path(d,'none',c,w);
 const txt=(x,y,t,c=ink,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="bold">${t}</text>`;
 const at=(x,y,b,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${b}</g>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const arrow=(x,y,n,a,c)=>at(x,y,line('M0 0H'+(n-6),c,5)+path('M'+n+' 0l-12 8v-16Z',c),a);
 const dune=rect(0,0,400,186,sky)+dot(344,49,27,cream)+path('M0 112L60 41 80 66 124 20 212 110 299 67 400 115V190H0Z','#5e9faa')+path('M0 104Q62 88 105 120L281 77L360 121L400 117V190H0Z','#dfa566')+rect(0,133,400,57,'#72534a');
 const wheels=at(0,0,dot(0,0,15,ink)+dot(0,0,8,'#a0c5ce')+dot(0,0,4,ink));
 function rover(drive,drag){
  return dune+path('M127 121V87L145 79H241L273 98V121Z',gold,ink,3)+
   path('M151 79L169 53H214L238 79Z',ink)+path('M162 75L173 58H190V75ZM196 58H211L227 75H196Z',sky)+
   rect(252,100,16,6,cream,3)+at(157,119,wheels)+at(240,119,wheels)+
   arrow(124,104,drag*8,180,ink)+arrow(276,104,drive*8,0,ink)+
   txt(66,87,'Drag '+drag+' N')+txt(330,87,'Drive '+drive+' N')+
   arrow(199,51,42,-90,teal)+txt(272,34,'Support')+
   arrow(199,130,42,90,cream)+txt(258,161,'Weight',cream);
 }
 // Plan view. The force points inward and the free path is tangent.
 function orbit(pos,free){
  return rect(0,0,400,190,ink)+repeat(24,i=>dot(i*157%400,i*i*7%190,i%3===0?1.5:1,'#d9eff7'))+
   dot(145,95,68,'#387889')+dot(145,95,66,ink)+
   at(145,95,(free?line('M68 4V83',sky,2):line('M0 0H68','#f7e5ba'))+
   (free?'':arrow(54,0,40,180,gold))+arrow(68,12,62,90,mint)+
   dot(68,0,11,'#ef8b58')+line('M61 -4q9 -3 13 7',cream),pos*90)+
   dot(145,95,12,'#86b8b3')+dot(142,92,6,cream)+
   txt(316,41,'N ↑',cream,19)+txt(316,74,'W ←   → E',cream,16)+txt(316,107,'S ↓',cream,19)+
   rect(248,125,139,52,'#2d5060',10)+txt(317,145,'Motion',mint)+txt(317,166,free?'Cord cut':'Pull',free?cream:gold);
 }
 const frame=(body,note,h=190)=>`<svg width="100%" viewBox="0 0 400 ${h}" aria-hidden="true" style="display:block;border-radius:12px">${body}</svg><p>${note}</p>`;
 const ctrl=(label,choices)=>({label,choices});
 const ask=(q,options,answer,hint,why,wrong)=>({q,options,answer,hint,why,...(wrong?{wrong}:{})});
 const calc=(q,answer,hint,why)=>({q,answer,hint,why});
 const pick=(items,n)=>items[n%items.length];
 const forces=['4 N','8 N','12 N'];
 const effect=['Speed up','Slow down at first','Keep the same velocity'];
 const balance=(x,y)=>x>y?0:x<y?1:2;
 studioPacks.push({
  id:'rover-forces',subject:'physics',title:'Balance a desert rover',goal:'Read force arrows and predict how motion changes.',
  controls:[ctrl('Driving force',forces),ctrl('Drag',forces),ctrl('Starting motion',['To the right','At rest'])],
  model([a,b,c]){
   const x=4+4*a,y=4+4*b,d=x-y;
   const outcome=c?['Starts moving right','Starts moving left','Stays still'][balance(x,y)]:effect[balance(x,y)];
   return frame(rover(x,y),`Support balances weight. Drive ${x} N right, drag ${y} N left (a headwind). Resultant ${Math.abs(d)} N${d?d>0?' right':' left':''}. <b>${outcome}.</b>`);
  },
  steps:[['Separate directions','A rover travels right. The ground pushes up as strongly as gravity pulls down. This pair balances.'],['Compare opposite arrows','The motor drives it with 12 N to the right. A headwind pushes with 8 N to the left. 12 − 8 = 4 N to the right.'],['Predict the change','The resultant acts along the motion, so the rover speeds up. Set drive and drag to 12 N. Zero resultant means the rover keeps its new speed and direction.']],
  make(n){
   const a=4+2*(n%11),b=a+[2,0,-2,4,-4,0][n%6];
   const i=balance(a,b);
   if(n%4===2||n%4===3)return calc(`A cart has ${a} N of drive and ${b} N of opposing drag. How large is the resultant in N?`,Math.abs(a-b),'Find the difference between opposing forces.',`${Math.max(a,b)} − ${Math.min(a,b)} = ${Math.abs(a-b)} N. ${a===b?'The forces balance.':'The larger force sets the direction.'}`);
   return ask(`A rover is moving right. Drive is ${a} N right and drag is ${b} N left. The vertical forces balance. What will it do?`,effect,i,'Compare the forces along the direction of travel.',`The resultant is ${Math.abs(a-b)} N${[' right',' left',''][i]}. ${['It acts along the motion.','It acts against the motion.','There is no change of speed or direction.'][i]}`,
    ['To gain speed the rover needs a larger force forwards.','To lose speed the force opposing motion must win.','Check whether both horizontal arrows have the same length.'].map((s,j)=>i===j?'':s));
  },
  apply:'Sketch a force diagram for a cyclist slowing down on a flat road. Then draw one for steady speed.',
  criteria:['Label weight and support with equal opposite arrows.','Make resistance larger than drive while slowing.','Use equal horizontal arrows for steady straight travel.']
 });

 // Forces on an aircraft at one instant, with balanced lift and weight
 // possible at the same time as a change in horizontal speed.
 const airframe=at(200,109,
  path('M-70 -23L-58 -23L-42 -5H23L38 -13L58 -11L74 1Q60 10 26 10H-47L-65 5Z',cream,ink,2)+
  path('M-19 0L-43 24L-25 24L18 0Z',gold,ink,2)+
  path('M39 -9L53 -8L61 -2H38Z',teal)+repeat(6,j=>dot(16-j*9,-1,2,ink)));
 const airValues=['4 N','8 N','12 N'];
 const change=(d,pos,neg,steady)=>d>0?pos:d<0?neg:steady;
 studioPacks.push({
  id:'flight-forces',subject:'physics',title:'Change a flight path',goal:'Find two ways to slow down, then start a climb without changing forward speed.',
  controls:[ctrl('Thrust →',airValues),ctrl('Drag ←',airValues),ctrl('Lift ↑',airValues)],
  model([i,j,k]){
   const thrust=4*(i+1),drag=4*(j+1),lift=4*(k+1),dx=thrust-drag,dy=lift-8;
   const draw=rect(0,0,400,219,sky)+
    airframe+arrow(277,111,thrust*7,0,ink)+arrow(123,111,drag*7,180,ink)+
    arrow(200,99,lift*6,-90,teal)+arrow(200,121,48,90,teal)+
    txt(335,92,'Thrust '+thrust+' N')+txt(65,92,'Drag '+drag+' N')+
    txt(262,43,'Lift '+lift+' N',teal)+txt(274,158,'Weight 8 N',teal)+
    rect(0,178,400,41,ink)+txt(200,204,'Resultant   '+Math.abs(dx)+' N '+(dx>0?'right':dx<0?'left':'across')+'   ·   '+Math.abs(dy)+' N '+(dy>0?'up':dy<0?'down':'vertical'),cream,16);
   return frame(draw,'The model plane starts in level flight to the right. '+change(dx,'It speeds up horizontally.','It slows down horizontally.','Its horizontal speed stays the same.')+' '+change(dy,'It starts to climb.','It starts to descend.','It stays level.'),219);
  },
  steps:[['Read one direction at a time','The plane starts level. Set thrust, drag and lift to 8 N. The weight is always 8 N. Each pair balances.'],['Make it slow down','Reduce thrust to 4 N. The force to the left is now 8 − 4 = 4 N. Or restore thrust to 8 N and raise drag to 12 N. Both changes give 4 N left.'],['Change its direction','Set thrust and drag back to 8 N. Raise lift to 12 N. The upward force is 12 − 8 = 4 N. It starts to climb while moving forwards.']],
  make(n){
   const w=8+2*(n%13),f=w+2+2*(n%4),a=1+Math.floor(n/6)%4;
   switch(n%6){
    case 0:return ask(`A bird flies level. Lift and weight are each ${w} N. What change starts a climb?`,['Increase lift','Increase weight','Increase forward force only'],0,'Look at the vertical arrows.','An upward resultant makes the bird start to rise.');
    case 1:return ask(`A plane moves right. Thrust and drag are both ${w} N. How can you slow it while keeping it level?`,['Lower thrust or raise drag','Raise thrust or lower drag','Lower thrust and lift'],0,'Which change leaves a force pointing left without altering vertical balance?','A larger backward force slows the plane. Keep lift and weight equal.');
    case 2:return calc(`A glider has lift of ${f} N and weight of ${w} N. How large is its upward resultant in N?`,f-w,'Compare lift and weight.',`${f} − ${w} = ${f-w} N upwards.`);
    case 3:return ask(`A plane flies due north at ${w} m/s. Which sideways force starts a turn to the east?`,['East','North','South'],0,'A sideways pull bends the path.','An eastward force adds an eastward part to its motion.');
    case 4:return calc(`A powered model has ${f} N thrust right and ${w} N drag left. How many more newtons of drag would balance the thrust?`,f-w,'Make the opposite arrows equally long.',`${w} + ${f-w} = ${f} N.`);
    default:return calc(`A bird has ${w} N weight. What lift gives an upward resultant of ${a} N? Give your answer in N.`,w+a,'The lift must support the full weight and provide the extra force upwards.',`${w} + ${a} = ${w+a} N.`);
   }
  },
  apply:'Draw a level plane slowing down. Label all four arrows in newtons. Then change one arrow so it starts to climb as it slows.',
  criteria:['The original lift balances weight.','Drag exceeds thrust in both cases.','The new lift exceeds weight.']
 });
 const dirs=['east','south','west','north'];
 studioPacks.push({
  id:'turning-forces',subject:'physics',title:'When the cord snaps',goal:'Distinguish the direction of a force from the direction of motion.',
  controls:[ctrl('Puck on a circular track',['East','South','West','North']),ctrl('Cord',['Pulling inwards','Just snapped'])],
  model([i,c]){
   return frame(orbit(i,c),`Top view on smooth ice. At the ${dirs[i]} point, the puck moves ${pick(dirs,i+1)}. ${c?'It continues straight along the tangent.':'The cord pulls '+pick(dirs,i+2)+' towards the centre.'}`);
  },
  steps:[['Look from above','A puck travels clockwise on a smooth horizontal surface. Weight and support balance. The cord reaches a central peg.'],['Find the pull','At the eastern edge the peg lies west. The cord pulls west, bending the path even at constant speed.'],['Release the puck','At that instant the puck is moving south. After the cord breaks the horizontal force disappears. It travels straight south along a tangent.']],
  make(n){
   const pos=n%4,pull=Math.floor(n/4)%2===0,clock=Math.floor(n/8)%2===0;
   const move=pick(dirs,pos+(clock?1:3)),force=pick(dirs,pos+2);
   return ask(`A puck circles a peg ${clock?'clockwise':'anticlockwise'} on frictionless ice. At the ${dirs[pos]} edge ${pull?'which direction does the cord pull?':'the cord breaks. Which way does the puck travel immediately afterwards?'}`,dirs,dirs.indexOf(pull?force:move),
    pull?'Find the direction towards the peg.':'Imagine a straight line just touching the circle at that point.',
    `The peg is ${force} of the puck. The puck is moving ${move}. ${pull?'The tension points towards the peg.':'With the pull gone the puck keeps its direction.'}`);
  },
  apply:'Draw a top view of a glider heading north. Add the sideways force needed to start turning towards the east.',
  criteria:['Show the motion north.','Point the sideways force east.','Draw a curved path as the glider changes direction.']
 });
 const drone=path('M-24 -8H24M-18 -7V1M18 -7V1M-18 1H18', 'none',ink,4)+
  path('M-13 -4H13L7 9H-7Z',gold,ink,2)+dot(0,3,4,ink)+line('M-32 -12h27m10 0h27',ink,3);
 const rate=[3,5,8],seconds=[2,4,6],sdt=['Speed','Distance','Time'];
 studioPacks.push({
  id:'survey-speed',subject:'physics',title:'Time a survey flight',goal:'Choose an equation, convert units and find speed, distance or time.',
  controls:[ctrl('Speed',['3 m/s','5 m/s','8 m/s']),ctrl('Flight time',['2 s','4 s','6 s']),ctrl('Find',sdt)],
  model([x,y,k]){
   const s=rate[x],t=seconds[y],d=s*t;
   const eq=[`${d} m ÷ ${t} s = ${s} m/s`,`${s} m/s × ${t} s = ${d} m`,`${d} m ÷ ${s} m/s = ${t} s`][k];
   return frame(dune+rect(0,123,400,67,ink)+
    repeat(t,j=>rect(35+j*s*6,80,s*6-2,13,j%2?cream:teal,3))+
    at(35+d*6,61,drone)+rect(12,97,340,22,cream,6)+repeat(7,i=>txt(35+48*i,114,i*8))+
    rect(12,7,237,26,ink,7)+txt(130,25,'One block per second',cream)+txt(200,146,'Distance in metres',sky)+txt(200,175,eq,cream,20),
    `The drone covers ${s} m every second for ${t} seconds. <b>${sdt[k]}</b> = ${eq}.`);
  },
  steps:[['Choose the unit','The standard units are metres (m) and seconds (s). A speed of 3 m/s means travelling 3 metres each second. Use km/h when distance is in kilometres and time in hours.'],['Read the units','A drone travels 360 m in 2 minutes. For m/s, use metres and seconds. 2 × 60 = 120 s.'],['Calculate speed','Average speed = total distance ÷ total time. 360 ÷ 120 = 3 m/s. The drone may have varied its speed.'],['Reuse the relationship','At a steady 3 m/s, a 4 s flight covers 3 × 4 = 12 m. A 15 m flight takes 15 ÷ 3 = 5 s.']],
  make(n){
   const s=3+n%13,t=5+n%9,d=s*t;
   switch(n%5){
    case 0:return calc(`A boat travels ${d} m in ${t} s. Find its average speed in m/s.`,s,'Distance divided by time gives speed.',`${d} m ÷ ${t} s = ${s} m/s.`);
    case 1:return calc(`A rover travels at ${s} m/s for ${t} minutes. How far does it go in metres?`,d*60,'Convert minutes into seconds, then multiply by speed.',`${t} × 60 = ${t*60} s. Distance = ${s} × ${t*60} = ${d*60} m.`);
    case 2:return calc(`A plane flies ${d*40} km at ${s*80} km/h. How many hours does the flight take?`,t/2,'Divide distance by speed. A fraction of an hour is possible.',`${d*40} ÷ ${s*80} = ${t/2} hours.`);
    case 3:return calc(`A rider covers ${d} m in ${t} s. At that same steady speed, how many metres will the rider cover in ${t+7} s?`,s*(t+7),'Find the speed first. Then use the new time.',`${d} ÷ ${t} = ${s} m/s. Then ${s} × ${t+7} = ${s*(t+7)} m.`);
    default:return calc(`A coach covers ${s*10} km in 1 hour, stops for half an hour and drives another ${s*5} km in half an hour. Average speed in km/h for the whole trip?`,s*7.5,'Count the stop in the total time.',`Total distance = ${s*15} km. Total time = 1 + 0.5 + 0.5 = 2 h. Average = ${s*15} ÷ 2 = ${s*7.5} km/h.`);
   }
  },
  apply:'A team surveys 600 m in 2 minutes. Work out the speed in m/s. Sketch three more seconds of flight at this speed.',
  criteria:['Convert 2 minutes to 120 seconds.','Show 600 ÷ 120 = 5 m/s.','Mark the three new distances as 5, 10 and 15 m from the end of the survey.']
 });
 const legTimes=[10,20,40],pauses=[5,10,15];
 studioPacks.push({
  id:'harbour-graph',subject:'physics',title:'Plot a harbour crossing',goal:'Sketch a journey and use the slope of each section to find speed.',
  controls:[ctrl('Cross 120 m',['10 s','20 s','40 s']),ctrl('Wait',['5 s','10 s','15 s']),ctrl('Return',['10 s','20 s','40 s'])],
  model([i,j,k]){
   const a=legTimes[i],b=pauses[j],c=legTimes[k],end=a+b+c;
   const X=t=>58+t*3.38;
   const graph=rect(0,0,400,211,ink)+txt(143,21,'Distance from pier (m)',cream)+
    repeat(4,z=>line('M58 '+(43+36*z)+'H382','#486778',1)+txt(32,48+36*z,120-40*z,cream))+
    repeat(10,z=>line('M'+X(z*10)+' 43V151','#486778',1)+txt(X(z*10),172,z*10,cream,14))+
    line('M58 151L'+X(a)+' 43H'+X(a+b)+'L'+X(end)+' 151',gold,4)+txt(220,201,'Time (s)',cream)+
    [0,a,a+b,end].map((t,m)=>dot(X(t),m===0||m===3?151:43,5,m===1||m===2?mint:coral)).join('');
   return frame(graph,`Distance from the pier rises from 0 to 120 m in ${a} s (${120/a} m/s). Flat section from ${a} to ${a+b} s. The boat returns in ${c} s (${120/c} m/s). Total time ${end} s. Total distance travelled 240 m.`,211);
  },
  steps:[['Label both axes','Use seconds along the bottom and metres from the pier up the side. Start at (0, 0). Draw a line to (10, 120). Outward speed = 120 ÷ 10 = 12 m/s.'],['Include the stop','A 5 s pause adds time but no distance. Draw across from (10, 120) to (15, 120).'],['Find the return time','Join (15, 120) to (35, 0). The boat comes back in 35 − 15 = 20 s. Speed = 120 ÷ 20 = 6 m/s. The steeper outward line shows faster motion.'],['Check the label','A falling line here means closer to the pier. A graph of total distance travelled could only rise or stay flat.']],
  make(n){
   const a=6+n%12,d=a*(4+2*(n%7)),wait=3+n%8,last=3*a+wait;
   const start=`The boat is 0 m from the pier at 0 s. Its graph goes in straight lines to ${d} m at ${a} s, stays there until ${a+wait} s, then falls to 0 m at ${last} s. `;
   switch(n%5){
    case 0:return calc(start+'Return speed in m/s?',d/(2*a),'Subtract the time readings at the two ends of the falling line.',`Return time = ${last} − ${a+wait} = ${2*a} s. Speed = ${d} ÷ ${2*a} = ${d/(2*a)} m/s.`);
    case 1:return calc(start+'How long did the boat stop, in seconds?',wait,'Read the start and end of the flat section.',`The flat section lasts ${a+wait} − ${a} = ${wait} s.`);
    case 2:return calc(start+'How far did the boat travel in total, in metres?',2*d,'Both crossings add to the journey.',`Out and back gives ${d} + ${d} = ${2*d} m, even though it ends at the pier.`);
    case 3:return calc(start+'Outward speed in m/s?',d/a,'Use the rising line only.',`${d} m in ${a} s gives ${d/a} m/s.`);
    default:return ask(start+'Which line shows the highest speed?',['Rising','Flat','Falling'],0,'Compare how much time each crossing takes.',`The rising line covers ${d} m in ${a} s. Returning takes ${2*a} s, so the outward trip is twice as fast.`);
   }
  },
  apply:'Sketch 60 m away in 20 s, a 10 s stop, then 60 m further away in 10 s. Label the fastest part.',
  criteria:['Mark time and distance from the start with units.','Join (0, 0), (20, 60), (30, 60) and (40, 120).','The last leg is steepest at 6 m/s.']
 });
 // Compact main-group chart. Periods 2 and 3 contain no transition metals.
 const elements='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' ');
 const names='Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium'.split(' ');
 const groups=[1,2,13,14,15,16,17,18];
 const rows=[[0,null,null,null,null,null,null,1],[2,3,4,5,6,7,8,9],[10,11,12,13,14,15,16,17],[18,19]];
 const family=i=>[4,13].includes(i)?2:[2,3,10,11,12,18,19].includes(i)?0:1;
 const categories=['Metal','Non-metal','Metalloid'];
 const how='Read the period along the row and the group down the column.';
 studioPacks.push({
  id:'element-map',subject:'chemistry',title:'Navigate the first 20 elements',goal:'Use atomic number, case, groups and periods to locate an element.',
  controls:[ctrl('Period',['1','2','3','4']),ctrl('Group pair',['1 and 2','13 and 14','15 and 16','17 and 18']),ctrl('Column',['Left of pair','Right of pair'])],
  model([r,b,c]){
   const j=2*b+c,i=rows[r][j];
   const table=rect(0,0,400,204,ink)+txt(197,19,'Groups across the top',cream)+
    repeat(8,z=>txt(74+42*z,42,groups[z],mint))+
    repeat(4,k=>txt(30,72+k*36,'P'+(k+1),sky)+repeat(8,z=>{
     const id=rows[k][z],hot=r===k&&z===j;
     return rect(55+42*z,51+k*36,38,31,hot?gold:id==null?'#304b5d':cream,5)+txt(74+42*z,73+k*36,id==null?hot?'?':'':elements[id]);
    }));
   const note=i==null?'This position is empty among the first 20. Try period 2 or 3.':`<b>${names[i]} (${elements[i]})</b> · atomic number ${i+1}. ${categories[family(i)]}. Read the capital letter and any lower-case letter together.`;
   return frame(table,`Period ${r+1}, group ${groups[j]}. ${note}`,204);
  },
  steps:[['Read the symbol','Look at Na. Both letters belong to sodium. The symbol comes from the name natrium. Read each capital and the following lower-case letter together.'],['Spot a change of meaning','CO is carbon monoxide, made from carbon and oxygen. Co is a single element, cobalt, beyond the first 20.'],['Find its address','Na is in the third row, period 3. It sits below Li in group 1. We use group numbers 1–18. Groups 13–18 are sometimes labelled 3–7 and 0 in school charts.'],['Use atomic number','Na is number 11. Elements are ordered by proton number. Mass usually rises too, but argon (18) is heavier per atom on average than potassium (19). Sodium is a metal. Boron and silicon have some properties of both metals and non-metals.']],
  make(n){
   const i=(n*7+10+Math.floor(n/20))%20,r=rows.findIndex(row=>row.includes(i)),g=groups[rows[r].indexOf(i)];
   const reason=`${names[i]} has symbol ${elements[i]} and atomic number ${i+1}. It is in period ${r+1} and group ${g}.`;
   if(n%4===3||Math.floor(n/20)%2)return calc(`Which group (1–18) contains ${names[i].toLowerCase()} (${elements[i]})?`,g,how,reason);
   if(n%3===0)return ask(`Which symbol stands for ${names[i].toLowerCase()}?`,[elements[i],pick(elements,i+1),pick(elements,i+7)],0,'Locate the name in the model and read its one- or two-letter code.',reason);
   if(n%3===1)return ask(`How is ${names[i].toLowerCase()} usually classified?`,categories,family(i),'Use the chart. Two elements in this set have intermediate properties.',reason+' Its category is '+categories[family(i)].toLowerCase()+'.');
   return calc('What is the period number of '+elements[i]+'?',r+1,how,reason);
  },
  apply:'Find the element below oxygen, then the one to its right in period 3. Record both names and symbols.',
  criteria:['Sulfur is S in group 16.','Chlorine is Cl in group 17.','Both are non-metals in period 3.']
 });
 const atoms={Ne:'#f8d59c',H:cream,O:coral,C:'#b8cbde',N:sky,S:'#ffe46d'};
 const particleNames=['Ne','O₂','H₂O','CO₂','NH₃','SO₂'];
 const formulaParts=[['Ne'],['O','O'],['O','H','H'],['C','O','O'],['N','H','H','H'],['S','O','O']];
 const atom=(x,y,s)=>dot(x,y,17,ink)+dot(x,y,15,atoms[s])+txt(x,y+5,s);
 function particle(i,x,y){
  const a=formulaParts[i],h=a.length;
  const sites=h===1?[[0,0]]:h===2?[[-16,0],[16,0]]:i===3?[[0,0],[-32,0],[32,0]]:h===4?[[0,0],[0,-32],[-28,16],[28,16]]:[[0,-10],[-25,11],[25,11]];
  return at(x,y,sites.map(([u,v],k)=>atom(u,v,a[k])).join(''));
 }
 const pure=i=>i<2?'Element':'Compound';
 const conclusion=i=>i===0?'Ne is a single atom of neon.':i===1?'Each pair has only oxygen atoms. Two atoms can belong to one element.':particleNames[i]+' contains bonded atoms of different elements.';
 studioPacks.push({
  id:'particle-lens',subject:'chemistry',title:'Identify a particle sample',goal:'Tell a pure element, a pure compound and a mixture apart.',
  controls:[ctrl('First substance',particleNames),ctrl('Second substance',particleNames)],
  model([a,b]){
   const art=rect(0,0,400,202,'#1d4a5a')+repeat(6,i=>particle(i%2?b:a,70+130*(i%3),55+93*Math.floor(i/3)));
   return frame(art,`${a===b?'Six particles of '+particleNames[a]:'Three particles of '+particleNames[a]+' and three of '+particleNames[b]}. Touching circles show bonded atoms in this model. <b>${a===b?'Pure '+pure(a).toLowerCase()+'. '+conclusion(a):'Mixture. Two different substances share the container.'}</b>`,202);
  },
  steps:[['Find a particle','With O₂ on both controls, trace one touching pair. Each pair has two oxygen atoms.'],['Count element types','Only oxygen is present. O₂ is an element. Now set both controls to H₂O. Each water molecule has two hydrogen atoms and one oxygen atom. Pure water is a compound.'],['Compare the whole sample','Leave water on the left and set the second substance to O₂. There are now two substances together, a mixture. Each keeps its own formula.']],
  make(n){
   const a=(Math.floor(n/2)+n%2)%6,mix=n%2===1,b=mix?pick([0,1,2,3,4,5],a+1+Math.floor(n/12)%5):a;
   const q=mix?`A tank contains ${particleNames[a]} and ${particleNames[b]}. They have not reacted. What is the whole sample?`:`Every particle in a container has the formula ${particleNames[a]}. What is the whole sample?`;
   return ask(q,['Pure element','Pure compound','Mixture'],mix?2:a<2?0:1,'Count the different substances before counting the different elements in one particle.',mix?'Two substances are present together. The whole sample is a mixture.':conclusion(a)+' Every particle is the same.');
  },
  apply:'Sketch three small containers for pure neon, pure carbon dioxide and a mixture of both. Add a key.',
  criteria:['Show single Ne atoms.','Draw two O atoms attached to each C atom.','Show both particle types separately inside the mixture.']
 });

 // These are observations of prepared samples, not a practical procedure.
 const sampleNames=['Iron + sulfur','Iron sulfide','Sodium chloride','Mineral water','Air'];
 const sampleEvidence=[
  ['Mixture','Iron grains and yellow sulfur grains remain distinct.','A magnet can pick out the iron grains.','The proportions can vary. The iron keeps its magnetic behaviour.'],
  ['Compound','The sample is one dark solid.','A magnet cannot pull out separate iron grains from pure FeS.','FeS has one iron for every sulfur in this formula. Its properties differ from those of its elements.'],
  ['Compound','This sample is a white crystalline solid.','The crystals are neither a shiny metal nor a greenish gas.','Sodium and chlorine form sodium chloride, NaCl. Its ions occur in a fixed 1 to 1 ratio.'],
  ['Mixture','The clear sample looks uniform.','A water analysis shows several dissolved salts.','Different springs contain different amounts of dissolved substances. A clear liquid can be a mixture.'],
  ['Mixture','The gas sample looks uniform.','An analysis detects both nitrogen and oxygen.','Green pairs represent nitrogen and orange pairs oxygen. The two gases remain separate substances. The model omits trace gases.']
 ];
 const grain=(x,y,colour)=>at(x,y,path('M-8 3L-3 -6L7 -4L8 2L3 7L-6 5Z',colour,ink,1));
 function specimen(i,detail){
  const iron='#b3bfc4',sulfur='#ffe068',solid='#253849',glass='#6f9daf';
  const picture=i===0?repeat(16,n=>grain(44+n%8*16,n%2||!detail?116+Math.floor(n/8)*16:56+Math.floor(n/8)*16,n%2?sulfur:iron)):
    i===1?path('M38 130L49 80L76 73L105 46L150 68L165 126L139 141L57 141Z',solid,ink,3)+line('M49 80L96 92L105 46M96 92L139 141M96 92L150 68',glass,2):
    i===2?repeat(14,n=>at(47+n%7*17+(n%2)*5,99+Math.floor(n/7)*19+Math.sin(n)*7,rect(-10,-10,20,20,'#fff',2),n*37)):
    i===3?rect(34,75,134,66,'#90d8f0')+(detail?repeat(7,n=>dot(51+n*16,94+(n*41)%35,4,teal)):''):
    detail?repeat(9,n=>at(52+n%3*49,52+Math.floor(n/3)*36,dot(-8,0,8,n%7?teal:coral)+dot(8,0,8,n%7?teal:coral),30*n)):'';
  const probe=detail&&i<2?rect(43,12,116,29,coral,5)+txt(101,32,'Magnet'):'';
  return rect(0,0,400,203,ink)+rect(12,7,176,156,sky,9)+picture+probe+
    line('M32 40V143H170V40',ink,3)+txt(294,52,'Sample',sky)+txt(294,79,sampleNames[i],cream,17)+
    txt(294,109,detail?'Evidence':'Appearance',mint)+txt(294,135,(detail?['Iron moves','No iron grains','New properties','Dissolved salts','Different gases']:['Two colours','Dark solid','White crystals','Clear liquid','Colourless gas'])[i],cream,16)+
    txt(200,190,detail?sampleEvidence[i][0]:'Predict first. Then inspect the evidence.',gold,16);
 }
 studioPacks.push({
  id:'substance-change',subject:'chemistry',title:'Mixture or new compound?',goal:'Use properties and composition to decide whether substances have chemically combined.',
  controls:[ctrl('Sample',sampleNames),ctrl('View',['Appearance','Evidence'])],
  model([i,k]){
   const e=sampleEvidence[i];
   return frame(specimen(i,k),k?e[2]+' '+e[3]+(i>=3?' Dots are a model of the contents, drawn much larger than life.':''):e[1]+' Would you classify it as a compound or a mixture?',203);
  },
  steps:[['Start with a prediction','The sample contains both iron and sulfur. This alone cannot tell you whether they have reacted.'],['Check the evidence','In the mixture, a magnet pulls out iron grains. The iron still has its own properties.'],['Compare the compound','In pure iron sulfide, FeS, the elements are chemically combined. A magnet cannot separate the iron from the compound.'],['Try a different case','Mineral water looks uniform. Dissolved substances can be present in different amounts, so mineral water is a mixture.']],
  make(n){
   const cases=[
    ['A magnet lifts grey iron grains out of yellow sulfur. What does this show?','The iron retains a property of its own','Sulfur has become iron','A pure compound has formed','Can the pieces still be separated by a magnet?','The iron can be separated because it remains iron in this mixture.'],
    ['Pure FeS contains iron and sulfur in a fixed ratio. Which term fits?','Compound','Mixture','Element','Count element types and check how they are joined.','Two different elements are chemically combined.'],
    ['A clear spring sample contains dissolved salts. What is it?','Mixture','Pure water','One element','Appearance can hide dissolved substances.','The water and salts are different substances.'],
    ['Why does sodium chloride have different properties from sodium?','A new compound has formed','Sodium only changed shape','There is no sodium in NaCl','Look at what happened to the elements.','The ions in the salt form a new structure with its own properties.'],
    ['Air contains nitrogen and oxygen gases together. What describes air?','A mixture','A pure compound','An element','Are all the gas particles identical?','Different substances share the same space.'],
    ['Why does a magnet fail to extract iron from pure iron sulfide?','Iron is chemically combined with sulfur','The iron atoms vanished','Sulfur hides loose iron grains','Compare iron grains with the compound FeS.','Iron is part of a new compound. A magnet cannot separate its elements.'],
    ['Two lakes contain different quantities of dissolved salt per litre. Which idea does this illustrate?','A mixture can have variable proportions','Each lake is a new element','Water has a different formula in each lake','Consider what has changed.','Varying the amount of dissolved salt leaves water molecules as H₂O.'],
    ['Which fact alone proves a particular sample is a mixture?','It contains both water and dissolved oxygen','It is transparent','It contains two elements','Two elements can also form one compound.','Water and oxygen are distinct substances. Transparency alone tells us little.']
   ];
   const [q,a,b,c,h,w]=pick(cases,n);
   return ask(q,[a,b,c],0,h,w);
  },
  apply:'Write labels for two sample jars. Both contain iron and sulfur. One holds a mixture, the other pure iron sulfide. Which observation would help you tell them apart?',
  criteria:['Give the magnet observation for each jar.','Explain what happens to the properties of the iron.','Use the words mixture and compound accurately.']
 });
 const salts=[
  ['NaCl','Sodium','chlorine','chloride',[['Na',1],['Cl',1]]],
  ['MgO','Magnesium','oxygen','oxide',[['Mg',1],['O',1]]],
  ['CaCl₂','Calcium','chlorine','chloride',[['Ca',1],['Cl',2]]],
  ['Na₂O','Sodium','oxygen','oxide',[['Na',2],['O',1]]],
  ['Li₃N','Lithium','nitrogen','nitride',[['Li',3],['N',1]]],
  ['K₂S','Potassium','sulfur','sulfide',[['K',2],['S',1]]],
  ['NaBr','Sodium','bromine','bromide',[['Na',1],['Br',1]]],
  ['KCl','Potassium','chlorine','chloride',[['K',1],['Cl',1]]],
  ['CaO','Calcium','oxygen','oxide',[['Ca',1],['O',1]]],
  ['MgS','Magnesium','sulfur','sulfide',[['Mg',1],['S',1]]],
  ['K₃P','Potassium','phosphorus','phosphide',[['K',3],['P',1]]]
 ];
 const readFormula=([a,b],n)=>`${n} × ${a[1]} = ${n*a[1]} ${a[0]} and ${n} × ${b[1]} = ${n*b[1]} ${b[0]}`;
 studioPacks.push({
  id:'formula-reader',subject:'chemistry',title:'Decode a chemical formula',goal:'Name a binary salt and count atoms or ions from symbols and subscripts.',
  controls:[ctrl('Formula',salts.map(a=>a[0])),ctrl('Formula units',['1','2','3'])],
  model([i,z]){
   const [f,m,other,end,parts]=salts[i],n=z+1;
   const art=rect(0,0,400,190,ink)+txt(200,38,(n===1?'':n)+f,cream,26)+
    parts.map(([symbol,count],j)=>at(102+196*j,0,rect(-90,51,180,123,j?sky:mint,10)+
    txt(0,76,symbol+' × '+count+' per unit')+
    repeat(n,r=>repeat(count,k=>dot((k-(count-1)/2)*33,97+r*27,12,ink)))+
    txt(70,157,n*count))).join('');
   return frame(art,`<b>${m} ${end}</b> contains ${m.toLowerCase()} and ${other}. ${readFormula(parts,n)}. Each dot represents one ion. The diagram counts ions, without showing their arrangement.`);
  },
  steps:[['Split at capitals','CaCl₂ has Ca (calcium) and Cl (chlorine). A lower-case l joins C to make Cl.'],['Read down and across','Ca has no small number, so count one. The small ₂ applies to Cl only. In 3CaCl₂, multiply both counts by three. That gives 3 calcium ions and 6 chloride ions.'],['Read a longer formula','CaCO₃ has three element symbols. Count 1 Ca, 1 C and 3 O for a total of 5 atoms per formula unit. The name is calcium carbonate.'],['Name a binary salt','Name the metal first. For these two-element salts, change the second name to an ending in -ide. Calcium and chlorine give calcium chloride.']],
  make(n){
   const i=(Math.floor(n/3)+n%3)%salts.length,[f,m,other,end,parts]=salts[i],k=1+n%3;
   if(k===1)return ask('Which is the usual name of '+f+'?',[m+' '+end,m+' '+other,m+' '+(end==='oxide'?'chloride':'oxide')],0,'Spot the metal and use an -ide ending.',m+' comes first, then '+other+' gives '+end+'.');
   if(k===2)return calc(`In ${k} formula units of ${f}, how many ions are there altogether?`,k*(parts[0][1]+parts[1][1]),'Count both types in one unit, then scale up.',readFormula(parts,k)+'. Add these for '+k*(parts[0][1]+parts[1][1])+' ions.');
   const p=1+Math.floor(n/18)%5;
   const samples=[['H₂O','hydrogen',2],['CO₂','oxygen',2],['CO','oxygen',1],['O₂','oxygen',2],['CH₄','hydrogen',4],['H₂S','hydrogen',2],['NH₃','nitrogen',1]];
   const [mol,element,per]=pick(samples,Math.floor(n/3));
   return calc(`Count the ${element} atoms in ${p} ${p===1?'particle':'particles'} of ${mol}.`,p*per,'Read the subscript after the symbol. No subscript means one.',`Each ${mol} particle contains ${per} ${element} atom${per>1?'s':''}. Multiply ${p} × ${per} = ${p*per}.`);
  },
  apply:'Write a guide to the difference between 2H₂O and H₂O. Show both using labelled circles.',
  criteria:['One molecule of H₂O contains three atoms.','Two molecules contain four H and two O atoms.','The large 2 multiplies the whole formula.']
 });
 const processes=['Movement','Respiration','Sensitivity','Growth','Reproduction','Excretion','Nutrition','Egestion'];
 const meaning=['Changing the position of all or part of the body','Releasing energy from nutrients in cells','Detecting a change and responding to it','A lasting increase in size or mass','Producing new individuals','Removing waste products made by the body','Obtaining or making nutrients for energy and growth','Passing undigested food out of the body'];
 const signs=[
  ['A fish bends its tail from side to side.','A shoot changes the angle of a leaf.','A crab walks sideways.'],
  ['Muscle cells release energy from glucose.','Root cells break down sugar to release energy.','A fish cell uses oxygen to release energy from nutrients.'],
  ['An eye detects a drop in light.','A root detects gravity.','A lizard senses a change in temperature.'],
  ['A young fish becomes longer over several weeks.','A new shoot gains lasting mass.','A chick becomes taller as its bones lengthen.'],
  ['An adult produces offspring.','A plant produces seeds containing new embryos.','One cell divides to become two new individuals.'],
  ['Gills release carbon dioxide made in cells.','A leaf releases extra oxygen made in photosynthesis.','Kidneys remove urea from the blood into urine.'],
  ['A fish takes in food.','A leaf uses light to make sugar.','A rabbit eats grass to obtain nutrients.'],
  ['A fish passes out undigested food.','Leaves do not have a gut. Contrast this with the fish.','A bird passes out undigested food.']
 ];
 const fish=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})">`+
  path('M-44 0Q-13 -47 46 0Q-13 47 -44 0L-67 22V-20Z',gold,ink,2)+
  path('M-28 -14Q-12 -39 3 -22Z M-4 -4L-26 10V-2Z','#df7454')+
  line('M12 -14Q-5 0 12 14',ink)+dot(25,-3,6,cream)+dot(24,-3,4,ink)+'</g>';
 const plant=(x,y,size,angle=0)=>`<g transform="translate(${x} ${y}) scale(${size})">`+
   line('M0 0V-82',teal,5)+
   at(0,-40,path('M0 0Q-52 10 -48 -28Q-7 -33 0 0','#19835f',teal,2)+line('M-35 -18L0 -2',mint),angle)+
   path('M0 -51Q5 -96 44 -86Q41 -43 0 -51','#19835f',teal,2)+
   line('M0 -51L29 -78',mint)+
   path('M-30 0H30L23 32H-23Z','#a65142')+'</g>';
 function lifeScene(a,p){
  const bg=rect(0,0,400,190,a?sky:'#186480')+
   (a?rect(0,127,400,63,'#cb9467')+dot(340,39,26,'#ffe290'):repeat(8,i=>dot(38+37*i,24+i*i*17%98,4,'#72b2c5')));
  const figure=(x,s)=>a?plant(x,120,s):fish(x,80,s);
  const names=['Position','Energy release','Detect change','Lasting change','Offspring','Cell waste','Nutrients','Undigested food'];
  const marks=[
   (a?plant(99,121,.85)+arrow(158,85,80,0,ink)+plant(284,121,.85,45):arrow(147,80,95,0,cream)+figure(109,.64)+figure(305,.64)),
   figure(94,.9)+rect(172,32,208,97,ink,12)+txt(276,60,'Inside cells',mint)+txt(276,87,'Sugar breaks down',cream)+txt(276,112,'Energy released',gold),
   figure(108,.9)+rect(197,52,174,53,ink,10)+txt(284,84,a?'Gravity ↓':'Light level ↓',cream,18),
   figure(87,.52)+arrow(136,90,65,0,a?ink:cream)+figure(292,1.16),
   figure(102,1)+arrow(172,84,53,0,a?ink:cream)+(a?repeat(3,i=>dot(262+i*33,80,10,'#763b2f')):fish(271,57,.44)+fish(323,107,.44)),
   figure(100,1)+arrow(144,57,82,-12,a?ink:cream)+rect(235,25,120,55,ink,10)+txt(295,58,a?'Oxygen':'CO₂',cream),
   figure(93,1)+rect(213,57,169,45,ink,8)+txt(297,86,a?'Sugar made':'Food taken in',cream)+(a?'':arrow(210,79,59,180,cream)),
   figure(287,.9)+rect(12,57,170,45,ink,8)+txt(97,86,a?'No gut':'Food remains',cream)+(a?'':arrow(222,79,43,180,cream))
  ];
  return bg+marks[p]+rect(0,154,400,36,ink)+txt(200,178,names[p]+' · '+processes[p],cream,16);
 }
 studioPacks.push({
  id:'life-signs',subject:'biology',title:'Spot signs of life',goal:'Connect seven life processes to evidence in plants and animals.',
  controls:[ctrl('Observe',['Fish','Plant']),ctrl('Compare these clues',['Movement and sensing','Food and energy','Growth and offspring','Excretion and egestion']),ctrl('Explore the pair',['First process','Second process'])],
  model([a,b,c]){
   const p=[[0,2],[6,1],[3,4],[5,7]][b][c];
   return frame(lifeScene(a,p),signs[p][a]+(p===7?' Egestion is separate from the seven life processes.':'')+' <b>'+processes[p]+'</b> means '+meaning[p].toLowerCase()+'.');
  },
  steps:[['Recall the seven','MRS GREN stands for movement, respiration, sensitivity, growth, reproduction, excretion and nutrition.'],['Follow energy','A fish eats food. That is nutrition. Its cells release energy from nutrients through respiration. Breathing brings in oxygen for aerobic respiration.'],['Trace a waste','Carbon dioxide is made in cells. Removing it is excretion. Passing undigested food out of the gut is egestion.'],['Test your reasoning','A robot moves and senses light. Those two signs alone do not prove it is alive. Consider evidence across the whole life cycle.']],
  make(n){
   const i=n%7,ex=Math.floor(n/7)%3;
   const choices=[i,(i+1+ex)%7,i===5?7:(i+4+ex)%7];
   return ask(signs[i][ex]+' Which life process is highlighted?',choices.map(z=>processes[z]),0,'Look at what is changing. Is matter entering, being used or leaving? Give the most direct match.',processes[i]+' means '+meaning[i].toLowerCase()+'.',['',...choices.slice(1).map(z=>processes[z]+' means '+meaning[z].toLowerCase()+'.')]);
  },
  apply:'Compare a seedling with a wind-up toy. List two signs of life the toy cannot carry out and one thing both can do.',
  criteria:['Include two processes such as growth and respiration.','Both can move parts of their structure.','Explain why movement on its own is weak evidence.']
 });
 const vFacts=[
  ['Viruses contain genetic material.','A feature shared with life','A living cell also has genetic material. This alone cannot settle the classification.'],
  ['A virus particle has no cellular structures for making its own proteins.','Evidence of dependence','A virus is acellular. It relies on a host cell for this.'],
  ['Viral populations can evolve over time.','A feature shared with life','Evolution is also seen in populations of living things.'],
  ['A virus needs a living host cell to make new copies.','Evidence of dependence','It cannot make copies on its own.'],
  ['A virus has no independent respiration.','Evidence of dependence','It relies on host cells for energy.'],
  ['A virus is much smaller than many cells.','Size evidence only','Small size cannot settle whether something is alive.']
 ];
 const judgement=['A feature shared with life','Evidence of dependence','Size evidence only'];
 const historyFacts=[
  ['1892','Dmitri Ivanovsky','Evidence pointed to an infectious cause of tobacco mosaic disease much smaller than expected.'],
  ['1898','Martinus Beijerinck','He proposed that the cause was a different kind of infectious agent.']
 ];
 studioPacks.push({
  id:'virus-evidence',subject:'biology',title:'Is a virus alive?',goal:'Compare evidence for two viewpoints and check a historical source.',
  controls:[ctrl('Compare',['Virus particle','Animal cell']),ctrl('Evidence',['Structure','Energy','Copies']),ctrl('History',['1892','1898'])],
  model([cell,k,h]){
   const pic=cell?dot(107,96,72,'#77cdb6')+dot(107,96,67,'#bae8c2')+dot(91,87,30,'#679d9f')+dot(87,80,16,teal)+at(142,111,rect(-19,-8,38,16,'#b56746',8)+line('M-13 0l6 -4 8 8 7 -8 6 5',cream),-31):
    dot(107,96,53,gold)+repeat(10,i=>at(107,96,path('M0 -46L14 -51L16 -37Z',coral),36*i))+dot(107,96,34,ink)+line('M85 96q11 -32 19 -2t17 -8l8 9M88 110q13 -10 18 0t13 0',mint,4);
   const pairs=[['Protein coat','No cell'],['No respiration','of its own'],['Needs a living','host cell'],['Cell membrane','Nucleus shown'],['Respiration','in the cell'],['Some cells','can divide']][k+3*cell];
   const hist=historyFacts[h];
   return frame(rect(0,0,400,190,ink)+pic+txt(294,50,cell?'Animal cell':'Virus particle',gold,18)+txt(294,87,pairs[0],cream)+txt(294,109,pairs[1],cream)+txt(294,151,'Sizes simplified',sky,14),
   (cell?'Example animal cell':'Example virus')+' · '+pairs.join(k===0?'. ':' ')+'. <br><b>'+hist[0]+' · '+hist[1]+'</b> · '+hist[2]);
  },
  steps:[['State a criterion','Do we require something living to consist of cells? Viruses have genetic material inside a protein coat, but no cells.'],['Weigh both sides','Viral populations evolve, a feature shared with life. Viruses cannot respire independently or make copies outside a living cell. These observations explain the debate.'],['Check the timeline','An observation in 1892 and an explanation in 1898 were different contributions. For a traceable account, look up H. Lecoq’s 2001 historical review, PubMed 11570281. Compare its dates with another signed source.'],['Evaluate the account','Record the author, title and year. State which claim the reference supports. Give one reason to trust it and one detail you would check in a second source.']],
  make(n){
   const i=[0,3,5,6,1,7,2,4,8][n%9];
   if(i===6)return ask('Which source makes it easiest to check a claim about the discovery of viruses?',['A signed history review citing original papers','A widely shared unsigned post','A caption with no source'],0,'Can you trace the evidence?','A named author and references let you check how the conclusion was reached.');
   if(i===7)return ask('Which contribution came first?',['Ivanovsky’s 1892 observations','Beijerinck’s 1898 interpretation','Both happened in 1898'],0,'Separate observation from later interpretation.','1892 comes six years before 1898.');
   if(i===8)return ask('Which claim is strongest if your definition of life requires cells?',['Viruses fail the cell criterion','Anything that changes is alive','Small things cannot be alive'],0,'Which argument directly applies the stated rule?','A virus is acellular. The claim follows from the specific definition in the question.');
   const [q,a,why]=vFacts[i];
   return ask(q+' What does this observation best illustrate?',judgement,judgement.indexOf(a),'Does this tell you about size, a shared feature, or reliance on a host?',why);
  },
  apply:'Give one argument for classifying viruses as living and two against. State your criterion and conclusion. Name one historical source and explain why you chose it.',
  criteria:['Use a feature such as evolution for the living side.','Explain why dependence on a living cell matters.','Mention a second point such as the absence of cells.','State your criterion and conclusion.','Identify a source and explain how you checked it.']
 });
 const specimens=['Horse','Donkey','Mule'];
 function equid(id,x,body){
  const ear=[17,31,26][id],coat=[body,'#ac9a84','#c88b51'][id];
  return at(x,47,
    path('M-40 38Q-64 54 -60 86L-67 84Q-63 39 -44 32Z',ink)+
    [-40,-24,21,34].map((v,k)=>at(v,54,path('M-5 0Q-10 11 -3 25L-5 46H4L5 24 10 4Z',k%2?ink:coat)+rect(-6,43,14,6,ink,2))).join('')+
    path('M-52 48Q-52 24 -27 26L8 28Q15 23 25 -1L50 -5 65 15Q73 23 65 29L43 17 32 52Q25 68 -3 65L-37 63Q-51 61 -52 48Z',coat,ink,2)+
    path('M5 24L14 -4 43 -12 48 -2 27 3 14 28Z',ink)+
    path(`M37 -4l-4 -${ear} 14 ${ear-1} 8 -${ear-2} -1 ${ear+6}Z`,coat,ink,2)+
    dot(48,7,3,ink)+dot(63,21,2,ink)+
    txt(-1,135,specimens[id],cream,18));
 }
 const pairsList=[[0,0],[0,1],[1,2],[2,0]];
 studioPacks.push({
  id:'species-clues',subject:'biology',title:'Compare horses, donkeys and mules',goal:'Distinguish an observation from evidence about species.',
  controls:[ctrl('Compare',['Two horses','Horse and donkey','Donkey and mule','Mule and horse']),ctrl('Clue',['Appearance','Family record'])],
  model([p,c]){
   const [a,b]=pairsList[p];
   const first=['Two different coat colours can occur within one species.','Both have hooves and manes. The donkey has longer ears here.','Both have long ears. Similar ears alone cannot establish species.','The mule has longer ears here. Both have four legs and a tail.'][p];
   const second=['These horses can have fertile offspring. Their young can themselves reproduce.','A female horse and male donkey can have a mule. Mules are usually infertile.','The mule has a horse mother and donkey father. It is a hybrid.','A mule is a hybrid. Its appearance alone cannot tell you whether it is fertile.'][p];
   return frame(rect(0,0,400,190,sky)+path('M0 108L133 61 221 103 310 79 400 115V153H0Z','#6b9e8f')+rect(0,122,400,68,'#d3ba76')+rect(0,153,400,37,ink)+
    equid(a,100,'#df965d')+equid(b,286,'#fae3c5')+
    (c?rect(113,98,174,27,ink,7)+txt(200,116,p===0?'Fertile offspring':p===1?'Mule offspring':'Hybrid ancestry',cream):''),
   specimens[a]+' and '+specimens[b].toLowerCase()+' · '+(c?second:first));
  },
  steps:[['Describe what you see','Compare the drawings. A horse and a donkey both have hooves. In this sketch, the donkey has longer ears. Ear length alone cannot prove a species boundary.'],['Ask about the young','In one common model for sexually reproducing animals, same-species populations can interbreed naturally and have fertile offspring. Fertile means able to reproduce.'],['A second comparison','An Indian rhinoceros usually has one horn, a white rhinoceros two. Horn count is an observable difference. To test the biological species idea, look for evidence about fertile offspring too.'],['Check the next generation','A horse and donkey can have a mule. Mules are usually infertile. That supports placing horses and donkeys in different species. This model has limits, especially for organisms that reproduce asexually.']],
  make(n){
   const cases=[
    ['Two wild populations interbreed naturally and produce fertile offspring. What does this support?','They may belong to one species','They must have identical colouring','They must be different species','Compare the ability to reproduce across generations.','Fertile offspring can reproduce in turn. This supports the same-species explanation.'],
    ['A horse and donkey have a healthy mule. What else matters for the biological species test?','Whether the mule can reproduce','How tall the mule is','How strong the mule is','Healthy and fertile mean different things.','The question is whether the offspring can produce young of their own.'],
    ['Which is a direct observation from the drawings of the horse and donkey?','Both have four legs','Both have identical genes','Both have fertile young together','What can you see without extra records?','Legs can be counted. Genes and fertility require other evidence.'],
    ['Two animals look nearly identical. What can you conclude about their species?','More evidence is needed','They must belong to the same species','They cannot be related','Think about what a picture can show.','Appearance alone does not settle whether populations can interbreed.'],
    ['Which description best fits a mule?','A hybrid, usually infertile','A breed of horse','An unrelated third parent','Trace its parents.','It is offspring of two different species, a horse and a donkey.'],
    ['Why might two horses have different coat colours?','Variation within the species','One must be a donkey','They must be unable to have young','How much variation can one species show?','Individuals of a species can differ in several visible features.'],
    ['Why is the interbreeding test unsuitable for an organism that reproduces only by splitting in two?','It does not need a mating partner','Its young are always infertile','It does not grow','Does this population mate?','Asexual reproduction does not involve two parents interbreeding.'],
    ['Which observation distinguishes an adult Indian rhinoceros from an adult white rhinoceros in a field guide?','Normally one horn compared with two','One can breathe and one cannot','One has four legs and the other has two','Compare the number of horns.','Indian rhinos usually have one horn. White rhinos usually have two.'],
    ['Which feature gives the clearest first split in a key for a horse, a donkey and a bird?','Feathers present or absent','Friendly or unfriendly','Large or quite large','Use a feature two observers could score the same way.','Feathers separate the bird from both mammals.']
   ];
   const [q,a,b,c,h,w]=pick(cases,n);
   return ask(q,[a,b,c],0,h,w);
  },
  apply:'Compare two animals from the model. Record three similarities, a difference and one question the picture cannot answer.',
  criteria:['Include observable details such as legs, ears and tail.','Describe a difference in shape, length or colour.','Keep claims about fertility separate from visible features.']
 });


 // A closed set makes every yes/no identification checkable.
 const beasts=['Snail','Ant','Spider'];
 const legCounts=[0,6,8];
 function beast(i){
  if(!i)return path('M-42 12Q-16 8 17 0L29 -24Q43 -31 45 -15L42 11Q37 18 -42 18Z',mint,ink,2)+
   dot(-10,-6,23,gold)+line('M-27 4C-44 -25 9 -36 7 -6C7 14 -25 13 -21 -5Q-16 -20 -5 -9Q-1 -1 -10 0',ink,3)+
   line('M36 -18L30 -33M40 -17L49 -30',mint,3)+dot(30,-34,3,cream)+dot(49,-30,3,cream);
  const n=legCounts[i]/2;
  return repeat(n,j=>[1,-1].map(sign=>{
   const d=(j-(n-1)/2);
   return line('M'+(d*7)+' 0L'+(d*23)+' '+19*sign+'L'+(d*27)+' '+34*sign,cream,4);
  }).join(''))+dot(-15,0,i===1?13:18,gold)+dot(6,0,i===1?8:12,coral)+(i===1?dot(22,0,10,mint)+line('M27 0l13 -12M27 0l13 12',mint,2):'');
 }
 studioPacks.push({
  id:'species-key',subject:'biology',title:'Build an identification key',goal:'Test a yes or no question against all three animals, then separate the remaining pair.',
  controls:[ctrl('Animal',beasts),ctrl('First question',['Has legs?','Has six legs?','Has eight legs?'])],
  model([i,k]){
   const single=k,others=[0,1,2].filter(j=>j!==k),one=i===single;
   const first=['Has legs?','Six legs?','Eight legs?'][k];
   const second=k===0?'Six legs?':'Has legs?';
   const verdict=(v)=>v?'Yes':'No';
   const follow=k===0?i===1:i!==0;
   const left=one?gold:sky,right=one?sky:gold;
   const g=rect(0,0,400,211,ink)+at(65,62,beast(i))+txt(65,119,legCounts[i]+' legs',cream)+
    rect(155,6,174,33,cream,7)+txt(242,28,first)+
    line('M241 39V54H160V86',left,3)+line('M241 39V54H316V86',right,3)+
    txt(185,77,verdict(k!==0),left)+txt(343,77,verdict(k===0),right)+
    rect(127,86,69,31,left,6)+txt(161,107,beasts[single])+
    rect(249,86,135,31,right,6)+txt(316,107,second)+
    repeat(2,j=>{
      const id=k===0?others[j]:others[1-j],colour=id===i?gold:sky,x=263+92*j;
      return line('M316 117V129H'+x+'V164',colour,3)+txt(x+(j?-23:26),152,verdict(!j),colour)+
       rect(x-38,164,76,33,colour,6)+txt(x,186,beasts[id]);
    })+txt(70,171,'Identified',mint)+txt(70,191,beasts[i],gold,17);
   return frame(g,'Count the legs in this drawing. '+first+' '+verdict(k?one:!one)+'. '+(one?'That answer leaves just one animal.':second+' '+verdict(follow)+'.')+' <b>'+beasts[i]+'.</b> The key only identifies the three animals shown.',211);
  },
  steps:[['Choose a visible feature','Try “Does it have legs?” The snail has no legs. The ant and spider both have legs.'],['Split the pair','For the two animals with legs, ask “Does it have six legs?” Yes gives the ant. No gives the eight-legged spider in this set.'],['Check all the paths','Test all three animals. Each should reach exactly one name. Change the first question. Can you still identify all three?']],
  make(n){
   const cases=[
    ['Which question separates a snail from an ant and a spider?','Does it have legs?','Does it have six legs?','Does it have eight legs?','Find a feature shared by the two animals with legs.','The snail has none. Ants have six and spiders have eight.'],
    ['Which feature separates an ant from a spider?','Six or eight legs','Has legs','Can move','Look for a feature that differs between them.','An ant has six legs and a spider has eight.'],
    ['A key for snails, ants and spiders says “Has legs? Yes. Six legs? No.” Which animal fits?','Spider','Ant','Snail','Rule out the snail first.','Of this pair, the spider has eight legs.'],
    ['Which question is easiest for two observers to agree on?','Does it have a shell?','Is it pretty?','Does it look odd?','Use an observable feature.','A shell can be observed. The other choices depend on opinion.'],
    ['A beetle with six legs joins an ant, a spider and a snail. What must change?','Add a way to separate the two six-legged animals','Remove the snail','Keep the same key','Trace the path of each six-legged animal.','Leg count alone sends a beetle and an ant to the same place.'],
    ['Two different animals reach the same name in a key. What could help?','A question about a difference between them','More colours on the page','A question about a feature both share','A good split must separate these animals.','Opposite answers lead to different labels.'],
    ['What is a good final check for a key?','Follow each path with the correct specimen','Choose the shortest path','Test only one animal','Look for possible mistakes on every path.','Each specimen should lead to its correct label.']
   ];
   const [q,a,b,c,h,w]=pick(cases,n);return ask(q,[a,b,c],0,h,w);
  },
  apply:'Draw your own key for a bird, a horse and an ant. Start with a feature you can see. Check each branch.',
  criteria:['Each question has two possible answers.','The decisions use visible features.','Every animal reaches its own label.']
 });
})();
