// Check indices are permanent. The three original questions keep indices 0–2.
// A new situation for each of the same three ideas follows at indices 3–5.
// Authoring convention: prompt, correct answer, two distractors, explanation.
// Display order is independently shuffled and saved for the current question.
const transferChecks={
  ...engTransferChecks,
  race:[
    ['A drone rises 4.86 m. What is the value of the digit 6 in this height?', '0.06 m', '0.6 m', '6 m', 'The second place after the decimal point is hundredths. Six lots of 0.01 m make 0.06 m.'],
    ['A robot needs a gap of 2.5 m. The opening measures 2.43 m. How much wider must the opening be?', '0.07 m', '0.02 m', '0.7 m', 'Write 2.5 as 2.50. Count seven hundredths from 2.43 to 2.50.'],
    ['A tank holds 2.96 L. Adding 0.07 L brings it above a 3.01 L mark. By how much?', '0.02 L', '0.03 L', '0.12 L', 'Four hundredths reach 3.00 L. The remaining three give 3.03 L, two hundredths above the mark.']
  ],
  maths:[
    ['A robot can mark out exactly 24 m around a rectangle. Which plan gives the largest floor area?', '6 m by 6 m', '4 m by 8 m', '3 m by 9 m', 'All three plans use 24 m of edge. Their areas are 36, 32 and 27 square metres. The square gives most space.'],
    ['A stage floor changes from 8 m by 3 m to 6 m by 5 m. How much extra floor area is there?', '6 m²', '2 m²', '0 m²', 'The edge still measures 22 m in total. The area increases from 8 × 3 = 24 m² to 6 × 5 = 30 m².'],
    ['A rectangular picture has 44 cm of trim around its four edges. One side is 8 cm. What is its area?', '112 cm²', '176 cm²', '224 cm²', 'Half the perimeter is 22 cm. The other side is 22 − 8 = 14 cm. Multiply 8 by 14 to find the area.']
  ],
  rhythm:[
    ['A light is blue for three quarters of a 16-second cycle. How long does it stay blue?', '12 seconds', '4 seconds', '8 seconds', 'Each quarter is 16 ÷ 4 = 4 seconds. Three quarters last 3 × 4 = 12 seconds.'],
    ['A robot waters 9 of 12 equal plant beds. What fraction of the beds still need water?', '1/4', '3/4', '1/3', 'Three beds remain. Divide both parts of 3/12 by 3 to get 1/4.'],
    ['A flag has five equal stripes. Two are red. Each stripe is divided into four equal patches. Which fraction shows the red area in patches?', '8/20', '2/20', '8/5', 'Each red stripe becomes four patches, so eight are red. Altogether there are 5 × 4 = 20 patches.']
  ],
  physics2:[
    ['A model train moves straight ahead at steady speed. Resistance is 15 N and a headwind adds 5 N of resistance. What forward force balances both?', '20 N', '10 N', '15 N', 'The two forces act backwards together. A forward force of 15 + 5 = 20 N gives zero resultant force.'],
    ['A ball is travelling straight up after it leaves a hand. Its resultant force is downwards. What happens before it reaches its highest point?', 'It rises more slowly.', 'It rises at a steady speed.', 'It rises faster.', 'A force opposite to the direction of motion reduces speed. The ball keeps rising until its upward speed reaches zero.'],
    ['Two horizontal forces push a crate to the right with 12 N and 9 N. Friction acts left with 16 N. What is the resultant horizontal force?', '5 N right', '5 N left', '37 N right', 'Add the rightward forces to get 21 N. Subtract the 16 N acting left. The result is 5 N to the right.']
  ],
  science:[
    ['A space model shows a dark patch on Earth where the Moon blocks all direct sunlight. Which event does the patch represent?', 'A total solar eclipse', 'A lunar eclipse', 'An ordinary night across half of Earth', 'In a total solar eclipse, the Moon blocks the Sun completely for observers inside the darkest part of its shadow.'],
    ['The Moon is between Earth and the Sun at new moon, but its shadow passes above Earth. What does the model predict for Earth?', 'No solar eclipse', 'A solar eclipse worldwide', 'A lunar eclipse', 'The Moon’s orbit is tilted. At most new moons its shadow misses Earth. A solar eclipse needs that shadow to reach Earth.'],
    ['An observer on the Moon sees Earth cover the Sun. What could someone on the night side of Earth see if the Moon is visible?', 'A lunar eclipse', 'A solar eclipse', 'A new moon', 'Earth is between the Sun and the Moon. The Moon is in Earth’s shadow, which is the arrangement for a lunar eclipse.']
  ],
  chemistry:[
    ['A solid wax figure melts into a pool. What new movement explains its change of shape?', 'Particles can move past each other.', 'Particles grow flat.', 'Particles stop moving.', 'Melting frees the particles from fixed positions. They stay close together as they slide past one another.'],
    ['A closed bag contains a little liquid water. Some evaporates. How do the water particles in the vapour compare with those in the liquid?', 'They are further apart on average.', 'Each particle is now much bigger.', 'Each particle has split into smaller parts.', 'In a gas there is more space between particles. Water molecules keep their identity during evaporation.'],
    ['A metal bridge warms slightly in sunlight and stays solid. What happens to its particles in the simple particle model?', 'They vibrate more about their positions.', 'They flow past each other freely.', 'They shrink as they warm.', 'Warming increases the average energy of the vibrations. The particles still occupy positions in a solid structure.']
  ],
  chemistry2:[
    ['A model contains only pairs of identical oxygen atoms joined together. How many elements does it represent?', 'One', 'Two', 'Four', 'An element contains one type of atom. Two atoms of oxygen joined together still contain only oxygen.'],
    ['Each molecule in a sample consists of one carbon atom joined to two oxygen atoms. All molecules are alike. What is this sample?', 'A pure compound', 'A mixture of elements', 'A single element', 'Carbon and oxygen are different types of atom chemically joined. Every molecule is the same, so the sample is pure.'],
    ['A box of model particles contains water molecules and carbon dioxide molecules only. What does it represent?', 'A mixture of two compounds', 'A pure compound', 'A mixture of two elements', 'Each kind of molecule contains different types of atom. The two compounds are together in the same box.']
  ],
  biology:[
    ['In a plant cell model, what lies just inside the cell wall and controls what enters and leaves?', 'Cell membrane', 'Nucleus', 'Chloroplast', 'The membrane regulates movement of substances into and out of the cell. The wall outside it provides support.'],
    ['A scientist compares two plant cells. One contains many chloroplasts and the other has none. Which can directly use light for photosynthesis?', 'The cell with chloroplasts', 'The cell without chloroplasts', 'Both, because they have cell walls', 'Chlorophyll inside chloroplasts absorbs light for photosynthesis. The cell wall supports the cell.'],
    ['Two diagrams show a cheek cell and a green leaf cell. Which feature alone cannot tell you which one comes from the leaf?', 'A nucleus', 'A cell wall', 'Chloroplasts', 'Both these cells have a nucleus. A cell wall and chloroplasts distinguish this green leaf cell from the cheek cell.']
  ],
  biology2:[
    ['A caterpillar eats leaves. A small bird eats the caterpillar. Which arrow shows energy passing to the bird?', 'Caterpillar → bird', 'Bird → caterpillar', 'Leaf → bird', 'The arrow goes from the food to the animal that eats it. Here the bird gets energy directly from the caterpillar.'],
    ['In a rock pool model, limpets and sea snails eat algae. A crab eats both animals. Which organisms receive energy directly from algae?', 'Limpets and sea snails', 'The crab only', 'All three animals', 'The algae feed the two grazers. Energy reaches the crab through the grazers, one step later.'],
    ['A fox eats mice and beetles. Mice eat seeds. Beetles eat leaves. In this model all beetles disappear. Which food route remains?', 'Seeds → mice → fox', 'Leaves → beetles → fox', 'Mice → seeds → fox', 'The route through mice still works. Losing one route leaves another source of energy for the fox.']
  ],
  english2:[
    ['“Sami placed a second cup on the table and kept glancing at the gate.” What does this most strongly suggest?', 'He may be expecting a visitor.', 'He knows the gate is broken.', 'He has just finished a race.', 'The spare cup and repeated glances both support the visitor idea. The identity of any visitor is still unknown.'],
    ['Which detail best supports the idea that the room was used for a rehearsal?', 'A script lay open beside the marked stage positions.', 'The windows had blue curtains.', 'A light was on.', 'A script and stage marks both relate to practising a performance. The other details fit many kinds of room.'],
    ['“Noor counted her coins twice and put the notebook back.” Which point is stated directly?', 'She counted her coins twice.', 'The notebook cost too much.', 'She disliked the cover.', 'The writer tells us what Noor did. The reason for her decision is an inference that needs more evidence.']
  ],
  english:[
    ['“The lantern moved above the path.” Which verb makes the movement sound most violent?', 'Jerked', 'Drifted', 'Floated', '“Jerked” suggests a sudden, sharp movement. The other verbs suggest gentler motion.'],
    ['“At dusk, fog swallowed the harbour.” What effect does “swallowed” create?', 'The fog seems to consume the whole view.', 'The harbour becomes brighter.', 'The water tastes salty.', 'The verb gives fog the action of a living thing. It makes the harbour seem to disappear inside it.'],
    ['“The crowd roared. Then a single voice whispered.” Which change in atmosphere is best supported?', 'From loud excitement to quiet tension', 'From silence to a louder celebration', 'From cold weather to heat', 'The contrast between a crowd roaring and one person whispering shifts attention to a very quiet voice.']
  ],
  geography:[
    ['Two paths each rise 40 m. The red path covers 200 m horizontally and the blue one covers 500 m. Which has the gentler average slope?', 'The blue path', 'The red path', 'They have equal slopes.', 'The blue path spreads the same rise over a longer horizontal distance, so it has the gentler average slope.'],
    ['On one map, contours are drawn every 20 m of height. Where would a walker cross the most contours in 100 m of horizontal travel uphill?', 'Where the contours are closest along the route', 'Where the contours are furthest apart', 'Everywhere on the map equally', 'Closer contours along the route mean more 20 m rises over the same horizontal distance.'],
    ['Path A climbs 30 m in 300 m horizontally. Path B climbs 40 m in 400 m horizontally. Which is steeper on average?', 'Their average slopes are equal.', 'Path A', 'Path B', 'Both rise 1 m for each 10 m of horizontal distance. The total rise alone cannot decide the slope.']
  ],
  geography2:[
    ['A valley averages 20 mm of rain in January over 30 years. This January it received 32 mm. What does that show?', 'This January was 12 mm wetter than average.', 'Every January will now get 32 mm.', 'The valley receives 32 mm every month.', '32 − 20 = 12 mm. One month can differ from the long-term pattern.'],
    ['A climate chart uses a line for average temperature and bars for rainfall. The line peaks in June. The tallest bar is in September. Which month is warmest on average?', 'June', 'September', 'Both must be equally warm.', 'The highest point on the temperature line marks the warmest month. The bars describe rainfall.'],
    ['Which statement describes weather on a particular day?', 'It rained in Muscat this morning.', 'June is usually hotter than January.', 'Over 30 years the driest month has usually been May.', 'Weather describes conditions at a particular time. A long record of typical conditions describes climate.']
  ],
  history:[
    ['An old bowl made in a distant region is found at a port. What question remains open?', 'Did it reach the port directly or change hands?', 'Was it made somewhere else?', 'Was it found at the port?', 'The place of manufacture and find spot are known. A bowl could pass between several traders on the way.'],
    ['A historian thinks a port traded with several places in the same century. Which discovery would help test both the dates and the places?', 'Dated cargo lists naming several ports of origin', 'A modern postcard of the harbour', 'One anchor with no date or markings', 'The lists connect dates to cargo origins. The other finds cannot establish both timing and range.'],
    ['A trader’s letter describes a voyage planned for next winter. What would best show that the ship actually arrived?', 'A dated arrival record naming the same ship', 'A second copy of the plan', 'A drawing of a sail', 'Planning and arriving are different events. An independent record at the destination can confirm the arrival.']
  ],
  history2:[
    ['A timeline places a comet in spring 1066, the Battle of Hastings in October and William’s coronation in December. What came between the other two events?', 'The Battle of Hastings', 'The comet sighting', 'The coronation', 'October follows spring and comes before December. A timeline shows the sequence of these events.'],
    ['A fictional chronicler writes, “The comet warns us of trouble.” What can a historian learn from this sentence alone?', 'The writer saw the comet as a warning.', 'The comet caused a defeat.', 'Everyone shared the writer’s view.', 'The text is evidence for one person’s interpretation. It cannot establish what caused a battle or what everyone thought.'],
    ['A bell rang before a ship sailed. Which evidence best tests the idea that the bell signalled departure?', 'A harbour rule telling crews to leave at the bell', 'A picture showing the shape of the bell', 'A list of the ship’s passengers', 'A harbour rule links the bell to an action. The order of events alone cannot establish that link.']
  ],
  safety:[
    ['A pupil wants to share a drawing online. Which version reveals the least personal information?', 'A copy showing just the drawing', 'A copy with their home address', 'A photo showing their named school pass', 'Check the edges of a photo as well as the drawing. Private details can be visible in the background.'],
    ['An unknown account sends a worrying message and asks you to keep it secret. What should you do?', 'Stop replying and tell a trusted adult.', 'Send a personal photo to check who they are.', 'Promise to keep it secret.', 'A trusted adult can help you decide what to do next. You can ask for help even if you already replied.'],
    ['A post claims every pupil walks to school. A survey asked only members of the walking club. What is the main problem?', 'The group may miss pupils who travel in other ways.', 'The group is too large because it is a club.', 'Every club member must have answered incorrectly.', 'Who was asked affects what the survey can tell us. Pupils outside the club may have different travel habits.']
  ],
  ict2:[
    ['A spreadsheet stores names in column A, distances in B and times in C. Which cell holds the distance in row 12?', 'B12', '12B', 'C12', 'A cell reference starts with the column letter, then the row number. Distances are in column B.'],
    ['A team records four daily totals in E4 to E7. Which formula adds just those four cells?', '=SUM(E4:E7)', '=SUM(E4:E6)', '=SUM(E4,E7)', 'The colon includes both end cells and every cell between them. A comma in this formula selects only two cells.'],
    ['The chart reads the total of C2 to C6. One value drops from 19 to 12. Nothing else changes. How does the total change?', 'It falls by 7.', 'It rises by 7.', 'It falls by 12.', 'Only one value changed. Subtract 12 from 19 to find the decrease of 7.']
  ],
  computing:[
    ['A robot repeats “forward, turn, forward” four times. How many forward moves does it make?', '8', '4', '12', 'Each block has two forward moves. Four blocks give 4 × 2 = 8 forward moves.'],
    ['A program should read a value, double it, then display the result. It displays the old value instead. Which sequence fixes this?', 'Read, double, display', 'Double, read, display', 'Read, display, double', 'The program needs the input first. It must double the value before it displays the result.'],
    ['A theatre sign shows red, gold, gold, red, gold, gold, red, gold, gold. Which block runs three times to make this pattern?', 'Red, gold, gold', 'Red, red, gold', 'Gold, gold, red', 'Split the nine colours into three blocks of three. Each block starts with red and ends with two gold lights.']
  ],
  arabic:[
    ['On a map, the school is المدرسة and the library is المكتبة. Read المكتبة على يسار المدرسة. Where is the library?', 'Left of the school', 'Right of the school', 'Inside the school', 'The sentence starts with the library. The word يسار tells us it is on the left of the school.'],
    ['The house is to the right of the garden. Choose the Arabic word for “right”.', 'يمين', 'يسار', 'باب', 'يمين means right and يسار means left. The house is on the right of the garden.'],
    ['Read البنك على يمين السوق. The bank is right of the market. Which sentence describes the market from the bank’s position?', 'السوق على يسار البنك.', 'السوق على يمين البنك.', 'السوق في البنك.', 'When you swap the two places, the direction reverses. The market is to the bank’s left.']
  ],
  arabic2:[
    ['Which Standard Arabic caption describes several new books?', 'هذه كتب جديدة.', 'هذا كتاب جديد.', 'هؤلاء طلاب جدد.', 'كتب means books. A plural for objects takes feminine singular agreement here, so the caption uses هذه and جديدة.'],
    ['Read عاد سالم إلى البيت لأنّه نسي دفتره. Why did Salim return home?', 'He had forgotten his notebook.', 'He had finished a race.', 'He was waiting for his friend.', 'The words after لأنّه give the reason. نسي دفتره means that he forgot his notebook.'],
    ['Which caption means “These are female pupils” in Standard Arabic?', 'هؤلاء طالبات.', 'هذه طالبة.', 'هذه حقائب.', 'هؤلاء points to several people. طالبات means female pupils. هذه طالبة describes one pupil.']
  ]
};

