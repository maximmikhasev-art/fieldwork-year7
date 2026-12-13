(() => {
 const out=(ok,message)=>({ok:!!ok,message});
 const items=['Team Coral','My full name','My school address','Our turtle drawing','My phone number'];
 const req=[1,2,4];
 const selected=s=>Array.isArray(s.hide)?s.hide:[];
 function board(s){
   return '<div class="dm-board"><div class="dm-photo"><img alt="A sea turtle swimming over coral" src="'+art.computing+'"><strong>Team poster · Preview</strong></div><div class="dm-list">'+items.map((x,i)=>'<button type="button" aria-pressed="'+selected(s).includes(i)+'" data-hide="'+i+'"><span>'+x+'</span><b>'+(selected(s).includes(i)?'Hidden':'Shown')+'</b></button>').join('')+'</div></div>';
 }
 const example='<div class="dm-paper"><b>Class project · Sea turtle survey</b><p>We observed 12 nests in our first week.</p><p>Does this mean there will be 12 every week?</p></div>';
 register('safety',{
  hook:'What belongs on a public poster?',skill:'Privacy and reliable sources',summary:'Help Team Coral share its turtle project. Decide what to hide and which claims the evidence supports.',
  souvenir:'Team Coral’s publishing checklist',recap:'Keep personal details private. Check the evidence for a claim. Ask a trusted adult for help if a message worries you.',
  takeaway:()=> 'I kept personal details off the poster and used the survey figures to check the headline.',
  teaching:{title:'Think before sharing',idea:'A poster may be seen by people you have never met. Use a team nickname and a drawing when the public only needs the project results.',picture:'<p><b>Public display</b></p><p>Team Dolphin counted eight shells.</p>',question:'Which extra detail should stay private?',choices:['A pupil’s phone number','A drawing of a shell'],answer:0,why:'The drawing illustrates the work. A phone number could let a stranger contact someone.',clue:'Which detail could someone use to contact the pupil?'},
  steps:[
  {title:'Edit a public poster',instruction:'Tap each personal detail to hide it. Keep the made-up team name and drawing visible. These are labels only. No information is shared.',render:board,
   setup(root,s,update){root.querySelectorAll('[data-hide]').forEach(b=>b.onclick=()=>{const i=+b.dataset.hide;const a=selected(s);update({hide:a.includes(i)?a.filter(v=>v!==i):[...a,i]});});},
   hint:'Could someone identify, locate or contact a pupil using the detail?',help:'Hide the full name, school address and phone number. Keep Team Coral and the drawing.',
   check(s){const a=selected(s), visible=req.find(i=>!a.includes(i));if(visible!==undefined)return out(false,'“'+items[visible]+'” is still visible. Hide it to protect the pupil’s privacy.');return out(a.length===3,a.length===3?'The team can show its work while keeping pupils’ details private.':'The personal details are hidden. Show the made-up team name and artwork so readers know what the project is about.');},action:'Check my poster'},
  {title:'What can the team claim?',instruction:'A club wants to say that exactly 12 turtles nest here every week. Check their survey and choose the most accurate sentence.',render:s=>example+choices(s,'claim',['Exactly 12 turtles nest every week.','The team recorded 12 nests in one week.','Last month the team counted 48 turtles.']),
   hint:'Check what was counted and for how long.',help:'A record about nests in one week gives no count for the other weeks. It also does not count individual turtles.',
   check:s=>out(s.claim===1,s.claim===1?'You kept both the unit and the time period. A nest count for one week cannot prove a weekly pattern.':'Check the record. Does it mention turtles or nests? How many weeks were observed?')},
  {title:'A message arrives',instruction:'A stranger asks for your class photo and phone number. Choose two actions that keep you safe. This is a practice message.',render(s){return '<div class="dm-paper"><b>Unknown account</b><p>“Send me your class photo and phone number for a prize. Keep it secret.”</p></div><div class="choices">'+['Tell a trusted adult now.','Send the photo without the number.','Do not reply. Use the report and block tools with an adult.','Keep the request secret.'].map((t,i)=>'<button type="button" class="choice" data-care="'+i+'" aria-pressed="'+!!(s.care||[]).includes(i)+'">'+t+'</button>').join('')+'</div>';},
   setup(root,s,update){root.querySelectorAll('[data-care]').forEach(b=>b.onclick=()=>{const a=s.care||[],i=+b.dataset.care;update({care:a.includes(i)?a.filter(v=>v!==i):[...a,i]});});},
   hint:'Do you need to answer the sender to ask for help?',help:'Tell a trusted adult. Leave the message unanswered and get their help to report and block the account.',
   check(s){let a=s.care||[];return out(a.length===2&&a.includes(0)&&a.includes(2),a.includes(1)||a.includes(3)?'Do not send a photo or keep a worrying request secret. Ask a trusted adult for help.':a.length!==2?'Choose one way to get adult support and one way to stop the account contacting you.':'That is a good plan. If you have already shared something, you can still tell a trusted adult and get help.');},action:'Check my choices'}
  ],reviews:[
   {question:'Which item could reveal where a pupil goes to school?',options:['A pencil colour','A made-up group name','The school badge on a uniform'],correct:2,why:'A badge can identify a school even if a photo has no caption.'},
   {question:'A stranger in a game asks to meet in person. What should you do?',options:['Go with a friend','Do not agree. Tell a trusted adult straight away.','Give your address first.'],correct:1,why:'Stop the conversation and get help from a trusted adult.'},
   {question:'A post says every beach has the same wildlife. What is the best way to check?',options:['Compare records from several beaches and reliable sources.','Count likes on the post.','Read the same post twice.'],correct:0,why:'Different sites and independent records let you check how widely a claim applies.'}
  ]
 });
})();
