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
 studioPacks.push({
  id:'ar-describe',subject:'arabic',title:'Describe a school object',goal:'Match the word for “this” and the adjective to a noun.',
  controls:[{label:'Object',choices:['Pen','Bag','Book']},{label:'Description',choices:['New','Small','Big']}],
  model([i,j]){const x=school[i],scale=[1,.64,1.2][j];return '<svg viewBox="0 0 400 178" aria-hidden="true"><rect width="400" height="178" rx="18" fill="#ffedcb"/><ellipse cx="200" cy="148" rx="106" ry="8" fill="#f2cf9c"/><g transform="translate(200 85) scale('+scale+') translate(-200 -85)">'+things[i]+'</g></svg><p style="font-size:1.55em;text-align:center">'+ar(say(i,j))+'</p><p>This is a '+['new','small','big'][j]+' '+x[1]+'. The noun is '+(x[2]?'feminine':'masculine')+'.</p>';},
  steps:[['Find the noun','A bag is حقيبة. Read Arabic from right to left.'],['Choose “this”','حقيبة is feminine, so use هذه. A pen, قلم, takes هذا.'],['Match the adjective','Put the describing word after the noun. For a new bag, use جديدة.'],['Read it together','هذه حقيبة جديدة means “This is a new bag”. Compare هذا قلم جديد.']],
  make(n){const i=n%8,j=(n+Math.floor(n/8))%3,g=school[i][2];return {q:'Which sentence says “This is a '+['new','small','big'][j]+' '+school[i][1]+'”?', options:[say(i,j),say(i,j,1-g,g),say(i,j,g,1-g),say(i,(j+1)%3)],answer:0,hint:school[i][0]+' is '+(g?'feminine. Check the two endings.':'masculine. Check the first and last words.'),why:say(i,j)+' uses '+demonstrative[g]+' with '+school[i][0]+' and the matching adjective '+adjective[j][g]+'.'};},
  apply:'Write labels for two objects on your desk. Use a different description for each.',criteria:['I named each object.','I matched هذا or هذه to the noun.','My adjective follows the noun and matches its gender.']
 });
 const hours=['الثانية عشرة','الواحدة','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة','الحادية عشرة'];
 const mins=['',' والربع',' والنصف'];
 const time=(h,m)=>'الساعة '+hours[h]+mins[m];
 const digit=(h,m)=>(h||12)+[':00',':15',':30'][m];
 studioPacks.push({id:'ar-clock',subject:'arabic',title:'Read a timetable',goal:'Read hours, quarter past and half past in Arabic.',
  controls:[{label:'Hour',choices:['7','8','9','10','11','12']},{label:'Minutes',choices:['00','15','30']}],
  model([i,m]){const h=(i+7)%12;return '<svg viewBox="0 0 400 200" aria-hidden="true"><rect width="400" height="200" rx="15" fill="#143952"/><circle cx="200" cy="100" r="93" fill="#fff9e8"/>'+hours.map((_,k)=>'<text fill="#18364a" font-size="16" text-anchor="middle" x="'+(200+77*Math.sin(k*Math.PI/6))+'" y="'+(105-77*Math.cos(k*Math.PI/6))+'">'+(k||12)+'</text>').join('')+'<path d="M200 100v-44" stroke="#175452" stroke-width="8" stroke-linecap="round" transform="rotate('+(h*30+m*7.5)+' 200 100)"/><path d="M200 100v-62" stroke="#c2441a" stroke-width="4" stroke-linecap="round" transform="rotate('+90*m+' 200 100)"/></svg><p style="font-size:1.4em;text-align:center">'+digit(h,m)+' · '+ar(time(h,m))+'</p><p>The long hand shows '+15*m+' minutes past '+(h||12)+'.</p>';},
  steps:[['Read the short hand','At 8:15 the short hand has gone a little past 8. الساعة الثامنة means eight o’clock.'],['Count the minutes','The long hand points to 3. Three groups of five minutes make 15 minutes.'],['Add the fraction','15 out of 60 is a quarter. الساعة الثامنة والربع means quarter past eight. For half past, use والنصف.']],
  make(n){const h=(7+5*n)%12,m=(n+Math.floor(n/12))%3;return {q:'The lesson starts at '+time(h,m)+'. Find its time.',options:[digit(h,m),digit((h+1)%12,m),digit(h,(m+1)%3),digit(h,(m+2)%3)],answer:0,hint:'Find the hour first. Look for الربع or النصف.',why:hours[h]+' gives the hour '+(h||12)+'. '+['No extra minutes.','والربع adds 15 minutes.','والنصف adds 30 minutes.'][m]+' That gives '+digit(h,m)+'.'};},
  apply:'Make a three-line school timetable with Arabic times. Write a digital time next to each line.',criteria:['I used the correct word for each hour.','My quarter and half hours agree with my digital times.']
 });
 const journey=[['المدرسة','school'],['المكتبة','library'],['الحديقة','park'],['المتحف','museum'],['السوق','market'],['البيت','home']];
 const row=(a,b)=>'ذهبت من '+journey[a][0]+' إلى '+journey[b][0]+'.';
 studioPacks.push({id:'ar-route',subject:'arabic',title:'Follow a travel diary',goal:'Use من and إلى to find a starting point and destination.',
  controls:[{label:'Start',choices:['School','Library','Park']},{label:'Finish',choices:['Museum','Market','Home']}],
  model([a,b]){return '<svg viewBox="0 0 400 196" aria-hidden="true"><rect width="400" height="196" rx="14" fill="#deefe5"/><path d="M114 '+(38+a*60)+' Q200 98 286 '+(38+b*60)+'" stroke="#196a62" stroke-width="6" fill="none" stroke-dasharray="7 5"/>'+journey.map((x,j)=>'<g transform="translate('+(j<3?15:274)+' '+(j%3*60+17)+')"><rect width="111" height="42" rx="13" fill="'+(j===a||j===b+3?'#135952':'#566876')+'"/><text x="55" y="27" text-anchor="middle" fill="white" font-size="16">'+x[1]+'</text></g>').join('')+'</svg><p style="font-size:1.3em">'+ar(row(a,b+3))+'</p><p>From the '+journey[a][1]+' to '+(b===2?'home':'the '+journey[b+3][1])+'.</p>';},
  steps:[['Find the start','ذهبت من المدرسة means “I went from the school”. The word من marks the starting point.'],['Find the end','إلى المتحف means “to the museum”. The word إلى introduces the destination.'],['Check the order','ذهبت من المدرسة إلى المتحف. The journey starts at school and finishes at the museum.']],
  make(n){const a=n%6,b=(a+1+Math.floor(n/6)%5)%6,from=n%2===0,correct=from?a:b;return {q:(from?'Where did this journey begin?':'Where did this journey end?')+' '+row(a,b),options:journey.filter((_,j)=>j===a||j===b||j===(b+1+(a===(b+1)%6?1:0))%6).map(x=>x[1]),answer:journey.map((_,j)=>j).filter(j=>j===a||j===b||j===(b+1+(a===(b+1)%6?1:0))%6).indexOf(correct),hint:from?'Read the place after من.':'Read the place after إلى.',why:journey[a][0]+' is the start ('+journey[a][1]+'). '+journey[b][0]+' is the destination ('+journey[b][1]+').'};},
  apply:'Write two linked journeys. Begin your second sentence at the place where the first one ended.',criteria:['I used من before each start.','I used إلى before each destination.','The two journeys connect.']
 });
})();