// The original array stays unchanged for compatibility with lesson registration.
const checkSets=new Map(ids.map(id=>{
  const extra=transferChecks[id].map(([question,answer,b,c,why])=>
    ({question,options:[answer,b,c],correct:0,why}));
  const items=[...lessons[id].reviews,...extra];
  if(items.length!==6||new Set(items.map(item=>item.question)).size!==6||
     !items.every(item=>item.why&&item.options.length===3&&new Set(item.options).size===3&&item.options[item.correct])){
    throw new Error('Invalid checks for '+id);
  }
  return [id,items];
}));
function checkBank(id){return checkSets.get(id);}
function validCheckQuiz(q){
  const option=n=>Number.isInteger(n)&&n>=0&&n<3;
  return !!q&&ids.includes(q.id)&&Number.isInteger(q.index)&&q.index>=0&&q.index<checkBank(q.id).length&&
    (q.answer===undefined||option(q.answer))&&q.result===undefined&&
    (q.order===undefined||(Array.isArray(q.order)&&q.order.length===3&&q.order.every(option)&&new Set(q.order).size===3));
}
// Positions are sampled independently for each check. Store the permutation with
// any selected response, so resuming after a break never moves the choices.
function shuffledCheck(){
  const order=[0,1,2];
  for(let k=order.length-1;k>0;k--){
    const j=Math.floor(Math.random()*(k+1));
    [order[k],order[j]]=[order[j],order[k]];
  }
  return order;
}
// Legacy records may contain many repetitions of checks 0–2. Always use actual
// indices, never the length of the record, to identify unanswered questions.
function checkSequence(id){
  const seen=new Map();
  historyOf(id).forEach(({index},n)=>seen.set(index,n));
  const pending=checkBank(id).findIndex((_,index)=>!seen.has(index));
  if(pending!==-1)return {index:pending,repeat:false};
  const index=checkBank(id).map((_,i)=>i).sort((a,b)=>seen.get(a)-seen.get(b))[0];
  return {index,repeat:true};
}
function nextReviewLabel(id){
  if(state.quiz?.id===id)return 'Resume';
  const next=checkSequence(id);
  if(next.repeat)return 'Practise again';
  return next.index>=3?'New example':'Quick check';
}
// Separate first attempts on unseen questions from later success in practice.
// A correct answer on a fresh question on a later day provides useful evidence
// but still cannot establish long-term mastery of a skill.
function checkEvidence(id){
  const all=historyOf(id),first=new Map(),latest=new Map();
  const events=all.map((record,n)=>{
    const previous=latest.get(record.index);
    if(!previous)first.set(record.index,record);
    latest.set(record.index,record);
    return {...record,repeat:!!previous,repaired:!!previous&&!previous.ok&&record.ok,
      later:!previous&&record.ok&&n>0&&record.date>all[0].date};
  });
  const seen=[...first.values()],original=seen.filter(a=>a.index<3),extra=seen.filter(a=>a.index>=3);
  const corrected=seen.filter(a=>!a.ok&&latest.get(a.index).ok).length;
  const later=events.filter(a=>a.later).length;
  const last=events.at(-1),recent=events.slice(-3);
  const score=items=>items.filter(a=>a.ok).length+' of '+items.length;
  let headline='No independent check yet';
  if(last){
    if(!last.ok)headline='Latest question · Try this idea again';
    else if(last.repaired)headline='You corrected your answer in practice';
    else if(last.repeat)headline='Correct on a practice repeat';
    else if(last.later)headline='New question solved on a later day';
    else if(last.index>=3)headline='You used the idea in a new example';
    else headline='Correct on your first try';
    if(corrected&&last.ok&&last.repeat){
      headline='You corrected '+corrected+(corrected===1?' question':' questions')+' in practice';
    }
    if(recent.length>1)headline+=' · Latest '+score(recent)+' correct';
  }
  return {headline,original,extra,later,last,corrected,score};
}
function reviewStatus(id){return checkEvidence(id).headline;}
function checkRecordHTML(id){
  const {original,extra,later,score}=checkEvidence(id);
  return '<div class="check-record">'+
    '<details><summary>See my first attempts</summary>'+
    (original.length?'<p>First three questions · '+score(original)+' correct on first try</p>':'')+
    (extra.length?'<p>New examples · '+score(extra)+' correct on first try</p>':'')+
    (later?'<p>Unseen questions answered correctly on a later day · '+later+'</p>':'')+
    '<p>Repeats count as practice. You can return another day to test what you remember.</p></details></div>';
}
function quiz(id,repeatIndex){
  rememberActivity(id,'review');
  state.current=id;
  const records=historyOf(id),bank=checkBank(id);
  if(state.quiz?.id!==id||!validCheckQuiz(state.quiz)){
    const index=Number.isInteger(repeatIndex)&&records.some(a=>a.index===repeatIndex)?repeatIndex:checkSequence(id).index;
    state.quiz={id,index,order:shuffledCheck()};
  }
  const q=state.quiz,task=bank[q.index];
  if(!q.order)q.order=[0,1,2]; // Older saved questions used the authored order.
  const repeat=records.some(a=>a.index===q.index);
  const kind=repeat?'Practice repeat':q.index>=3?'New example':'Independent check';
  const count=repeat?'':' · '+(q.index%3+1)+' of 3';
  save();
  transition('quiz','<div class="reading"><div class="actionbar"><button class="back" data-go="revise">'+icon('back')+'Test prep</button></div>'+
    '<section class="panel review"><div class="eyebrow">'+esc(subjects[id].name+' · '+kind+count)+'</div>'+
    '<h1 class="shorttitle">'+esc(task.question)+'</h1>'+choices(q,'answer',q.order.map(i=>task.options[i]))+
    '<div id="answer-note" role="status"></div><div class="button-line" id="quiz-buttons"></div><div id="review-save"></div></section>'+localNote()+'</div>',subjects[id].skill);
  const controls=byId('quiz-buttons'),notice=byId('answer-note'),answers=main.querySelectorAll('button.choice');
  answers.forEach(button=>button.onclick=()=>{
    q.answer=Number(button.dataset.choice);
    answers.forEach(el=>el.setAttribute('aria-pressed',el===button));
    notice.replaceChildren();
    save();
  });
  controls.innerHTML='<button class="btn primary" id="submit-review">Check my answer</button>';
  byId('submit-review').onclick=()=>{
    if(!Number.isInteger(q.answer)){
      notice.innerHTML='<p class="notice">Select one answer to check it.</p>';
      answers[0].focus();return;
    }
    if(state.quiz!==q)return;
    const ok=q.order[q.answer]===task.correct;
    records.push({index:q.index,ok,date:schoolDay()});
    state.checks[id]=records;delete state.quiz;save();
    answers.forEach(b=>b.disabled=true);
    const title=ok?'Correct':'The answer is '+esc(task.options[task.correct]);
    const next=checkSequence(id);
    const again=next.repeat?'Repeat for practice':next.index===3?'Try a new example':'Try another question';
    const stop=!repeat&&q.index%3===2;
    const breakNote=stop?(q.index===2?'Three checks saved. The next set uses these ideas in different situations.':'Six checks saved. You can stop here or revisit the questions for practice.'):'';
    notice.tabIndex=-1;
    notice.innerHTML='<div class="feedback '+(ok?'good':'')+'"><b>'+title+'</b>'+esc(task.why)+'</div>'+
      (ok?starLine(id):'')+'<p class="check-progress">'+esc(reviewStatus(id))+'</p>'+(breakNote?'<p class="check-break">'+esc(breakNote)+'</p>':'');
    controls.innerHTML='<button class="btn '+(stop?'primary':'soft')+'" data-go="revise">Back to test prep</button>'+
      '<button id="another" class="btn '+(stop||!ok?'soft':'primary')+'">'+again+'</button>'+
      (!ok?'<button class="btn primary" id="retry-check">Retry this one</button>':'');
    byId('another').onclick=()=>quiz(id);
    if(!ok)byId('retry-check').onclick=()=>quiz(id,q.index);
    byId('review-save').innerHTML=(ok&&pathCount(id)===4?stamp(id):'')+'<div class="check-more">'+
      '<button class="textbtn" data-again="'+id+'">'+(progress(id)?'Resume':'Explore')+' the idea</button>'+
      (ok?projectLink(id,'Try the project'):'')+'</div>'+pathReturn(id)+checkRecordHTML(id);
    reveal(notice);
  };
}
