// Optional language practice. These examples are independently authored.
;(()=>{
 const school=[
  ['قلم','pen',0],['حقيبة','bag',1],['كتاب','book',0],['مسطرة','ruler',1],
  ['دفتر','notebook',0],['دراجة','bicycle',1],['باب','door',0],['ساعة','clock',1]
 ];
 const demonstrative=['هذا','هذه'],adjective=[['جديد','جديدة'],['صغير','صغيرة'],['كبير','كبيرة']];
 const say=(i,j,g=school[i][2],a=g)=>[demonstrative[g],school[i][0],adjective[j][a]].join(' ');
 const ar=t=>'<bdi lang="ar" dir="rtl">'+t+'</bdi>';
 const things=['<g transform="rotate(-32 200 85)"><rect x="121" y="77" width="158" height="16" rx="7" fill="#eb9940"/><rect x="113" y="77" width="37" height="16" rx="5" fill="#146964"/><path d="M279 77L302 85 279 93" fill="#172f39"/></g>',
 '<path d="M173 53V33Q200 12 227 33V53" stroke="#732f31" stroke-width="10" fill="none"/><rect x="136" y="43" width="128" height="103" rx="24" fill="#bf4b36"/><rect x="147" y="80" width="106" height="53" rx="10" fill="#eb9050"/><path d="M149 95H251" stroke="#562d30" stroke-width="4"/>',
 '<path d="M138 37H255V139H138Q122 139 122 125V50Z" fill="#17685e"/><rect x="131" y="115" width="124" height="18" rx="6" fill="#fff9d9"/><path d="M148 37V113M162 67H219M162 80H204" stroke="#f9d674" stroke-width="4"/>'];
 // Every noun used in practice is available to inspect before a round.
 const ticks=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 things.push(
  '<rect x="100" y="63" width="200" height="46" rx="4" fill="#16746b"/>'+ticks(19,j=>'<path d="M'+(110+j*10)+' 64v'+(j%5===4?23:12)+'" stroke="#f8f5dd" stroke-width="2"/>'),
  '<rect x="146" y="28" width="108" height="115" rx="8" fill="#315775"/><rect x="152" y="33" width="97" height="104" rx="3" fill="white"/>'+ticks(6,j=>'<path d="M162 '+(57+j*13)+'h76" stroke="#649298" stroke-width="2"/><path d="M141 '+(55+j*13)+'h14" stroke="#193344" stroke-width="5"/>'),
  '<g stroke="#163650" fill="none" stroke-width="5"><circle cx="135" cy="107" r="36"/><circle cx="266" cy="107" r="36"/><path d="M135 107L170 66H244L196 107H135L170 66M196 107L162 52M266 107L233 42H252" stroke="#007066"/><path d="M146 52h31M187 107h18"/></g>',
  '<rect x="146" y="19" width="108" height="135" fill="#884227"/><rect x="154" y="26" width="92" height="128" fill="#ad5b38"/><path d="M220 86h20" stroke="#f9da7e" stroke-width="6" stroke-linecap="round"/>',
  '<circle cx="200" cy="85" r="61" fill="#fff" stroke="#143952" stroke-width="7"/>'+ticks(12,j=>'<path d="M200 31v7" stroke="#163650" stroke-width="3" transform="rotate('+(30*j)+' 200 85)"/>')+'<path d="M176 64L200 85 226 50" fill="none" stroke="#163650" stroke-width="6" stroke-linecap="round"/>'
 );
 const capital=s=>s[0].toUpperCase()+s.slice(1);
 studioPacks.push({
  id:'ar-describe',subject:'arabic',title:'Describe a school object',goal:'Foundation practice. Match “this” and the adjective to a noun.',
  controls:[{label:'Object',choices:school.map(x=>capital(x[1]))},{label:'Description',choices:['New','Small','Big']}],
  model([i,j]){const x=school[i],scale=[1,.64,1.2][j];return '<svg viewBox="0 0 400 178" aria-hidden="true"><rect width="400" height="178" rx="18" fill="#ffedcb"/><ellipse cx="200" cy="148" rx="106" ry="8" fill="#f2cf9c"/><g transform="translate(200 85) scale('+scale+') translate(-200 -85)">'+things[i]+'</g></svg><p style="font-size:1.55em;text-align:center">'+ar(say(i,j))+'</p><p>This is a '+['new','small','big'][j]+' '+x[1]+'. The noun is '+(x[2]?'feminine':'masculine')+'.</p>';},
  steps:[['Find the noun','A bag is حقيبة. Read Arabic from right to left.'],['Choose “this”','حقيبة is feminine, so use هذه. A pen, قلم, takes هذا.'],['Match the adjective','Put the describing word after the noun. For a new bag, use جديدة.'],['Read it together','هذه حقيبة جديدة means “This is a new bag”. Compare هذا قلم جديد.']],
  make(n){const i=n%8,j=(n+Math.floor(n/8))%3,g=school[i][2];return {q:'Which sentence says “This is a '+['new','small','big'][j]+' '+school[i][1]+'”?', options:[say(i,j),say(i,j,1-g,g),say(i,j,g,1-g),say(i,(j+1)%3)],answer:0,hint:'The noun '+school[i][0]+' is '+(g?'feminine. Look for هذه and a matching adjective.':'masculine. Look for هذا and a matching adjective.'),why:'The word '+demonstrative[g]+' matches '+school[i][0]+'. The adjective '+adjective[j][g]+' follows the noun.',wrong:['','Check the first word. Which form of “this” matches the noun?','The last word describes the object. Check its gender.','Check the meaning of the last word. This sentence says “'+['new','small','big'][(j+1)%3]+'”.']};},
  apply:'Write labels for two objects on your desk. Use a different description for each.',criteria:['I named each object.','I matched هذا or هذه to the noun.','My adjective follows the noun and matches its gender.']
 });
 const hours=['الثانية عشرة','الواحدة','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة','الحادية عشرة'];
 const mins=['',' والربع',' والنصف'];
 const time=(h,m)=>'الساعة '+hours[h]+mins[m];
 const digit=(h,m)=>(h||12)+[':00',':15',':30'][m];
 studioPacks.push({id:'ar-clock',subject:'arabic',title:'Read a timetable',goal:'Foundation practice. Read hours, quarter past and half past in Arabic.',
  controls:[{label:'Hour',choices:['7','8','9','10','11','12','1','2','3','4','5','6']},{label:'Minutes',choices:['00','15','30']}],
  model([i,m]){const h=(i+7)%12;return '<svg viewBox="0 0 400 200" aria-hidden="true"><rect width="400" height="200" rx="15" fill="#143952"/><circle cx="200" cy="100" r="93" fill="#fff9e8"/>'+hours.map((_,k)=>'<text fill="#18364a" font-size="16" text-anchor="middle" x="'+(200+77*Math.sin(k*Math.PI/6))+'" y="'+(105-77*Math.cos(k*Math.PI/6))+'">'+(k||12)+'</text>').join('')+'<path d="M200 100v-44" stroke="#175452" stroke-width="8" stroke-linecap="round" transform="rotate('+(h*30+m*7.5)+' 200 100)"/><path d="M200 100v-62" stroke="#c2441a" stroke-width="4" stroke-linecap="round" transform="rotate('+90*m+' 200 100)"/></svg><p style="font-size:1.4em;text-align:center">'+digit(h,m)+' · '+ar(time(h,m))+'</p><p>The long hand shows '+15*m+' minutes past '+(h||12)+'.</p>';},
  steps:[['Read the short hand','At 8:15 the short hand has gone a little past 8. الساعة الثامنة means eight o’clock.'],['Count the minutes','The long hand points to 3. Three groups of five minutes make 15 minutes.'],['Add the fraction','15 out of 60 is a quarter. الساعة الثامنة والربع means quarter past eight. For half past, use والنصف.']],
  make(n){const h=(7+5*n)%12,m=(n+Math.floor(n/12))%3;return {q:'The lesson starts at '+time(h,m)+'. Find its time.',options:[digit(h,m),digit((h+1)%12,m),digit(h,(m+1)%3),digit(h,(m+2)%3)],answer:0,hint:'Find the hour first. Look for الربع or النصف.',why:hours[h]+' gives the hour '+(h||12)+'. '+['No extra minutes.','والربع adds 15 minutes.','والنصف adds 30 minutes.'][m]+' That gives '+digit(h,m)+'.'};},
  apply:'Make a three-line school timetable with Arabic times. Write a digital time next to each line.',criteria:['I used the correct word for each hour.','My quarter and half hours agree with my digital times.']
 });
 const journey=[['المدرسة','school'],['المكتبة','library'],['الحديقة','park'],['المتحف','museum'],['السوق','market'],['البيت','home']];
 const row=(a,b)=>'ذهبتُ من '+journey[a][0]+' إلى '+journey[b][0]+'.';
 const place=i=>i===5?'home':'the '+journey[i][1];
 studioPacks.push({id:'ar-route',subject:'arabic',title:'Follow a travel diary',goal:'Foundation practice. Find the start and end using من and إلى.',
  controls:[{label:'Place on the left',choices:['School','Library','Park']},{label:'Place on the right',choices:['Museum','Market','Home']},{label:'Direction',choices:['Outward','Return']}],
  model([a,b,back]){
   const start=back?b+3:a,finish=back?a:b+3;
   const map='<svg viewBox="0 0 400 196" aria-hidden="true"><rect width="400" height="196" rx="14" fill="#deefe5"/><path d="M114 '+(38+a*60)+' Q200 98 286 '+(38+b*60)+'" stroke="#196a62" stroke-width="6" fill="none" stroke-dasharray="7 5"/>'+
    journey.map((x,j)=>'<g transform="translate('+(j<3?15:270)+' '+(j%3*60+17)+')"><rect width="115" height="42" rx="13" fill="'+(j===start||j===finish?'#135952':'#566876')+'"/><text x="57" y="27" text-anchor="middle" fill="white" font-size="16">'+(j===start?'1. ':j===finish?'2. ':'')+capital(x[1])+'</text></g>').join('')+'</svg>';
   return map+'<p style="font-size:1.3em" dir="rtl">'+ar(row(start,finish))+'</p><p>I went from '+place(start)+' to '+place(finish)+'.</p><p>1. '+ar('من '+journey[start][0])+' gives the start. 2. '+ar('إلى '+journey[finish][0])+' gives the end.</p>';
  },
  steps:[['Find the start','ذهبت من المدرسة means “I went from the school”. The word من marks the starting point.'],['Find the end','إلى المتحف means “to the museum”. The word إلى introduces the destination.'],['Check the order','ذهبت من المدرسة إلى المتحف. The journey starts at school and finishes at the museum.']],
  make(n){const a=n%6,b=(a+1+Math.floor(n/6)%5)%6,from=n%2===0,correct=from?a:b;return {q:(from?'Where did this journey begin?':'Where did this journey end?')+' '+row(a,b),options:journey.filter((_,j)=>j===a||j===b||j===(b+1+(a===(b+1)%6?1:0))%6).map(x=>x[1]),answer:journey.map((_,j)=>j).filter(j=>j===a||j===b||j===(b+1+(a===(b+1)%6?1:0))%6).indexOf(correct),hint:from?'Read the place after من.':'Read the place after إلى.',why:journey[a][0]+' is the start ('+journey[a][1]+'). '+journey[b][0]+' is the destination ('+journey[b][1]+').'};},
  apply:'Write two linked journeys. Begin your second sentence at the place where the first one ended.',criteria:['I used من before each start.','I used إلى before each destination.','The two journeys connect.']
 });
 // Supported inference, kept separate from the foundation language route.
 // Each extract has a defensible reading, a phrase that supports it and a limit.
 const clues=[
  ['وقف سامر أمام المسرح. قرأ السطر الأول عشر مرات وهو ينتظر دوره.','عشر مرات','قد يكون سامر قلقاً قبل العرض.','كرّر القراءة كثيراً قبل أن يصعد إلى المسرح.','نسي سامر النصّ كلّه.','عدد الحاضرين في المسرح'],
  ['أعادت مريم الكتاب إلى الرفّ ثم عادت بعد دقيقة وفتحته من جديد.','فتحته من جديد','ربّما أرادت مريم مواصلة القراءة.','عادت سريعاً إلى الكتاب بعد أن تركته.','اشترت مريم الكتاب.','ثمن الكتاب'],
  ['عند الباب خلع الزائر حذاءه ومشى على أطراف أصابعه قرب سرير الطفل.','على أطراف أصابعه','يبدو أنّ الزائر أراد تجنّب الضوضاء.','المشي بهذه الطريقة يخفّف صوت الخطوات.','استيقظ الطفل باكياً.','عمر الطفل'],
  ['لمّا رأى مازن الغيوم السوداء أسرع إلى السطح وجمع الملابس المنشورة.','الغيوم السوداء','ربّما توقّع مازن هطول المطر.','جمع الملابس عند ظهور الغيوم لعلّه يحميها من البلل.','بدأ المطر يهطل بغزارة.','كمية المطر التي هطلت'],
  ['وضع الصيّاد السمكة الصغيرة في الماء برفق، وظلّ يراقبها حتّى ابتعدت.','برفق','يبدو أنّ الصيّاد حريص على سلامة السمكة.','أعادها بحذر وتابع حركتها بعد أن تركها.','كانت السمكة مصابة.','عمر السمكة'],
  ['في نهاية الرحلة أخرجت نورة خريطة المدينة ووضعت دائرة حول ثلاثة أماكن لم تزرها بعد.','لم تزرها بعد','قد تفكّر نورة في زيارة المدينة مرّة أخرى.','حدّدت أماكن بقيت خارج رحلتها الأولى.','حجزت نورة تذكرة العودة.','موعد رحلتها القادمة']
 ];
 const distractors=[
  ['ربّما قرّر سامر إلغاء العرض.','ما قرأه سامر','عدد المرّات التي قرأ فيها السطر الأوّل'],
  ['يبدو أنّ مريم أرادت التخلص من الكتاب.','أين وضعت مريم الكتاب','كم انتظرت مريم قبل أن تعود'],
  ['يبدو أنّ الزائر أراد إيقاظ الطفل.','كيف مشى الزائر','ما الذي خلعه الزائر عند الباب'],
  ['ربّما أراد مازن ترك الملابس في الخارج.','لون الغيوم','ما جمعه مازن من السطح'],
  ['يبدو أنّ الصيّاد أراد الاحتفاظ بالسمكة.','هل كانت السمكة صغيرة أم كبيرة','ماذا فعل الصيّاد بعد إطلاق السمكة'],
  ['يبدو أنّ نورة زارت كلّ الأماكن التي حدّدتها.','عدد الأماكن التي حدّدتها نورة','ما استخدمته نورة لتحديد الأماكن']
 ];
 const read=(s,style='')=>'<p lang="ar" dir="rtl" style="text-align:right;font-size:1.2em;line-height:1.9;'+style+'">'+s+'</p>';
 studioPacks.push({id:'ar-evidence',subject:'arabic',title:'Read between the lines',goal:'Fluent practice. Support an inference with an exact phrase from an Arabic text.',
  controls:[{label:'Passage',choices:['The stage','The book','The visitor','The clouds','The fish','The map']},
   {label:'Reading step',choices:['Read','Find a clue','Explain','Check the limit']}],
  model([i,k]){
   const [text,quote,reading,why,unsupported]=clues[i];
   const marked=text.replace(quote,'<strong style="background:#ffe0a7;color:#3e300d">'+quote+'</strong>');
   return read(k?marked:text,'background:#f3f8f7;color:#143443;padding:12px;border-radius:9px')+
    [read('ما الذي يمكن أن تستنتجه من تصرّف الشخصيّة؟'),
     read('ماذا توحي لك عبارة «'+quote+'»؟'),
     read(reading)+'<b>Why this fits</b>'+read(why),
     read('هل نعرف هذا بالتأكيد؟ «'+unsupported+'»')+read('لا نجد في النصّ ما يثبت ذلك. '+reading)][k];
  },
  steps:[
   ['استخرج دليلاً','كم مرّة قرأ سامر السطر الأوّل؟ الدليل هو «عشر مرات».'],
   ['اربط الدليل بالموقف','ينتظر سامر دوره أمام المسرح. قد يكرّر قراءة السطر خوفاً من نسيانه.'],
   ['ميّز الاستنتاج من الحقيقة','«قد يكون سامر قلقاً» استنتاج محتمل. أمّا نسيان النصّ كلّه فلا دليل عليه.']
  ],
  make(n){
   const i=n%clues.length,[text,quote,reading,why,unsupported,unknown]=clues[i];
   const [alternative,known1,known2]=distractors[i];
   if(Math.floor(n/clues.length)%2)return {q:text+' ما المعلومة التي لا يقدّمها النصّ؟',options:[unknown,known1,known2],answer:0,
    hint:'راجع كلّ خيار. هل تجد الإجابة عنه في النصّ؟',why:'لا يذكر النصّ '+unknown+'. ومن التفاصيل الواضحة فيه «'+quote+'».'};
   return {q:text+' أيّ استنتاج تؤيّده التفاصيل؟',options:[reading,unsupported,alternative],answer:0,
    hint:'ما الذي توحي به عبارة «'+quote+'»؟',why:reading+' '+why,
    wrong:['','هذا ممكن، لكنّ النصّ لا يثبته. ابحث عن عبارة تؤيّد رأيك.','حدّد من قام بالفعل في هذا النصّ، ثمّ ابحث عن دليل.']};
  },
  apply:'اختر فقرة من التجربة. اكتب استنتاجاً محتملاً، واقتبس عبارة قصيرة، ثمّ وضّح كيف تدعم العبارة رأيك.',
  criteria:['بدأت استنتاجي بعبارة مثل «قد» أو «ربّما».','نقلت الدليل من الفقرة بدقّة.','شرحت الصلة بين الدليل والاستنتاج.']
 });
})();
