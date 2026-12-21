// Fictional geography models use rounded teaching data. Historical activities
// distinguish a simulation or reconstruction from a documented source.
// Reading behind the models:
// https://education.nationalgeographic.org/resource/urbanization/
// https://unhabitat.org/sites/default/files/download-manager-files/Fact%20Sheet%20-%20Participatory%20Slum%20Upgrading%20Programme.pdf
// https://www.unesco.org/en/silk-roads/about-silk-roads
// https://idp.bl.uk/discover/learning/the-eastern-silk-roads/articles/economy-and-trade-trade-networks/
// https://www.loc.gov/item/2021668052/
// https://www.getty.edu/cona/CONAFullSubject.aspx?subid=700009008
// https://www.loc.gov/exhibits/bibles/the-gutenberg-bible.html
// https://festival.si.edu/articles/2002/paper
;(()=>{
 const ink='#163649',night='#10283a',pine='#135e59',aqua='#7adacb',cream='#ffedc7',yellow='#ffcb66',peach='#fa9673',white='#fffdfa';
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const line=(d,c=ink,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
 const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const at=(x,y,s,b)=>`<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
 const txt=(x,y,t,c=ink,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" font-weight="700" font-size="${size}" fill="${c}">${t}</text>`;
 const tag=(x,y,w,t,c=ink)=>box(x-w/2,y-17,w,25,c,6)+txt(x,y,t,white,14);
 const frame=(svg,text)=>`<svg viewBox="0 0 400 200" width="100%" aria-hidden="true" style="display:block;border-radius:13px">${svg}</svg><p>${text}</p>`;
 const choice=(label,...choices)=>({label,choices});
 const task=(q,good,b,c,hint,why,wb,wc)=>({q,options:[good,b,c],answer:0,hint,why,wrong:['',wb||'Check which detail supports that choice.',wc||'Test that idea against the evidence.']});
 const placeNames=['Amber Bay','Palm Valley','East Quay','Stonebridge','Mango Hill','Blue Harbour'];
 const house=(x,y,s,c=cream)=>at(x,y,s,box(-15,-23,30,23,c)+shape('M-20 -22L0 -37 20 -22Z','#ae4e39')+box(-10,-17,7,8,ink)+box(2,-13,8,13,'#7c4b38'));
 const tree=(x,y,s)=>at(x,y,s,line('M0 0V-14','#854a34',5)+dot(0,-21,12,pine)+dot(-4,-23,8,'#64b780'));
 const clouds=box(0,0,400,200,'#a7d9e5')+dot(332,31,22,'#fff6bc')+shape('M0 96L55 38 100 79 166 14 230 75 265 40 341 97 400 56V200H0Z','#7d9ea1')+shape('M0 93L100 55 183 99 273 63 325 77 400 65V200H0Z','#80ac8b');
 const flats=(x,y,s)=>at(x,y,s,box(0,-76,51,76,cream)+box(35,-76,16,76,'#c37956')+rep(4,r=>rep(3,k=>box(4+k*11,-69+r*16,7,11,ink)))+box(16,-12,10,12,'#845039'));
 const factory=(x,y,s)=>at(x,y,s,box(7,-64,13,64,'#b74d38')+box(5,-67,17,6,'#8d382c')+shape('M0 0V-29L26 -42V-29L52 -42V-29L78 -42V0Z','#bd633b')+rep(5,i=>box(5+i*14,-25,9,16,ink)));
 // Urban growth and the causes of migration
 studioPacks.push({
  id:'crossing-town',subject:'geography',title:'From river crossing to city',
  goal:'Explain how a settlement grows and spot the forces behind migration.',
  controls:[choice('Move through time','Village','Market town','Industrial town'),choice('Build new homes','Near the centre','On farmland')],
  model([stage,fringe]){
   const river='M135 95Q220 117 200 145Q180 169 240 216';
   const town=clouds+box(0,94,400,106,'#b4c27b')+shape('M251 113L400 102V200H300Z','#e6b35c')+
    rep(7,i=>line('M'+(260+i*20)+' 116l42 88','#bd8438',3))+line(river,'#3d97ba',35)+line(river,'#93e4f4',5)+
    line('M0 150L175 135L225 135L400 145','#e1c397',13)+
    (stage?box(158,126,74,18,'#80513a')+rep(10,i=>box(161+7*i,127,5,15,'#f4b075'))+line('M270 85L268 142L300 200','#d8c297',10)+
      at(120,121,.85,box(-21,-28,42,28,'#a75f3d')+box(-22,-25,44,14,'#562e29')+rep(6,i=>box(-27+9*i,-33,9,13,i%2?white:peach))):'')+
    tree(18,115,.8)+house(48,109,.8)+house(79,113,.9)+tree(104,166,.95)+house(67,178,.93)+
    (stage===2?factory(269,117,.95)+flats(228,113,.72)+line('M0 190L142 177 400 173',ink,6)+line('M0 190L142 177 400 173',cream,2):tree(260,104,.8)+tree(298,112,.8))+
    (fringe?house(320,153,.83)+house(363,154,1.05)+house(388,164,.7):house(130,174,.9)+house(154,169,.8)+house(28,167,.7))+
    tag(87,28,156,['Farming village','Market town','Industrial town'][stage])+tag(310,186,166,fringe?'Fields built over':'Fields retained');
   return frame(town,['Water and flat fields help families grow food. The river also blocks direct travel.','The bridge brings buyers to the market. Farmers can sell a surplus and shops can grow.','Factory jobs attract workers. Rail can move goods to distant markets.'][stage]+' '+(fringe?'New housing spreads onto fields. This outward growth is urban sprawl.':'Fitting new houses into gaps saves farmland. Check whether services can cope.'));
  },
  steps:[['Read the site','Water, level ground and fertile soil help farming. A dry terrace above a river may flood less than its banks.'],['Find a link','Picture ten farms with spare grain. A new bridge gives more buyers access, so a regular market can support shops.'],['Follow the jobs','During Britain’s Industrial Revolution, steam powered machinery in many factories. Town jobs pulled migrants in. Fewer jobs on farms could push people away.'],['Trace the edge','Homes beyond the built-up edge can form suburbs. If neighbouring towns expand far enough, their built-up areas may join.']],
  make(n){
   const city=placeNames[Math.floor(n/8)%6],h='Ask what changed and where it happened.';
   const cases=[
    ['Farm machinery leaves fewer jobs in a village. What might encourage someone to leave?','A rural push factor','An urban pull factor','A falling birth rate','The job loss acts at the place people may leave. A pull would be an attraction elsewhere.'],
    ['New factory jobs offer better wages in town. What could attract new workers?','An urban pull factor','A rural push factor','Natural increase','A job offer is an attraction at the destination. Natural increase is births minus deaths.'],
    ['A bridge brings two farming districts together. Why might shops appear here?','More buyers can reach the crossing','The bridge makes soil more fertile','The bridge guarantees every farm a profit','A larger group of customers can support traders. The bridge changes access.'],
    ['Homes stretch over former fields beyond the town. Which process is visible?','Urban sprawl','Reusing a factory site','A fall in population','The built-up edge has spread over farmland. The map alone cannot give a population total.'],
    ['A railway links a factory to a port. How can this help the factory grow?','Goods can reach more distant buyers','Workers no longer need wages','Every raw material becomes free','A transport link can extend the market for the goods. Materials and labour still have costs.'],
    ['Choose a site for growing crops near a river while limiting flood exposure.','Fertile terrace above flood level','Low bank flooded each year','Rocky slope without soil','The terrace combines soil, nearby water and lower flood exposure.'],
    ['Two towns build towards one another until no fields separate them. What has joined?','Their built-up areas','Their populations must now be equal','Their rainfall patterns','The buildings meet at the edges. The map alone cannot show how many people live there.'],
    ['Why could a town powered by steam need a steady supply of coal?','Fuel heated water to make steam','Coal carried finished goods directly','Coal produced fertile soil','In a coal-fired engine, burning fuel heats water. Steam can drive machinery.']
   ];
   const [q,a,b,c,w]=cases[n%cases.length];return task(city+'. '+q,a,b,c,h,w);
  },
  apply:'Sketch the same river valley in two periods. Add a trade link and housing for new workers. Explain one benefit and one cost.',
  criteria:['I labelled a reason for the first settlement.','I linked one push or pull factor to migration.','I marked where new homes replaced another land use.']
 });
 studioPacks.push({
  id:'urban-share',subject:'geography',title:'Is the country becoming more urban?',
  goal:'Use population shares to distinguish city growth from urbanisation.',
  controls:[choice('Move people from villages to town','None','10,000','20,000'),choice('Extra rural residents','None','20,000','60,000')],
  model([m,r]){
   const town=40+10*m,all=100+[0,20,60][r],pct=town*100/all;
   const bar=(y,label,u,t)=>txt(69,y-9,label,white)+txt(286,y-9,u+' / '+t+' thousand',white)+
    box(20,y,360,30,aqua,4)+box(20,y,360*u/t,30,yellow,4)+txt(20+180*u/t,y+21,u,ink)+txt(200+180*u/t,y+21,t-u,ink);
   return frame(box(0,0,400,200,ink)+box(42,15,14,14,yellow)+txt(110,28,'Town (000s)',cream)+box(219,15,14,14,aqua)+txt(294,28,'Rural (000s)',cream)+
     bar(67,'Start',40,100)+bar(133,'After',town,all)+txt(200,190,'Urban share  40% → '+Number(pct.toFixed(1))+'%',white,17),
     'The town has '+town+',000 people out of '+all+',000. Its share is '+town+' ÷ '+all+' × 100 '+(pct===Number(pct.toFixed(1))?'=':'≈')+' '+Number(pct.toFixed(1))+'% (rounded if needed). '+(pct>40?'The urban share rose.':pct===40?'The share stayed at 40%.':m?'The town grew but its share fell.':'The town stayed the same size and its share fell.'));
  },
  steps:[['Choose the whole','Start with 40,000 town residents and 60,000 rural residents. Together they make 100,000.'],['Calculate the share','40,000 ÷ 100,000 × 100 = 40%. This is the starting urban share.'],['Try two changes','Move 10,000 into town and add 60,000 rural residents. Now 50,000 ÷ 160,000 × 100 = 31.25%.'],['Decide what grew','The town gained people. Its share fell because the country grew faster. Urbanisation would mean a rising share.']],
  make(n){
   const t=10*(10+n%8),p=20+10*(Math.floor(n/2)%6),u=t*p/100,r=t-u;
   if(n%4===1)return {q:'A town has '+u+',000 people. This year there were '+(240+11*n%130)+' births and '+(130+9*n%80)+' deaths. With no migration, how many people did the town gain?',answer:110+11*n%130-9*n%80,hint:'Natural increase compares births with deaths. Use only the changes.',why:(240+11*n%130)+' births − '+(130+9*n%80)+' deaths = '+(110+11*n%130-9*n%80)+' extra residents.'};
   if(n%4===3){
    const first=p+[10,-10,0][Math.floor(n/4)%3],base=first/2;
    return task('A country had '+base+' thousand urban residents out of 50 thousand. Now it has '+u+' thousand out of '+t+' thousand. What happened to the urban share?',
      first>p?'It fell':first<p?'It rose':'It stayed the same',first>p?'It rose':'It fell',first===p?'It rose':'It stayed the same',
      'Find the percentage in each year. Compare the two percentages.',base+' ÷ 50 × 100 = '+first+'%. Now '+u+' ÷ '+t+' × 100 = '+p+'%. Compare shares even when both totals change.');
   }
   return {q:'In a fictional region '+u+' thousand live in towns and '+r+' thousand live in villages. What percentage live in towns? Give just the number.',answer:p,hint:'Add both groups first. Divide the urban population by the total and multiply by 100.',why:u+' + '+r+' = '+t+' thousand altogether. '+u+' ÷ '+t+' × 100 = '+p+'%.'};
  },
  apply:'Invent two countries with larger urban populations in year two. Make the urban share rise in one country and fall in the other.',
  criteria:['I showed both country totals.','I calculated four percentages.','I explained why the trends differ.']
 });
 studioPacks.push({
  id:'services-city',subject:'geography',title:'A neighbourhood needs a plan',
  goal:'Measure a service gap and compare ways to close it with residents.',
  controls:[choice('Households moving in','0','20','40'),choice('Water connections to add','0','20','40'),choice('Affordable homes to add','0','20','40')],
  model([i,w,h]){
   const homes=80+20*h,taps=60+20*w,t=80+20*i;
   const row=(y,key,count,c)=>txt(72,y+19,key,white,14)+rep(6,j=>box(146+j*32,y,28,28,j*20<count?c:'#305367',4)+(j*20<count?txt(160+j*32,y+19,'20',ink,14):''))+txt(367,y+20,count,white,15);
   return frame(box(0,0,400,200,night)+txt(200,25,'Neighbourhood capacity',cream,17)+row(41,'Households',t,cream)+row(84,'Homes',homes,yellow)+row(127,'Water links',taps,aqua)+txt(200,184,'1 block serves 20 households',white),
    'For '+t+' households the shortfall is '+Math.max(0,t-homes)+' homes and '+Math.max(0,t-taps)+' water connections. '+(taps<t?'Adding buildings alone leaves a water gap.':homes<t?'Water capacity is sufficient. Families also need homes.':'Both capacities meet demand. Now check costs, rights and access with residents.'));
  },
  steps:[['Listen to residents','People may move for schools, jobs or clinics. Housing and pipes can take longer to build. Ask residents which services they can reach.'],['Separate two issues','A slum is an area with serious housing or service problems. A squatter settlement involves occupation without landowner permission. A missing tap alone tells us nothing about land rights.'],['Measure each gap','100 households need one home and one water link each. With 80 homes and 60 links, the gaps are 100 − 80 = 20 homes and 100 − 60 = 40 links.'],['Test an upgrade','Add 20 homes and 40 links. Both counts reach 100. Ask about affordable rents, working toilets and protection against eviction too.']],
  make(n){
   const t=100+10*(n%7),h=20+(n%4)*10,a=5*(1+n%3),city=placeNames[n%6];
   switch(n%5){
    case 0:return task('Families at '+city+' have unreliable water. Which evidence would help you investigate their land rights?','Tenancy agreements and resident accounts','Number of taps alone','A count of buses','Which evidence concerns permission to live somewhere?','Water records show service access. Agreements and resident testimony can help establish permission and security.');
    case 1:return task('People at '+city+' want to keep homes close to work. Which first plan meets this aim while improving sanitation?','Plan sewers with residents on site','Move households far away immediately','Build only a new shopping centre','Check both the location and the service.','An on-site upgrade can keep journeys short while improving sanitation. Test that residents can afford it.');
    case 2:return task('A new clinic opens in '+city+'. The last bus leaves before the clinic opens. What should planners investigate?','A bus timetable that matches appointments','Extra advertising for the clinic only','Removing the existing bus stop','Test whether patients without cars can get there.','A service helps only if people can reach it. A timetable change may reduce an access barrier.');
    default:{
     const item=n%5===3?'affordable homes':'water connections';
     return {q:city+' has '+t+' households. Each needs one of the '+(t-h)+' available '+item+'. After adding '+a+' more, how many households still lack one?',answer:h-a,hint:'Add the extra capacity first, then subtract it from demand.',why:(t-h)+' + '+a+' = '+(t-h+a)+' available. '+t+' − '+(t-h+a)+' = '+(h-a)+' households still need one.'};
    }
   }
  },
  apply:'Draft a two-part proposal for a neighbourhood of 120 families with 90 homes and 70 water connections. Add a question you would ask residents first.',
  criteria:['My plan closes both gaps.','I explained how people could remain close to work.','I considered the cost to families.']
 });
 studioPacks.push({
  id:'green-city',subject:'geography',title:'Design a greener district',
  goal:'Weigh up housing, travel and water use on a limited budget.',
  controls:[choice('Build 40 homes','Farm edge · 3','Old depot · 5'),choice('School travel','Car park · 1','Bus route · 3','Safe paths · 2'),choice('Park water','Fresh supply · 1','Treated reuse · 3')],
  model([site,travel,reuse]){
   const cost=3+2*site+[1,3,2][travel]+1+2*reuse;
   const bus=box(136,121,85,34,yellow,7)+rep(5,i=>box(142+i*15,126,12,13,ink,2))+dot(150,155,7,ink)+dot(203,155,7,ink);
   const farm=shape('M0 138H111L141 200H0Z','#d4a042')+rep(6,i=>line('M'+(6+i*20)+' 148l17 44',cream,3));
   return frame(clouds+box(0,104,400,96,'#9ecb83')+line('M82 150H342',travel===2?cream:'#54606a',25)+
    (site?farm+flats(108,117,.95)+flats(163,117,.88):factory(128,116,.8)+flats(15,167,.95)+flats(69,167,.88))+
    rep(4,i=>tree(270+i*36,113+16*(i%2),1.05))+
    (travel===1?bus:travel===0?rep(3,i=>at(125+43*i,139,.7,box(0,0,45,20,peach,4)+box(9,-12,27,15,cream,2)+dot(10,20,6,ink)+dot(34,20,6,ink))):rep(3,i=>at(146+i*34,133,1,dot(0,0,5,ink)+line('M0 6V15L-6 23M0 16L7 23M-7 9H7',ink,3))))+
    line('M214 190H358V129',reuse?'#02687a':'#2d7cb1',6)+tag(277,183,167,reuse?'Treated water':'Fresh water')+
    tag(79,27,134,cost+' / 10 credits',cost>10?'#99351f':pine)+tag(283,27,182,site?'Depot reused':'Farmland lost'),
    'Use up to 10 imaginary credits. Save farmland, offer a route without cars and reuse treated water. '+(cost>10?'Over budget by '+(cost-10)+'. Try a different travel option.':!site?'Building over a field uses green space.':!travel?'A car park leaves people without cars out.':!reuse?'The park still uses fresh water.':'All three aims met. Check the paths work for wheelchair users too.'));
  },
  steps:[['List the goals','A sustainable plan meets needs today while protecting resources for the future. Our district needs 40 homes, cleaner travel and water for trees.'],['Protect land','Reusing a former depot is brownfield development. Investigate soil contamination first. Building on untouched farmland is greenfield development.'],['Keep water in use','Wastewater travels through sewers to treatment works. Water treated to the required standard can irrigate a park. Shade trees help cool streets.'],['Test the budget','Depot + buses + reuse costs 5 + 3 + 3 = 11 credits. Swap the bus for paths to save one credit. Consider whether the journeys are short enough.']],
  make(n){
   const city=placeNames[Math.floor(n/8)%6],c=4+n%3,f=2+Math.floor(n/3)%3;
   const examples=[
    ['The council wants to preserve farmland. Which site best fits?','A cleaned-up factory site','A field never built on','A natural wetland','A previous industrial site is brownfield land. Check safety before reusing it.'],
    ['Which order describes a planned wastewater reuse system?','Sewer → treatment → park irrigation','Sewer → park irrigation → treatment','Treatment → sewer → irrigation','Collect the wastewater, treat it to the required standard and then supply the park.'],
    ['Which choice reduces packaging before it becomes waste?','Buy loose fruit','Recycle a plastic fruit tray','Put the tray in landfill','Loose fruit avoids the tray. Recycling deals with packaging after it exists.'],
    ['Which plan is an example of reuse?','Refill a durable bottle','Melt a bottle into new plastic','Bury a bottle in landfill','Using the item again is reuse. Remaking its material is recycling.'],
    ['Compost bins receive vegetable scraps. Which output could help the park?','Soil improver','Treated drinking water','Metal for bus stops','Composting breaks organic matter down into a useful soil improver.'],
    ['How does a park-and-ride system work?','Park at the edge and take a bus into town','Drive into the centre to find more parking','Move parking from one central street to another','Switching to shared transport for the inner trip can cut traffic there.'],
    ['Which action adds shade for walkers while supporting wildlife?','Plant suitable street trees','Provide more unshaded parking','Replace plants with dark paving','Tree canopies shade the pavement and can provide habitat. Plan water and maintenance.']
   ];
   if(n%8===7)return {q:'A neighbourhood has 14 credits. Depot homes cost '+c+', paths cost '+f+' and park water reuse costs 3. How many credits remain?',answer:14-c-f-3,hint:'Add the three costs, then subtract the sum from the budget.',why:'14 − ('+c+' + '+f+' + 3) = '+(14-c-f-3)+' credits left.'};
   const [q,a,b,d,w]=examples[n%8];return task(city+'. '+q,a,b,d,'Trace what happens to the land, journey or material.',w);
  },
  apply:'Draw a district plan for 10 credits. Add a household waste scheme, then explain how you would spend one more credit.',
  criteria:['I used the model costs and showed my sum.','I traced water from homes to the park.','I explained one trade-off and one way to reduce waste.']
 });
 // In the trade simulation the connections, fees and travel times are
 // invented. The historical interpretation concerns relays and exchange.
 const cargo=['Silk','Paper','Spices'];
 const goods=(k)=>[box(-19,-10,38,20,'#cb4253',4)+rep(3,j=>line('M'+(-11+11*j)+' -9v18',yellow,3)),
  rep(3,i=>box(-18+i*3,-5-i*4,32,16,cream,2)+line('M'+(-18+i*3)+' '+(11-i*4)+'h32',ink,1.5)),
  shape('M-7 -10L-12 -17H12L7 -10Q30 16 0 16Q-30 16 -7 -10','#bc6339')+line('M-9 -9H9',cream,4)][k];
 studioPacks.push({
  id:'silk-relay',subject:'history',title:'Carry a parcel across the Silk Roads',
  goal:'Trace a trade network and explain how goods and knowledge could travel.',
  controls:[choice('Cargo',...cargo),choice('Route','Mountain pass','Oasis track'),choice('Transfer point','Start','Market','Port')],
  model([g,r,leg]){
   const points=[[47,108],[199,r?151:57],[352,108]],fees=[0,r?2:4,r?7:6],days=[0,r?4:3,r?10:7];
   const [x,y]=points[leg];
   const d=r?'M47 108L199 151L352 108':'M47 108L199 57L352 108';
   return frame(box(0,0,400,200,'#f9d9a2')+dot(75,47,26,'#f8a764')+
    shape('M0 102L106 13 144 49 224 1 264 46 312 21 400 81V0H0Z','#a8d3df')+
    shape('M99 67L142 14 182 68 248 11 310 87Z','#a76f54')+shape('M124 36L142 14 159 37 143 29ZM226 30L248 11 269 35 247 25Z',cream)+
    shape('M308 200Q353 153 340 126Q330 60 400 51V200Z','#4397ae')+
    shape('M103 156Q195 97 243 168Q193 182 103 156Z','#70b6a2')+tree(254,169,.95)+tree(129,165,.7)+
    line('M47 108L199 57L352 108L199 151Z','#aa6945',2)+line(d,ink,7)+line(d,cream,3)+
    points.map(([a,b],i)=>dot(a,b,9,ink)+dot(a,b,5,i<=leg?yellow:white)).join('')+
    tag(47,137,78,'Village')+tag(199,r?183:90,106,r?'Oasis':'Pass')+tag(351,138,78,'Port')+
    dot(x,y-27,23,ink)+at(x,y-27,.85,goods(g))+
    tag(65,185,116,days[leg]+' days')+tag(332,185,115,fees[leg]+' coins'),
    'Model route. '+cargo[g]+' at the '+['start',r?'oasis market':'pass market','port'][leg]+'. '+days[leg]+' days and '+fees[leg]+' coins so far. '+['A local trader sets off. Compare both routes to the port.','The trader sells to another merchant. They can share directions and techniques.','Two traders moved the cargo. Neither travelled the whole route.'][leg]);
  },
  steps:[['Follow the parcel','A silk bundle travels from a weaving village to a market. A second trader carries it to a port. The bundle has travelled farther than either person.'],['Look for exchange','Travellers could shelter in a caravanserai, a roadside inn. A merchant might hear a new word or learn a technique there.'],['Count costs','On our invented oasis route, the first leg costs 2 coins and the second costs 5. The total is 7 coins. A closed pass could make this longer route useful.'],['Explain significance','The Silk Roads connected many communities by land and sea. A network allowed ideas as well as goods to spread. A single object cannot prove exactly how it arrived.']],
  make(n){
   const cases=[
    ['Silk crosses four markets. Records name a different merchant at each. Which interpretation fits?','Goods passed between traders','One trader travelled alone throughout','All four markets were in one city','Changing names support a relay. Goods could move much farther than each trader.'],
    ['An inn has animal pens, water and stalls. Which activity could all three support?','Resting and trading between journeys','Casting printing type','Building deep-water ships','A caravanserai provided a stopping point for people, animals and cargo.'],
    ['Imported cloth survives in a distant port. What can it show by itself?','The cloth reached the port','Its maker personally sailed there','Only one route existed','The find gives an end point. More evidence is needed to identify travellers and routes.'],
    ['Two merchants teach each other weaving methods at a stop. What else has travelled besides goods?','Technical knowledge','A new national border','A change of climate','The exchange of skills is one reason the networks mattered.'],
    ['A pass closes in winter. The oasis track is still open. What is the advantage of a network?','Another route can carry goods','All costs disappear','Every journey becomes quicker','Alternative links can keep trade going even if the detour takes longer.'],
    ['A ship unloads cloth at a port. A caravan then carries it inland. How should a map show this?','A sea leg joined to a land leg','One road over land only','Two disconnected markets','A port can connect maritime and overland trade.'],
    ['A buyer wants proof of the price paid at a market. Which source is strongest?','A dated sale record naming the item','A drawing of the market gate','A traveller’s sketch of mountains','A sale record directly links an item to its price. Check its date and origin too.'],
    ['Which detail explains why people might seek a different route for trade?','Frequent delays and high costs','A fixed rule that all goods use one path','A complete lack of demand for the goods','Another route may reduce costs if buyers still want the goods. Risk and political power also matter.']
   ];
   if(n%3===2){
    const a=2+n%4,b=3+n%7,c=2+n%5;
    return {q:'In a model relay, moving '+cargo[Math.floor(n/3)%3].toLowerCase()+' costs '+a+' coins to the inn, '+b+' to the port and '+c+' to load a boat. How many coins altogether?',answer:a+b+c,hint:'Each fee is paid once. Track the cargo across both transfers.',why:a+' + '+b+' + '+c+' = '+(a+b+c)+' coins. These are model costs.'};
   }
   const [q,a,b,c,w]=cases[(n-Math.floor(n/3))%cases.length];return task(q,a,b,c,'Look for what the evidence directly supports.',w);
  },
  apply:'Draw a journey with two traders, a market and a ship. Add a detour if one pass closes, and a note about one idea that could spread.',
  criteria:['I showed where the goods change hands.','I explained a reason for the detour.','I distinguished my invented route from a historical map.']
 });
 const book=(x,y,s)=>at(x,y,s,box(-56,-36,112,76,'#a04535',5)+shape('M-50 -41Q-22 -50 0 -33Q22 -50 50 -41V29Q19 23 0 36Q-23 23 -50 29Z',cream)+line('M0 -33V34','#cb9e6c',3)+
  rep(6,i=>line('M-41 '+(-31+i*9)+'l33 6M8 '+(-25+i*9)+'l33 -6','#925036',2)));
 studioPacks.push({
  id:'polo-record',subject:'history',title:'Can a travel story prove it?',
  goal:'Use dates and authorship to check claims about Marco Polo.',
  controls:[choice('Follow the account','Journey','Retelling','Surviving copy'),choice('Investigate','What can we say?','What is uncertain?')],
  model([j,l]){
   const dates=['1271–75','Late 1290s','About 1350'];
   const scenes=[
    house(132,110,1.5)+shape('M162 124L209 40L265 124Z','#c78258')+shape('M193 69L209 40 226 66 210 58Z',white)+line('M97 132Q188 91 309 135',cream,7)+house(287,115,1.15),
    book(200,93,.78)+at(116,71,1,dot(0,0,20,'#ad674a')+shape('M-28 55V34Q0 6 28 34V55Z',aqua))+at(284,71,1,dot(0,0,20,'#d59968')+shape('M-28 55V34Q0 6 28 34V55Z',peach)),
    book(200,90,1.04)+line('M220 109L265 57',ink,4)+shape('M245 81Q239 48 292 34Q284 74 245 81Z',yellow)
   ];
   const details=[
    ['The Venetian merchant travelled with his father and uncle to China. Their journey took years.','A travel date alone cannot show which stories he saw for himself.'],
    ['Tradition says that after capture by the Genoese, Polo told stories to Rustichello of Pisa, who wrote them down.','Who chose the exact wording? A storyteller and a writer can both shape an account.'],
    ['The Library of Congress describes a manuscript from about 1350. This copy shows that the stories circulated.','The copy was made decades later. Compare other records before accepting every detail.']
   ];
   return frame(box(0,0,400,200,ink)+dot(200,79,72,'#376174')+scenes[j]+tag(200,24,180,['Travel to China','Story and writer','Handwritten copy'][j],pine)+
    line('M56 151H331',cream,3)+dates.map((d,k)=>dot(56+137*k,151,k===j?10:6,k===j?yellow:cream)+txt(56+137*k,184,d,k===j?yellow:white)).join(''),
    dates[j]+'. '+details[j][l]);
  },
  steps:[['Identify the claim','A caption says that a manuscript from around 1350 is Polo’s own diary from 1271. Test its date before trusting it.'],['Compare dates','1350 − 1271 = 79. A copy made about 79 years later cannot be the original diary from that year.'],['Check the chain','A traveller, a writer and later copyists all helped shape the surviving text. Some stories describe things Polo heard about.'],['Seek another source','A separate merchant’s account or a dated record can help check a detail. Two copies of the same tale still share a source.']],
  make(n){
   const cases=[
    ['A manuscript dates from about 1350. A journey began in 1271. Which label fits?','A later copy of the account','A diary written in 1271','A map from before the journey','The manuscript was copied decades after the departure.'],
    ['Polo reports a tale told by sailors. Which description is fairest?','He describes what he heard','He saw the event in person','The event must be fiction','A report from others is hearsay. It may be accurate, but needs checking.'],
    ['You want to check a claim about goods sold in a city. Which source is independent?','A local trade register from the period','A translation of the same story','A copy of the same page','A local record produced separately gives a different line of evidence.'],
    ['Why does Rustichello matter to the account?','He helped put the stories into writing','He travelled to China with Polo’s father','He printed the copy in 1350','Tradition links Rustichello to writing down Polo’s stories after the journey.'],
    ['Two copies disagree on the size of a market. What should you do first?','Check when and how each was copied','Assume the larger number is correct','Choose the copy with brighter pictures','Copyists may change details. Compare versions and look for an independent record.'],
    ['A merchant describes prices in detail but says little about schools. What may help explain this?','The interests of the traveller','Proof that no schools existed','The number of pages proves it','A merchant may pay particular attention to trade. Silence about schools cannot prove their absence.'],
    ['A handwritten copy shows signs of use. Which claim is safest?','Someone handled the copy','Every reader believed every detail','Every European read it','The marks concern this copy. They cannot tell us how all readers reacted.'],
    ['A later reader uses a travel account to plan a voyage. What does that show?','The account influenced a decision','All the distances were accurate','The author went on that voyage','A source can influence someone even when parts need checking.']
   ];
   if(n%4===3){
    const yr=1300+5*(Math.floor(n/4)%15);
    return {q:'Imagine finding a copy dated '+yr+'. How many years after Polo’s departure in 1271 was it made?',answer:yr-1271,hint:'Subtract the earlier date from the later one.',why:yr+' − 1271 = '+(yr-1271)+' years. This is a practice date for a hypothetical copy.'};
   }
   const [q,a,b,c,w]=cases[(n-Math.floor(n/4))%cases.length];return task(q,a,b,c,'Separate a claim about the source from a claim about the world.',w);
  },
  apply:'Write a museum caption for a copy from about 1350. Add one thing it can tell us, one uncertainty and a way to check it.',
  criteria:['I separated the journey date from the copy date.','I named a reason for uncertainty.','My second source is independent.']
 });
 const stamp=(x,y,s,c)=>at(x,y,s,shape('M0 -25L7 -8 25 -6 12 6 16 23 0 14 -16 23 -12 6 -25 -6 -7 -8Z',c));
 studioPacks.push({
  id:'invention-film',subject:'history',title:'Direct a Chinese invention film',
  goal:'Connect an invention’s material and use to its historical significance.',
  controls:[choice('Select an invention','Paper','Woodblock printing'),choice('Plan the shot','Material','How it worked','Its impact')],
  model([type,shot]){
   const page=(x,y,s,printed)=>at(x,y,s,box(-36,-46,72,92,cream,3)+line('M-29 -40H29V40H-29Z','#be8b52',1.5)+(printed?stamp(0,-11,.75,'#ab4532')+rep(3,i=>line('M-20 '+(14+8*i)+'h40',ink,2)):''));
   const tray=shape('M87 66H314L285 138H115Z','#a45835')+shape('M98 73H303L278 130H121Z','#76c7cd')+rep(19,i=>line('M'+(125+(i*43)%150)+' '+(80+(i*23)%41)+'l9 -3',white,3));
   const board=box(99,58,89,84,'#b96e3e',5)+box(102,54,83,81,'#d49552',5)+stamp(144,94,1.22,ink);
   const art=type? [board+dot(257,101,27,ink)+dot(257,101,19,night)+line('M251 90l-6 4',white,3),
    board+line('M199 95H232L224 87M232 95L224 103',yellow,4)+page(278,95,1,true),rep(4,i=>page(75+i*84,94,.87,true))]:
    [tray,tray+at(206,68,1,box(-61,-15,122,32,'#b27946')+box(-56,-10,112,22,cream)),page(95,94,.88,false)+line('M142 94H190L182 86M190 94L182 102',yellow,4)+book(265,95,1)];
   const narration=[
    ['Plant fibres mixed with water form a pulp. Show a close-up of the fibres.','A screen lifts a thin layer of pulp. Water drains away and the sheet dries.','A sheet can carry a record. Paper helped people keep and share written information.'],
    ['An artisan carved a design into wood. The raised parts could hold ink.','Press paper against an inked block. Lift the sheet to reveal the image.','The same block can produce many copies. A new design needs a different block.']
   ];
   return frame(box(0,0,400,200,night)+box(16,13,368,174,'#295561',10)+rep(18,i=>box(25+i*20,17,11,6,night,2)+box(25+i*20,177,11,6,night,2))+art[shot]+
    txt(200,166,['01   Close-up','02   Demonstration','03   Consequence'][shot],cream,16),
    (type?'Woodblock printing. ':'Papermaking. ')+narration[type][shot]);
  },
  steps:[['Start with an object','Open with two title cards such as “One carved block” and “How did a picture travel?” Show the whole block, then a close-up of its raised design.'],['Explain how','One presenter describes the inked surface. Another demonstrates making a print. Caption the material and the action separately.'],['Use evidence','A Chinese copy of the Diamond Sutra dated 868 was printed from woodblocks. It shows that this technique was in use by that date.'],['Argue significance','A block could produce repeated copies of a page. Compare that with setting movable letters for Gutenberg’s Bible in 15th-century Europe. Distinguish the techniques.']],
  make(n){
   const cases=[
    ['Which shot shows the material used in early papermaking?','Fibres suspended in water','A finished shelf of books','A compass needle','Pulp contains the fibres that form a sheet. A shelf of books would help show a use.'],
    ['Which shot explains how the sheet took shape?','A screen lifting and draining pulp','A book being sold','A reader turning a page','Water drains through the screen while a layer of fibres remains.'],
    ['Which caption links woodblock printing to a consequence?','One block could supply many copies','Carving used a sharp tool','The paper was a pale colour','A consequence answers what the process made possible. A material description alone leaves that out.'],
    ['Which evidence shows woodblock printing in use by 868?','A woodblock print dated 868','A modern map of Europe','A 1450s European printing press','The dated Diamond Sutra copy provides evidence from China for this early use.'],
    ['What can a print dated 868 establish?','Printing was in use by then','Printing began exactly that year','Everyone owned a book by 868','A surviving example sets a date by which the method existed. Earlier prints may have been lost.'],
    ['A printer wants to rearrange individual letters for a new page. Which method allows this?','Movable type','A single carved page block','Copying words by hand','Individual pieces of type can be repositioned. A whole block fixes the arrangement.'],
    ['Which title asks a question about significance?','How did printing change access to texts?','What colour was the ink?','How wide was the block?','Significance concerns the consequences and reach of a change.'],
    ['Which criticism makes a film more accurate?','Show who benefited and what limits remained','Say everyone could read overnight','Treat a modern drawing as an original print','Printing could increase supply. Access also depended on factors such as cost and literacy.'],
    ['A presenter says Gutenberg invented all printing. What would improve the script?','Explain earlier printing in China','Remove every date','Say books were never copied by hand','Gutenberg used movable metal type in Europe centuries after Chinese woodblock printing.']
   ];
   const [q,a,b,c,w]=cases[n%cases.length];return task(q,a,b,c,'Separate what it was made from, what it did and what changed.',w);
  },
  apply:'Storyboard a 1–2 minute film on paper or printing. Write two voices, two title cards and two captions. Sketch a wide shot and a close-up. Rehearse both parts yourself.',
  criteria:['I showed the material and process.','I included two titles, two captions and a close-up.','I gave dated evidence.','I explained a benefit and a limit.']
 });
})();
