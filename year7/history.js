// Two source investigations. Artwork is schematic. Hypotheses and source summaries
// are kept distinct, including when a pupil reopens a saved museum label.
(() => {
  const make=(ok,message)=>({ok,message});
  const link=(url,title)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+'</a>';
  const refs=(...items)=>'<p class="hs-credit">Sources · '+items.join(' · ')+'</p>';
  const qalhat=refs(link('https://whc.unesco.org/en/list/1537/','UNESCO · Qalhat'),link('https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/IndOc-Gulf/Qalhat-Rougeulle2017.pdf','A. Rougeulle · Excavations (PDF)'));
  const england=refs(link('https://www.english-heritage.org.uk/visit/places/1066-battle-of-hastings-abbey-and-battlefield/history-and-stories/history','English Heritage · 1066'),link('https://www.nasa.gov/history/955-years-ago-halleys-comet-and-the-battle-of-hastings/','NASA · Halley’s Comet'));
  function pick(key,id,active,content,style=''){
    return '<button type="button" id="hs-'+key+'-'+id+'" data-hs="'+key+'" data-n="'+id+'" '+(key==='month'?'':'aria-pressed="'+active+'" ')+'class="hs-pick '+style+'">'+content+'</button>';
  }
  const option=(s,key,labels,access)=>'<div class="hs-opts" role="group" aria-label="'+esc(access)+'">'+labels.map((value,i)=>pick(key,i,s[key]===i,esc(value))).join('')+'</div>';
  function bind(root,s,update){
    root.querySelectorAll('[data-hs]').forEach(btn=>btn.onclick=()=>{
      const key=btn.dataset.hs, n=Number(btn.dataset.n);
      if(key==='tray'||key==='routes'||key==='order'){
        // Keep controls in the same DOM order while adding, removing or reordering.
        const previous=s[key]||[];
        update({[key]:previous.includes(n)?previous.filter(value=>value!==n):[...previous,n]});
      }else update({[key]:n});
    });
  }
  const pottery=[
    {item:'Porcelain',place:'China',col:'#ebf0f4',glaze:'#295989',deco:'<path d="M27 40Q43 30 57 45T89 44T114 39M23 36Q50 51 68 36T102 38M53 40q-11 4-11 13q10-3 11-13M85 46q6 1 10 9q-7-1-10-9" fill="none" stroke-width="2.4"/><path d="M63 55l5-9 5 9-5-2Z"/>'},
    {item:'Glazed pottery',place:'Oman',col:'#dba966',glaze:'#7e4526',deco:'<path d="M30 44q15 13 76 2M33 50q32 12 70 0" fill="none" stroke-width="2"/>'+[[44,39],[72,42],[92,42],[84,36],[51,44],[62,38],[98,38],[35,37],[78,45]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2"/>').join('')},
    {item:'Pottery',place:'India',col:'#d97d52',glaze:'#773c2b',deco:'<path d="M24 34Q68 45 112 34M31 46Q68 57 105 46M34 51Q68 61 102 51" fill="none" stroke-width="2"/><path d="m43 39 7 6 7-5 8 6 8-5 8 5 8-7" fill="none" stroke-width="2"/>'}
  ];
  function find(i){
    const a=pottery[i];
    return '<svg class="hs-pot" viewBox="0 0 136 80" aria-hidden="true"><ellipse cx="70" cy="72" rx="49" ry="5" fill="#142c3430"/><g fill="'+a.col+'" stroke="'+a.glaze+'" stroke-width="2"><path d="M49 60v8q19 6 38 0v-8"/><path d="M12 18Q24 65 68 66T124 18Z"/><ellipse cx="68" cy="18" rx="56" ry="10"/><ellipse cx="68" cy="18" rx="47" ry="6" fill="'+a.glaze+'" fill-opacity=".22"/><g fill="'+a.glaze+'" stroke-width="1">'+a.deco+'</g></g><path d="M12 20q10 45 56 46t56-46q-21 35-59 32T12 20" fill="#142c341b"/></svg>';
  }
  const boat='<svg viewBox="0 0 66 55" aria-hidden="true"><path d="M8 42Q23 49 56 39L47 50H17Z" fill="#844734"/><path d="M29 43V3" stroke="#524430" stroke-width="2.2"/><path d="M28 6 12 38 28 36ZM32 9 55 32 32 40Z" fill="#ffecb5" stroke="#734d1e"/><path d="M5 53Q30 50 62 53" stroke="#246979" stroke-width="3" fill="none"/></svg>';
  register('history',{
    skill:'Trade at Qalhat',
    hook:'How did this pottery reach Oman?',
    summary:'Follow the evidence from a medieval port and create your own museum label.',
    souvenir:'My Qalhat exhibit',
    recap:'A find gives us clues about the past. Some details, such as the exact route an object took, need more evidence.',
    takeaway(s){return 'I displayed '+(s.star===0?'porcelain from China':'pottery from India')+' found in Qalhat, Oman. The finds support the idea of long-distance trade.';},
    teaching:{
      title:'What counts as evidence?',
      idea:'A source is a trace of the past. An inference is an idea you work out using clues from a source.',
      picture:'<p><b>Imagine a find</b></p><p>A ticket for a concert is inside an old diary.</p>',
      question:'Which claim can you make with certainty?',choices:['The diary contains a ticket.','The owner went to the concert.'],answer:0,
      why:'You can see the ticket. Someone may have bought it and stayed at home.',
      clue:'What could you show someone just by opening the diary?'
    },
    steps:[
      {title:'What travelled to Qalhat?',instruction:'Archaeologists found these kinds of pottery at Qalhat, a medieval port in Oman. Select the two made outside Oman.',
       hint:'Check the place of manufacture on each label.',help:'All three kinds were found in Oman. The objects made in China and India had to travel to get here.',
       action:'Check my selection',
       render(s){
         const ids=s.tray||[];
         return '<div class="hs-grid hs-tray">'+pottery.map((a,i)=>pick('tray',i,ids.includes(i),find(i)+'<span><b>'+a.item+'</b><span>Made in '+a.place+'</span></span><span class="hs-pin" aria-hidden="true">'+(ids.includes(i)?'✓':'＋')+'</span>')).join('')+'</div><p class="hs-note" role="status">'+ids.length+' selected · Illustrations of pottery types</p>'+qalhat;
       },setup:bind,check(s){
         const ids=s.tray||[];
         if(ids.includes(1))return make(false,'Omani pottery could have been made nearby. Which two origins are outside Oman?');
         if(ids.length!==2)return make(false,'Choose two kinds of pottery. Select a piece again to remove it.');
         return make(true,'Both China and India are represented in the finds at Qalhat. Each object travelled from its place of manufacture.');
       }},
      {title:'Was it one voyage or two?',instruction:'The porcelain was made in China and found at Qalhat. Select every possible journey below that fits those two clues.',
       hint:'Check the start and end of each route. Could an object change ships?',help:'A direct trip and a trip with a stop can have the same start and end. A journey ending in China goes the wrong way.',
       action:'Check my routes',
       render(s){
         const ids=s.routes||[];
         return '<div class="hs-routes" role="group" aria-label="Possible journeys">'+[['China','Qalhat'],['Qalhat','China'],['China','Other port','Qalhat']].map((row,i)=>pick('routes',i,ids.includes(i),row.map(a=>'<span>'+a+'</span>').join('<span class="hs-hop" aria-hidden="true">'+boat+'</span><span class="hs-sr"> to </span>')+'<span class="hs-pin" aria-hidden="true">'+(ids.includes(i)?'✓':'＋')+'</span>')).join('')+'</div><p class="hs-note" role="status">'+ids.length+' selected · These routes are ideas to test.</p>';
       },setup:bind,check(s){
         const ids=s.routes||[];
         if(ids.includes(1))return make(false,'Read from left to right. Qalhat is where the porcelain was found, so it must be the last place here.');
         if(!ids.length)return make(false,'Select a journey starting in China and ending in Qalhat.');
         if(ids.length===1)return make(false,'That journey fits. Is there another way to reach the same port from China?');
         return make(true,'Both routes fit. The porcelain tells us about connections between distant places, while the number of stops remains unknown.');
       }},
      {title:'Curate a museum display',instruction:'Choose either object. Complete its label with the best explanation of the finds and one question the pottery leaves open.',
       hint:'Use the places where the object was made and found. How much do you know about its journey?',
       help:'A distant origin supports the idea of trade. We have evidence for the place of manufacture, but the names of ports along the way are missing.',
       action:'Check my exhibit',
       render(s){
         const obj=s.star===0?0:s.star===1?2:null;
         return '<div class="hs-exhibit"><div><b>Choose a display piece</b><div class="hs-objects">'+[0,2].map((item,i)=>pick('star',i,s.star===i,find(item)+pottery[item].place)).join('')+'</div></div><div class="hs-caption"><b>Found in Qalhat, Oman</b><p>'+(obj===null?'Choose a piece to see its label.':pottery[obj].item+' made in '+pottery[obj].place+'.')+'</p><p>These finds suggest…</p>'+option(s,'connection',['local trade only','long-distance trade'],'What do the finds suggest?')+'<p>Still unknown</p>'+option(s,'unknown',['Which stops did it make?','Where was it made?'],'Which question is open?')+'</div></div>'+qalhat;
       },setup:bind,check(s){
         if(![0,1].includes(s.star))return make(false,'Choose either object for your display.');
         if(s.connection===0)return make(false,'The item came from outside Oman. What kind of trade could connect these places?');
         if(s.unknown===1)return make(false,'The display already tells you where the piece was made. What part of the journey is missing?');
         if(s.connection!==1||s.unknown!==0)return make(false,'Complete both parts of your caption. What do the finds suggest and what is still unknown?');
         return make(true,'Your label uses evidence for long-distance trade and leaves the route open. A ship’s cargo record could help test a possible route.');
       }}
    ],
    reviews:[
      {question:'A coin made in one country is found in another. What can you conclude from that alone?',options:['Its maker carried it there.','It changed hands once.','It travelled between places.'],correct:2,why:'The places of manufacture and discovery are known. Who carried the coin and how often it changed hands remain open questions.'},
      {question:'Which evidence would best support a claim that a port imported goods from several regions?',options:['Objects made in several distant regions','A high wall around the city','Many pots made in the city itself'],correct:0,why:'Objects from several origins show that goods reached the port from different places.'},
      {question:'Which source would best help a historian trace the stops on one voyage?',options:['The shape of a bowl','A dated ship’s log listing ports','A painting of the harbour today'],correct:1,why:'A log from that voyage can record which ports were visited and when.'}
    ]
  });
  const crown='<path d="M9 15 21 26 32 9 43 26 55 15 50 43H14Z" fill="#edb856" stroke="#72442b" stroke-width="2"/><path d="M14 36H50" stroke="#784725" stroke-width="2"/><g fill="#124d5c"><circle cx="32" cy="29" r="3"/><circle cx="19" cy="30" r="2"/><circle cx="45" cy="30" r="2"/></g>';
  const sky='<path d="M19 29 57 8 25 32 57 23 20 40Z" fill="#f2b457"/><path d="M19 32 49 16M19 34 46 29" stroke="#FFF1CB" stroke-width="3"/><circle cx="18" cy="34" r="9" fill="#FDE8AC" stroke="#C8882D" stroke-width="3"/><circle cx="18" cy="34" r="6" fill="#fffcdd"/><path d="M10 5V17M4 11H16M46 34V44M41 39H51" stroke="#d2e5ec" stroke-width="2"/>';
  const flag='<path d="M10 43Q25 23 52 43" fill="#81ab83"/><path d="M23 38V7" stroke="#673c30" stroke-width="3"/><path d="M24 9Q31 4 39 10T55 10V25Q46 29 39 24T24 24Z" fill="#b54835"/>';
  const reel=[
    ['6 Jan','Harold crowned',crown],['April','Halley’s Comet',sky],['14 Oct','William wins at Hastings',flag],['25 Dec','William crowned',crown]
  ];
  const scene=i=>'<svg class="hs-seal hs-img-'+i+'" viewBox="0 0 64 50" aria-hidden="true">'+reel[i][2]+'</svg>';
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const verdict=['Recorded event','Belief at the time','Unsupported cause'];
  const claims=[
    ['Some took the comet as a warning.','warning'],
    ['The comet made William win.','cause'],
    ['William won at Hastings on 14 October.','fact']
  ];
  register('history2',{
    skill:'England in 1066',
    hook:'Did a comet decide who became king?',
    summary:'Rebuild the year when two kings were crowned. Decide what the evidence says about a strange light in the sky.',
    souvenir:'My guide to the comet of 1066',
    recap:'A historian separates what happened from what people believed about it. An earlier event does not automatically explain a later one.',
    takeaway(){return 'In April 1066 some people took the comet as a warning. The dates alone cannot show that it caused William’s victory in October.';},
    teaching:{
      title:'Before or because?',
      idea:'Chronology means putting events in time order. To show that one event caused another, look for evidence of how they are linked.',
      picture:'<p><b>Imagine a diary entry</b></p><p>Sunday • I found a shell.</p><p>Monday • Our team won a race.</p>',
      question:'What does the diary establish?',choices:['The shell caused the win.','The writer found the shell first.'],answer:1,
      why:'The dates show the order. You would need another source explaining how the shell could affect a race.',
      clue:'Read the days in order. What do they tell you for sure?'
    },
    steps:[
      {title:'Put 1066 back in order',instruction:'Select all four events in date order, earliest first. Select an event again to remove it from your timeline.',
       hint:'Start with the first month of the year. Read the month before the day.',
       help:'Harold was crowned in January. The comet appeared in April. October came before William’s coronation in December.',
       action:'Check my timeline',
       render(s){
         const order=s.order||[];
         return '<div class="hs-grid hs-roll">'+[2,0,3,1].map(i=>pick('order',i,order.includes(i),scene(i)+'<span><b>'+reel[i][0]+'</b><span>'+reel[i][1]+'</span></span><span class="hs-pin">'+(order.includes(i)?order.indexOf(i)+1:'＋')+'</span>')).join('')+'</div><div class="hs-year" role="status" aria-label="My timeline">'+reel.map((_,i)=>'<span>'+(reel[order[i]]?reel[order[i]][0]:'…')+'</span>').join('')+'</div>'+england;
       },setup:bind,check(s){
         const order=s.order||[];
         if(order.length!==4)return make(false,'Add all four events to the timeline. There are '+(4-order.length)+' left to place.');
         const mismatch=order.findIndex((id,i)=>id!==i);
         if(mismatch>=0)return make(false,'Check place '+(mismatch+1)+'. '+reel[mismatch][0]+' comes before '+reel[order[mismatch]][0]+'. Tap an event to remove it, then add it again.');
         return make(true,'In January Harold became king. After his victory in October, William was crowned in December. The comet appeared in between.');
       }},
      {title:'When did the comet appear?',instruction:'Set the date marker to the month of the comet. Then count the months from Harold’s coronation month to the comet month.',
       hint:'Look for the recorded month. Count each step from one month to the next.',
       help:'The comet appeared in April. January to February is one step, February to March a second, and March to April a third.',
       action:'Check the gap',
       render(s){
         const m=Number.isInteger(s.month)&&s.month>=0&&s.month<=11?s.month:0;
         return '<div class="hs-datebox"><div class="hs-pair">'+scene(1)+'<p><b>Records from 1066</b><br>Harold crowned in January · Comet seen in April</p></div><div class="hs-months" aria-hidden="true">'+months.map((name,i)=>'<span class="'+(i===m?'hs-now':i<m?'hs-behind':'')+'">'+name.slice(0,1)+'</span>').join('')+'</div><div class="hs-scrub">'+pick('month',Math.max(0,m-1),false,'Earlier')+'<b aria-live="polite">'+months[m]+'</b>'+pick('month',Math.min(11,m+1),false,'Later')+'</div></div>'+option(s,'gap',['2 months','3 months','4 months'],'Distance between months')+england;
       },setup:bind,check(s){
         if(s.month!==3)return make(false,'The sky record says April. Set the month with Earlier or Later until you reach it.');
         if(s.gap===2)return make(false,'You counted the names of four months. Count the jumps between them instead.');
         if(s.gap!==1)return make(false,'Count the steps from January to April. Select your answer below the marker.');
         return make(true,'There are three month-to-month steps between January and April. A picture can place scenes close together even when months passed.');
       }},
      {title:'Check the museum captions',instruction:'Read the source summary. Label each claim as a recorded event, a belief or a cause that the evidence cannot support.',
       hint:'Look for a date, a statement about what people thought and a claim about what caused the result.',
       help:'The victory is recorded. A warning is an interpretation. A comet appearing first cannot establish that it caused a victory.',
       action:'Check the captions',
       render(s){
         return '<div class="hs-pair hs-story">'+scene(1)+'<p><b>Source summary</b> · In April some in England feared the comet was a bad sign. William won at Hastings on 14 October 1066.</p></div><div class="hs-sorts">'+claims.map(([text,key])=>'<label><span>'+text+'</span><select id="hs-'+key+'" data-hs-select="'+key+'"><option disabled value="" '+(!Number.isInteger(s[key])?'selected':'')+'>Choose a label</option>'+verdict.map((v,i)=>'<option value="'+i+'" '+(s[key]===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'</div>'+england;
       },setup(root,s,update){
         root.querySelectorAll('[data-hs-select]').forEach(el=>el.onchange=()=>update({[el.dataset.hsSelect]:Number(el.value)},false));
       },check(s){
         if(claims.some(([,k])=>!Number.isInteger(s[k])))return make(false,'Choose one label for each of the three captions.');
         if(s.warning!==1)return make(false,'A warning is the meaning some people gave to what they saw. Which label describes their interpretation?');
         if(s.cause!==2)return make(false,'The comet came before the victory. What evidence do we have that it made William win?');
         if(s.fact!==0)return make(false,'The date and result at Hastings are in the historical record. Check the last label.');
         return make(true,'Your captions distinguish the recorded victory, the belief about a warning and the unsupported claim about what caused the outcome.');
       }}
    ],
    reviews:[
      {question:'Which event took place after the Battle of Hastings in October 1066?',options:['William was crowned in December.','Harold was crowned in January.','The comet appeared in April.'],correct:0,why:'William won at Hastings in October and was crowned in December of the same year.'},
      {question:'A fictional sailor writes, “I fear this red sky will bring us bad luck.” What is this good evidence of?',options:['The ship’s final position','The sailor’s belief','The cause of a storm'],correct:1,why:'The words reveal the writer’s interpretation. More evidence is needed to say what happened next.'},
      {question:'A port built a new pier. The next year more ships visited. Which source would best test whether the pier helped?',options:['A list of local birds','A portrait of the mayor','A captain’s log explaining why ships now visit'],correct:2,why:'The dates give the order of events. A captain’s reasons could link the new pier to the increase in visits.'}
    ]
  });
})();
