// Original model prose, diagrams and assessment tasks. Keep the pupil's own
// writing separate from the questions with objectively checkable answers.
;(()=>{
 const add=data=>studioPacks.push({subject:'english',...data});
 const prompt=(q,options,hint,why,...reasons)=>({q,options,answer:0,hint,why,wrong:['',...reasons]});
 const ink='#143443',ivory='#fff7db',amber='#f8c675',sea='#1e686b';
 const show=(text,colour=sea)=>'<div style="margin:.65rem 0;padding:.75rem .9rem;background:#f5f8f7;color:#122f3b;border-left:5px solid '+colour+';border-radius:7px;line-height:1.55;font-size:1.04em;overflow-wrap:anywhere">'+text+'</div>';
 const mark=s=>'<strong style="color:#4e310c;background:#ffe5a1;border-radius:3px">'+s+'</strong>';
 const row=parts=>'<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:baseline;margin:.5rem 0">'+parts.map((p,i)=>'<span style="border-radius:7px;padding:.32rem .6rem;overflow-wrap:anywhere;background:'+[ink,sea,'#7d3930'][i%3]+';color:white">'+p+'</span>').join('')+'</div>';
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const line=(d,c,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const scene=(inside,v='0 0 400 180')=>`<svg aria-hidden="true" viewBox="${v}" width="100%" style="display:block;max-height:240px;border-radius:13px">${inside}</svg>`;
 // The same instant seen through three camera positions.
 const platform=box(0,0,400,180,'#ffcf91')+circle(276,42,30,ivory)+
  shape('M0 79L30 40 68 67 135 18 192 63 232 49 296 76 350 39 400 84V120H0Z','#bc8373')+
  shape('M0 80L83 45 124 90 231 65 292 87 386 51 400 63V119H0Z','#876072')+
  box(0,95,400,85,'#c78d66')+box(0,122,400,11,'#56404a')+
  repeat(10,i=>line('M'+(i*50-35)+' 132l-39 48','#a4674d',1.4))+
  box(32,79,369,42,'#1d4550',4)+box(95,67,105,46,'#2c6667',4)+
  shape('M46 79V50H42V43H63V50H59V79Z','#273948')+
  repeat(7,i=>circle(58+i*19,33-11*Math.sin(i*.6),9+i,'#fff1d2'))+
  repeat(4,i=>box(102+i*24,73,17,19,amber,2))+
  repeat(3,i=>circle(55+i*43,115,13,ink)+circle(55+i*43,115,8,'#bf6847')+circle(55+i*43,115,3,'#f5ab65'))+
  box(205,70,199,45,'#9f4334',3)+box(200,66,205,7,ink,3)+
  repeat(8,i=>box(211+i*26,76,20,23,'#f9ca89',3)+box(213+i*26,78,16,19,'#416576',2))+
  box(208,102,192,3,'#e3af77')+box(0,131,400,3,ivory)+
  box(338,0,10,169,ink)+line('M342 12L291 68M380 11L343 50',ink,6)+
  shape('M0 0H187L145 11H0ZM240 0H400V17Z',ink)+
  circle(310,45,23,ink)+circle(310,45,19,ivory)+
  repeat(12,i=>circle(310+16*Math.cos(i*Math.PI/6),45+16*Math.sin(i*Math.PI/6),1,'#b85842'))+
  line('M310 31V45L299 45',ink,2.3)+circle(310,45,2,'#ad4433')+
  line('M80 141V134Q80 130 83 130H96Q100 130 100 134V141',ink,3)+
  box(52,139,79,35,'#723c2d',4)+box(53,140,77,29,'#b75e3c',3)+
  box(63,139,6,35,'#6c3931')+box(113,139,6,35,'#6c3931')+
  repeat(3,i=>circle(66+i*25,144,1.7,amber))+
  line('M92 132Q115 137 107 148',ivory,1)+shape('M107 146L124 152 118 165 101 159Z',ivory)+
  line('M105 156L116 160M107 153L118 157','#693d3d',1);
 const views=[
  ['The platform stretches beside a row of red carriages. Above them, pale steam hangs in the morning air.',
   'Give the reader a place to stand. The platform and train fill the whole view.'],
  ['At my feet, a paper label hangs by a single thread from a scuffed brown suitcase.',
   'Begin a paragraph about the suitcase. “Single thread” makes the label seem fragile.'],
  ['High above the case, the black hands of the station clock form a right angle.',
   'Begin the next paragraph with a position. “High above” moves the reader from the case to the clock.']
 ];
 const action=['I reach the station and buy a ticket.','I pick up the case and carry it on board.','The clock strikes nine. A guard blows a whistle and the train leaves.'];
 const paragraphPlans=[
  ['Across the bay, sails catch the dawn light.','A knot of rope rests at my feet.','A bell rings above my head.'],
  ['The market fills the square.','Two bright scales cling to my sleeve.','At the far gate, a flag hangs still.'],
  ['The yard lies empty in the heat.','A bent nail sticks out of the bench.','Beyond the fence, the hillside glows.']
 ];
 const stills=[
  ['At the fish market','Silver scales glitter on the wet stone.','I choose a fish and take it home.','scales','glitter'],
  ['Under a railway bridge','A single drop clings to the rusted iron.','I cross the road and catch the bus.','drop','clings'],
  ['Outside the bakery','A dusty handprint marks the glass.','The door opens and the baker brings out a tray.','handprint','marks'],
  ['On the pitch','A bent blade of grass sticks to my knee.','We score a goal and run back to the centre.','blade','sticks'],
  ['Beside the harbour','A knot of green rope rests on the bollard.','I untie the boat and sail out of the harbour.','knot','rests'],
  ['In the old fort','A crack runs along the arch.','I find a stone and carry it downstairs.','crack','runs'],
  ['On the stage','A thread of gold curls from my sleeve.','The curtain rises and I begin my song.','thread','curls'],
  ['At the station','One button gleams on the guard’s coat.','The guard checks my ticket and waves me on.','button','gleams']
 ];
 add({
  id:'english-focus',title:'Describe one moment in three paragraphs',goal:'Start wide, zoom in and move to a new detail. Compare description with narration.',
  controls:[{label:'View',choices:['Whole platform','Suitcase','Clock','Read all three']},{label:'What does time do?',choices:['Stay still','Move on']}],
  model([focus,moves]){
   if(focus===3){
    const parts=moves?action:views.map(v=>v[0]);
    return scene(platform)+parts.map((part,j)=>show('<b>'+['1. Platform','2. Suitcase','3. Clock'][j]+'</b><br>'+part)).join('')+
     '<p>'+(moves?'Buying, boarding and leaving happen in sequence. Choose “Stay still” to put all three paragraphs in a single moment.':'Each new paragraph changes the focus. The clock still shows nine.')+'</p>';
   }
   const text=moves?action[focus]:views[focus][0];
   return scene(platform,['0 0 400 180','27 121 128 57.6','252 19 116 52.2'][focus])+
    show('<b>'+(moves?'Sequence of events':'Description')+'</b><br>'+text)+
    '<p>'+(moves?'You can follow one action after another. Switch to “Stay still” and see what fits into one instant.':views[focus][1])+'</p>';
  },
  steps:[
   ['Set the time','Imagine a photograph taken at nine o’clock. The train, label and clock can all appear in one picture.'],
   ['Start wide','“Pale steam hangs over the platform.” The place is clear and the verb “hangs” holds the moment still.'],
   ['Move closer','Start a new paragraph. “A paper label hangs from my case.” Make it more precise with “by a single thread”.'],
   ['Change focus','Start another paragraph. “Above me, the clock shows nine.” The viewpoint has changed while the time stays the same.'],
   ['Check your paragraph breaks','Read your three paragraphs aloud. Mark ¶ before each new focus. Could a single photograph contain all the details?']
  ],
  make(n){
   if([1,4,7].includes(n%16)){
    const [wide,near,other]=paragraphPlans[(n%16-1)/3];
    return prompt('Start with “'+wide+'” Which sentence could open a new paragraph that zooms in on a close detail?',
     [near,other,'An hour later, I start my journey home.'],'Look for a small detail that could be within reach.','“'+near+'” brings the reader close to one object in the same moment.','This moves the focus upwards or into the distance. Try a detail you could touch.','An hour has passed. Hold the time still.');
   }
   const [place,detail,story,noun,verb]=stills[n%stills.length],past=detail.replace(verb,({glitter:'glittered',clings:'clung',marks:'marked',sticks:'stuck',rests:'rested',runs:'ran',curls:'curled',gleams:'gleamed'})[verb]);
   if(Math.floor(n/stills.length)%2)return prompt('Which verb holds the detail in the present? “'+detail+'”',[verb,noun,'was'],'Find the word that describes what the subject does.','“'+verb+'” is the action or state of the '+noun+'. Its present form keeps the moment close.','“'+noun+'” names something you can see. It is a noun.','“Was” is a past form of “be”. Look in the sentence itself.');
   return prompt(place+', keep one moment still in the present tense. Which sentence fits?',[detail,story,past],'Try to fit everything into one photo. Then check the tense.','“'+verb+'” shows a visible detail in the present without moving to a later event.','The actions follow each other. This moves the story forward.','The detail works, but the verb places it in the past.');
  },
  apply:'Write three short paragraphs about the platform at nine. Begin with the whole place, zoom in on the suitcase and look up at the clock. Start a new paragraph each time you shift focus.',
  criteria:['I can point to a fresh focus in each paragraph.','I used a full sentence with a present-tense verb each time.','The reader could imagine all three details at the same instant.']
 });
 // Every sense can be described literally or with three different devices.
 const senses=['Sight','Sound','Touch','Smell','Taste'];
 const styles=['Literal','Simile','Metaphor','Personification'];
 const images=[
  ['A white stripe of light crosses the floor.','The stripe of light is like a white ribbon.','The stripe of light is a white ribbon.','The light peeps shyly through the shutters.','light','ribbon','peeps shyly','thin and bright','timid'],
  ['Rain taps against the metal roof.','The sound of rain is like a drum roll.','The sound of rain is a drum roll.','The rain asks to come inside.','sound of rain','drum roll','asks to come inside','rapid and rhythmic','lonely'],
  ['The coat feels rough against my neck.','The coat feels like sandpaper.','The coat is sandpaper against my neck.','The coat bullies my bare neck.','coat','sandpaper','bullies','scratchy','cruel'],
  ['The heavy scent of roses fills the room.','The scent of roses is like a thick curtain.','The scent of roses is a thick curtain.','The scent of roses welcomes us home.','scent of roses','thick curtain','welcomes us home','hard to escape','friendly'],
  ['The lemon tastes sharp on my tongue.','The taste of lemon is like a tiny needle.','The taste of lemon is a tiny needle.','The lemon scolds my tongue.','taste of lemon','tiny needle','scolds','sharp and sudden','cross']
 ];
 const devices=[
  ['The moon hangs like a silver coin.','The moon is a silver coin.','The moon listens to my wishes.','moon','silver coin','listens'],
  ['The path bends like a ribbon.','The path is a winding ribbon.','The path invites me in.','path','ribbon','invites'],
  ['The hills rise like waves.','The hills are waves of stone.','The hills gossip about the valley.','hills','waves','gossip'],
  ['The harbour gleams like a mirror.','The harbour is a mirror.','The harbour proudly shows off its boats.','harbour','mirror','shows off'],
  ['The clouds look like ships.','The clouds are ships of ice.','The clouds argue over the town.','clouds','ships','argue'],
  ['The snow lies like a white blanket.','The snow is a white blanket.','The snow begs us to stay.','snow','white blanket','begs']
 ];
 add({
  id:'english-images',title:'Choose a simile, metaphor or personification',goal:'Explore each of the five senses and explain how a phrase affects the reader.',
  controls:[{label:'Which sense?',choices:senses},{label:'How will you describe it?',choices:styles}],
  model([a,b]){
   const s=images[a];
   const diagram=[[senses[a],s[4]],[s[4],'like',s[5]],[s[4],'becomes',s[5]],[s[4],'acts like a person',s[6]]][b];
   const clue=[['white stripe of light','taps','rough','heavy scent','sharp'][a],'like',s[5],s[6]][b];
   return row(diagram)+show(s[b].replace(clue,m=>mark(m)))+
    '<p>'+['A literal sentence states what the narrator senses. Try comparing it to something familiar.','“Like” links the two images. The comparison suggests something '+s[7]+'.','A metaphor describes one thing as another. The image of '+(['a ribbon','a drum roll','sandpaper','a thick curtain','a tiny needle'][a])+' suggests something '+s[7]+'.','“'+s[6]+'” gives something a human action. This can make it seem '+s[8]+'.'][b]+'</p>';
  },
  steps:[
   ['Pick a sense','“I hear the rain.” Focus on the sound it makes against a roof.'],
   ['Be precise','“Rain taps against the metal roof.” The verb “taps” suggests separate, light sounds.'],
   ['Choose a comparison','“The sound of rain is like a drum roll.” The simile suggests a rapid beat. “The sound of rain is a drum roll” is a metaphor.'],
   ['Change the mood','“The rain asks to come inside.” Asking is a human action. Personification can make the rain seem lonely.']
  ],
  make(n){
   const round=n%23,d=devices[round%6],b=(round+Math.floor(round/6))%3;
   if(n%23>=18){
    const sense=n%5;
    return prompt('Which sense does “'+images[sense][0]+'” describe most directly?',[senses[sense],senses[(sense+1)%5],senses[(sense+3)%5]],'Which part of your body would notice this detail first?', ['Light reaches your eyes.','The repeated tapping is a sound.','Rough fabric rubs against skin.','The scent reaches your nose.','The flavour is on your tongue.'][sense],'Look for the detail the sentence names directly.','Picture yourself there. Which detail is described?');
   }
   const opts=[b,(b+1)%3,(b+2)%3];
   const diagnostics=['Look for an explicit comparison using “like” or “as”.','Look for a direct comparison to an object, with no “like” or “as”.','Look for a human action or attitude.'];
   return prompt('Which technique is most specific to “'+d[b]+'”?',opts.map(i=>styles[i+1]),'Is there a human action, a comparison using “like”, or a direct comparison?',[
    '“Like” links “'+d[3]+'” with “'+d[4]+'”. This signals a simile.',
    '“'+upper(d[3])+'” and “'+d[4]+'” are linked directly. The writer says one is the other.',
    '“'+d[5]+'” gives the '+d[3]+' a human action. This is personification.'
   ][b],diagnostics[opts[1]],diagnostics[opts[2]]);
  },
  apply:'Take one sound you hear at home. Write a literal sentence and two different comparisons. Explain which version creates the mood you want and why.',
  criteria:['I named the sound precisely.','I tried a simile and a metaphor or personification.','I quoted one word and explained what it makes the reader imagine.']
 });
 const clauses=[
  ['A whistle','sounds','sounded','the guard','turns','turned'],
  ['A wave','breaks','broke','the deck','shakes','shook'],
  ['The doors','open','opened','we','step out','stepped out'],
  ['The wind','rises','rose','the flag','snaps','snapped'],
  ['The rain','stops','stopped','steam','curls upwards','curled upwards'],
  ['The lantern','swings','swung','my shadow','dances','danced'],
  ['A bell','rings','rang','the children','look up','looked up'],
  ['The sand','shifts','shifted','a shell','appears','appeared']
 ];
 const upper=s=>s[0].toUpperCase()+s.slice(1);
 const lower=s=>s[0].toLowerCase()+s.slice(1);
 add({
  id:'english-clauses',title:'Repair a sentence',goal:'Find the verb, fix a comma splice and check capital letters and tense.',
  controls:[{label:'Scene',choices:['Whistle','Wave','Doors']},{label:'Join the thoughts',choices:['Comma alone','Full stop','Comma and “and”','When','Semicolon','Dash']},{label:'Time',choices:['Present','Past','Mixed']}],
  model([i,b,t]){
   const [a,now,then,c,now2,then2]=clauses[i],first=t===1?then:now,last=t===0?now2:then2;
   const meaning=['This is a comma splice. Both parts can stand alone, so a comma by itself is too weak. Try a full stop.','The full stop gives each thought its own sentence. Capitalise the start of both.','“And” links two independent clauses in one sentence.','“When” makes the first part depend on the rest. The main clause after the comma completes it.','A semicolon links two closely related independent clauses. The second begins with a lower-case letter here.','The dash makes the second event feel sudden.'][b];
   const joined=(b===3?'When '+lower(a):a)+' '+mark(first)+[', ','. ',', and ',', ','&#59; ',' — '][b]+(b===1?upper(c):c)+' '+mark(last)+'.';
   return row([a+' '+first,upper(c)+' '+last])+show(joined,b===0||t===2?'#933817':sea)+'<p>'+meaning+' '+['Both actions happen now.','Both actions happened in the past.','The time switches without a reason. Set both verbs in the same tense.'][t]+'</p>';
  },
  steps:[
   ['Find the subject and verb','“A whistle sounds.” Ask what makes the noise and what it does. This complete thought is an independent clause.'],
   ['Repair a fragment','“When a whistle sounds” leaves us waiting. Finish it with “When a whistle sounds, the guard turns.”'],
   ['Separate two full thoughts','“A whistle sounds, the guard turns” uses a comma alone. Try “A whistle sounds. The guard turns.” Capitalise each start and names such as Muscat.'],
   ['Check the tense','For a scene happening now, pair “sounds” with “turns”. For an event in the past, pair “sounded” with “turned”.'],
   ['Try a more precise pause','A dash can add surprise. A semicolon links two complete, related thoughts. A colon can introduce a list after a complete thought such as “I pack three things”.']
  ],
  make(n){
   const i=n%8,[a,v,p,c,w,r]=clauses[i],focus=(n+Math.floor(n/8))%4;
   const one=a+' '+v,two=c+' '+w,full=one+'. '+upper(two)+'.';
   switch(focus){
    case 0:return prompt('Which version uses a full stop to separate two complete thoughts?', [full,one+', '+two+'.',one+'. '+two+'.'],'Check the first word after each full stop.','Each part has a subject and a verb. “'+upper(c)+'” starts the second sentence with a capital.','A comma alone is too weak between these independent clauses.','After a full stop, start the next sentence with a capital letter.');
    case 1:return prompt('Which version keeps both actions in the present tense?',[one+' and '+two+'.',a+' '+p+' and '+two+'.',one+' and '+c+' '+r+'.'],'Find both verbs and test each with “right now”.','“'+v+'” and “'+w+'” both describe what happens now.','“'+p+'” is in the past. Check the first action.','“'+r+'” is in the past. Check the second action.');
    case 2:return prompt('Choose a complete sentence beginning with “When”.',['When '+lower(one)+', '+two+'.','When '+lower(one)+'.','When '+lower(one)+', '+c+'.'],'After the opening, ask what happens next.','“'+upper(two)+'” can stand alone. It completes the opening about time.','This tells us when, but the main clause is missing.','“'+c+'” needs a verb to show what happens.');
    default:{
     const place=['Muscat','Sur','Nizwa','Sohar','Salalah','London','Oxford','York'][i];
     const start='In '+place+', ';
     return prompt('The scene takes place in '+place+'. Which opening uses capital letters correctly?',[start+lower(one)+'.','In '+lower(place)+', '+lower(one)+'.',lower(start)+lower(one)+'.'],'Two words here need an initial capital.','“In” opens the sentence. “'+place+'” names a place, so it is a proper noun.','The name of a place needs a capital even in the middle of a sentence.','Start a sentence with a capital letter.');
    }
   }
  },
  apply:'Write three lines about a sudden interruption. Keep every line in the present tense. Use one short sentence and one sentence starting with “When”. Underline or list each verb.',
  criteria:['Every sentence contains a main clause.','My sentence starts and place names have capitals.','The verbs agree with their subjects and stay in the present.','I checked the joins for commas that need a joining word or a full stop.']
 });
 const possessions=[
  ['sailor','cap'],['pilot','bag'],['baker','apron'],['rider','coat'],['visitor','ticket'],['porter','key'],['driver','map'],['gardener','glove']
 ];
 const contracts=[['cannot','can’t'],['does not','doesn’t'],['it is','it’s'],['was not','wasn’t'],['they are','they’re'],['we are','we’re'],['you have','you’ve'],['I am','I’m']];
 const animals=[['dog','tail'],['owl','wing'],['fox','paw'],['cat','ear'],['camel','head'],['otter','nose'],['eagle','beak'],['turtle','shell']];
 add({
  id:'english-apostrophes',title:'Place the apostrophe',goal:'Decide when an apostrophe shows ownership or missing letters and when to leave it out.',
  controls:[{label:'Choose a job',choices:['Sailor','Pilot','Baker','Rider']},{label:'Meaning',choices:['Two people','One owner','Two owners','Shorten words','Its or it’s']}],
  model([i,b]){
   const [person,thing]=possessions[i],many=b===0||b===2;
   const worker=(x,c)=>circle(x,44,22,'#dfad79')+shape('M'+(x-38)+' 114Q'+x+' 22 '+(x+38)+' 114Z',c)+
    circle(x-8,42,2,ink)+circle(x+8,42,2,ink)+line('M'+(x-7)+' 52q7 6 14 0',ink)+
    shape('M'+(x-27)+' 36q25 -37 54 0Z',c)+box(x-28,33,56,6,amber,2);
   const signs=[
    ['two + '+person+'s','Two '+person+'s are here.','The s counts people. No apostrophe is needed.'],
    [person+' + ’s','One '+person+'’s '+thing+' is here.','One person owns the '+thing+'. Attach ’s to the singular owner.'],
    [person+'s + ’','Both '+person+'s’ '+thing+'s are here.','First write the plural ending in s. Add the apostrophe after that s to show ownership.'],
    ['is + not','The '+person+' isn’t here.','“Isn’t” means “is not”. The apostrophe stands in for the missing o.'],
    ['it is ↔ it’s','It’s '+(thing==='apron'?'an ':'a ')+thing+'. Its colour is blue.','Test both with “it is”. Only the first works. “Its” shows belonging.']
   ][b];
   const count=b===3||b===4?0:many?2:1;
   if(!count)return row(b===3?['is','not','isn’t']:['it is','it’s','its colour'])+show(mark(signs[0])+'<br>'+signs[1])+'<p>'+signs[2]+'</p>';
   const visual=scene(box(0,0,400,114,'#d9ede6')+repeat(count,j=>worker(116+84*j,j?'#b4543c':sea))+
    '<g transform="translate(306 25)">'+box(-47,0,94,62,ink,8)+
    '<text text-anchor="middle" fill="#ffdc91" y="43" font-size="34" font-weight="bold">'+['s','’s','s’','n’t','its'][b]+'</text></g>','0 0 400 114');
   return visual+show(mark(signs[0])+'<br>'+signs[1])+'<p>'+signs[2]+'</p>';
  },
  steps:[
   ['Count first','One sailor. Two sailors. The s on its own tells us there is more than one person.'],
   ['Identify the owner','One sailor has a cap. Write “the sailor’s cap”. Two sailors have caps. Write “the sailors’ caps”. For an irregular plural, try “the children’s coats”.'],
   ['Try expanding the words','“It’s late” becomes “It is late”. The apostrophe marks a missing letter. “It’s” can also mean “it has”, as in “It’s been raining.”'],
   ['Check “its”','“The boat strains against its rope.” Test “it is rope”. That fails, so the possessive word is “its”.']
  ],
  make(n){
   const i=n%8,[p,o]=possessions[i],k=(n+Math.floor(n/8))%4;
   if(k===0)return prompt('One '+p+' owns this '+o+'. Which label is correct?',['The '+p+'’s '+o,'The '+p+'s’ '+o,'The '+p+'s '+o],'Start with the owner in the singular.','“'+p+'” is one owner. Attach ’s.','This shows several owners. Count them again.','A plural s alone gives no ownership mark.');
   if(k===1)return prompt('Two '+p+'s have one '+o+' each. Which label shows both owners?',['The '+p+'s’ '+o+'s','The '+p+'’s '+o+'s','The '+p+'s’ '+o+'’s'],'Write the plural owners before adding any marks.','The owners are “'+p+'s”. The apostrophe follows that s. The '+o+'s need only a plural s.','The mark before the s suggests one owner.','The objects are ordinary plurals. Remove the apostrophe from the objects.');
   if(k===2){
    const [full,short]=contracts[i];
    return prompt('Which contraction stands for “'+full+'”?',[short,short.replace('’',''),short.replace('’','')+'’'],'Locate the missing letters.','The mark in “'+short+'” shows where letters have gone from “'+full+'”.','The shortened form needs a mark for the missing letters.','The letters were lost inside the word. The mark goes where they were.');
   }
   const [animal,part]=animals[i];
   return prompt('Fill both gaps. “___ easy to recognise the '+animal+' by ___ '+part+'.”',['It’s / its','Its / it’s','It’s / it’s'],'Read “it is” in each blank. Which one still makes sense?','“It is easy” works. The '+part+' belongs to the '+animal+', so use “its” there.','The opening needs a contraction. The second gap shows ownership.','Try expanding the second gap. “It is '+part+'” does not fit.');
  },
  apply:'Write three museum labels. Show several visitors, one visitor’s ticket and two visitors’ bags. Add a fourth line containing both “its” and “it’s”.',
  criteria:['I counted the owners before placing each mark.','I left ordinary plurals alone.','I can expand each contraction and explain what “its” belongs to.']
 });
 // A phrase is evidence. The reader's conclusion needs a reason and must
 // leave room for more than one interpretation of the complete story.
 const drafts=[
  ['The room is quiet.','From my bed I can hear the minute hand click.','click','sound','I can pick out one tiny noise. The room seems unusually quiet.','I listen to the kitchen clock. It clicks once. Even the kettle is silent.','Use sound and vary the sentence lengths.'],
  ['I miss home.','In my pocket I keep a button, a key and a scrap of our old wallpaper.','a button, a key and a scrap of our old wallpaper','list of three','These ordinary things feel precious because the narrator has saved them.','I count my three treasures again. A button, a key and a scrap of our old wallpaper lie in my palm.','Make the three objects part of a complete sentence.'],
  ['I feel worried.','My fingers twist the corner of the envelope into a hard little point.','twist','precise verb','The pressure on the paper hints at the narrator’s unease.','The envelope is still sealed. In my lap, my fingers twist one corner into a hard little point.','Show a feeling through a small physical action.'],
  ['I feel hopeful.','I picture the empty chair at our table filled again.','filled again','contrast','The empty chair shows absence. Imagining a return suggests hope.','There is an empty chair at our table. In my mind, it is filled again.','Contrast the present sight with an imagined future.']
 ];
 const evidence=[
  ['My thumb rubs a hole in the timetable.','rubs a hole','The narrator may be anxious about the wait.','Repeated rubbing wears through the paper.','The timetable is definitely printed on silk.','The train has already arrived.'],
  ['I save the last piece of bread for the empty place beside me.','save the last piece','The narrator may expect someone to return.','Saving food suggests a wish to share it later.','The narrator has eaten every piece.','The narrator knows the exact arrival time.'],
  ['A weak yellow flame shivers in the draught.','shivers','The light feels fragile.','The trembling movement makes the flame seem easy to put out.','The room is certainly warm.','The yellow paint is peeling.'],
  ['I press my ear to the door and hold my breath.','hold my breath','The narrator wants to hear a very quiet sound.','Even the sound of breathing might hide a noise beyond the door.','The narrator has fallen asleep.','The door is locked from outside.'],
  ['My packed case waits beside the door.','packed case','The narrator may be preparing to leave.','A case ready by the exit suggests a journey.','The narrator has lost the case.','The journey will take exactly a week.'],
  ['The letter is soft along its folds. I know every word.','soft along its folds','The letter may have been opened many times.','Repeated handling can soften paper along a crease.','The letter is written in green ink.','The narrator has never read the letter.'],
  ['The lamps along the lane go out one by one. My window is the last to glow.','last to glow','The narrator seems to be staying up later than the neighbours.','One window remains bright as the others go dark.','The narrator is the first to turn off the light.','All the houses are empty.'],
  ['I grip the rope until its pattern appears on my palm.','pattern appears on my palm','The narrator is holding on tightly.','The pressure leaves a visible mark on the hand.','The rope is definitely new.','The narrator has let the rope fall.'],
  ['Three damp coats drip onto the tiles.','damp','The coats are still wet.','The adjective “damp” and the verb “drip” both suggest moisture.','The coats have just dried.','The tiles must be red.']
 ];
 const edits=[
  ['I am nervous.','My thumb creases the edge of the envelope.','I feel very, very nervous.','I am nervous and I was scared.','The verb “creases” shows what the thumb does to the paper.'],
  ['It is dark.','Only a sliver of light slips beneath the door.','It is very dark here.','I flicked a switch and left the house.','“Sliver” tells us how little light reaches the room.'],
  ['The room is cold.','A thin skin of ice covers the water in my cup.','The room is cold and chilly.','I left the room and found a coat.','The ice gives a visible sign of the cold.'],
  ['I am excited.','My heels drum against the chair.','I am excited and thrilled.','I grinned and ran outside.','“Drum” lets the reader hear the restless tapping.']
 ];
 add({
  id:'english-redraft',title:'Find evidence and redraft',goal:'Quote a phrase, explain its effect and improve one sentence of your own.',
  controls:[{label:'Detail in a wartime diary',choices:['Silence','Missing home','Waiting','Hope']},{label:'Read as an editor',choices:['First draft','Find evidence','Explain the effect','Compare drafts']}],
  model([i,b]){
   const [early,model,quote,device,effect,revised,focus]=drafts[i];
   const text=[early,model.replace(quote,mark(quote)),model.replace(quote,mark(quote)),revised][b];
   const guide=['The idea is clear. Which detail could help a reader experience it?', 'Notice the '+device+'. Read the highlighted words aloud. What do they suggest?', 'The '+device+' in “'+quote+'” gives a clue. '+effect,focus+' Compare this version with the first draft.'][b];
   if(b===3)return '<b>Before</b>'+show(early)+'<b>After</b>'+show(revised)+'<p>'+guide+'</p><p>Which words changed what you could picture or hear?</p>';
   return '<p><b>Original diary practice for readers of War Horse</b></p>'+show(text)+'<p>'+guide+'</p>';
  },
  steps:[
   ['Read for a clue','“My fingers twist the corner of the envelope into a hard little point.” The narrator has a letter. What suggests a feeling?'],
   ['Quote a precise word','Choose “twist”. Name it as a verb. Copy only as much as you need.'],
   ['Explain the link','The verb “twist” makes me picture restless hands. The narrator may be nervous about the news. The words give a clue without telling us what is inside.'],
   ['Redraft and compare','Begin with “The envelope is still sealed.” The short sentence delays the news. Read both versions aloud and decide what works.'],
   ['Respond to feedback','Name two strengths and point to the words that show them. Pick two improvements. You could correct a change of tense and replace a vague verb.'],
   ['Set your next target','For example, “I will show hope through one object. I will know it works if a reader can explain the clue.”']
  ],
  make(n){
   if(n%3===2){
    const [plain,revision,repeat,shift,reason]=edits[Math.floor(n/3)%edits.length];
    return prompt('Redraft “'+plain+'” Which version shows the idea through a precise detail in the present tense?',
      [revision,repeat,shift],'Can you see or hear the new detail? Check the tense too.',reason,
      'The same idea has been repeated. Give the reader something to picture.','The tense changes to the past. Try a present-tense description.');
   }
   const [text,phrase,claim,reason,a,b]=evidence[(n-Math.floor(n/3))%evidence.length];
   if(n%2)return prompt('“'+text+'” Which explanation uses the wording to support this reading? '+claim,
    [reason,'The quotation includes the words “'+phrase+'”.','This is an interesting detail and makes the piece better.'],'Choose the line that says how the evidence supports the idea.','“'+phrase+'” supports this reading. '+reason,'This identifies evidence but leaves the reader to work out the link.','This gives praise. Explain which detail creates the effect and how.');
   return prompt('“'+text+'” Which reading is best supported by the wording?',[claim,a,b],'Find words that support each possible idea. Reject anything the text leaves unknown.','“'+phrase+'” is the clue. '+reason,'Check whether the writer gives evidence for that exact claim.','A possibility needs a clue. Read the action or description again.');
  },
  apply:'Write one present-tense paragraph about waiting for news, or use your own draft. Keep the first version. In the redraft, improve one weak sentence. Finish with “The word … makes the reader … because …”.',
  criteria:['I found two strengths and can quote the words that show them.','I chose two improvements and made at least one change.','I checked capitals, tense, apostrophes, spelling and sentence endings.','I can explain how the new sentence works and how I will check my next target.']
 });
})();
