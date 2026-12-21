// Keep the visible spreadsheet, spoken explanation and question keys in sync.
// Data in these models is fictional. Formula practice uses the shared sheet checker.
;(()=>{
 const ink='#132e41', sea='#236275', pale='#e9f3f6';
 const mint='#a7e8d1', gold='#ffd07d', white='#fff', guide='#537489';
 const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const text=(x,y,s,fill=white,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}" font-weight="700">${xml(s)}</text>`;
 const stroke=(d,colour=guide,width=1)=>`<path fill="none" d="${d}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const svg=(h,body,caption)=>`<svg viewBox="0 0 400 ${h}" width="100%" aria-hidden="true">${rect(0,0,400,h,ink)}${body}</svg><p>${xml(caption)}</p>`;
 const choice=(q,options,hint,why,a,b)=>({q,options,answer:0,hint,why,wrong:['',a,b]});
 const days=['Mon','Tue','Wed','Thu'],longDays=['Monday','Tuesday','Wednesday','Thursday'];
 const counts=[0,4,9,12];

 studioPacks.push({
  id:'ict-charts',subject:'ict',title:'Build a chart from cells',
  goal:'Choose the right range, compare counts and follow a change over time.',
  controls:[
   {label:'Chart type',choices:['Column','Line']},
   {label:'Thursday books in B5',choices:counts.map(String)},
   {label:'Chart range',choices:['A1:B5','A1:B4']}
  ],
  model([line,v,short]){
   const books=[3,9,6,counts[v]],shown=books.slice(0,4-short);
   const x=i=>58+(i+.5)*320/shown.length,y=d=>175-d*10;
   const title='Books borrowed by day';
   const grid=[0,3,6,9,12].map(n=>stroke('M48 '+y(n)+'H382',n?guide:white)+text(26,y(n)+5,n,white,15)).join('');
   const trace=line?stroke('M'+shown.map((d,i)=>x(i)+' '+y(d)).join('L'),mint,3):'';
   const marks=shown.map((d,i)=>{
    const colour=i===3?gold:mint;
    const glyph=line?`<circle cx="${x(i)}" cy="${y(d)}" r="5" fill="${colour}"/>`:rect(x(i)-18,y(d),36,d*10,colour);
    return glyph+text(x(i),y(d)-10,d,colour)+text(x(i),198,days[i],white,16);
   }).join('');
   const range='A1:B'+(5-short);
   const values=shown.map((n,j)=>longDays[j]+' '+n).join(', ');
   const last=short?'B5 holds '+books[3]+', but row 5 is outside this chart.':books[3]===0?'Thursday is present. Zero books gives a column of height zero or a point on the baseline.':
    'Changing B5 changes only Thursday’s value.';
   return svg(240,text(200,26,title,white,19)+grid+trace+marks+text(200,226,range+'   ·   A = Day, B = Books',gold,16),
    (line?'Line':'Column')+' chart of books borrowed. '+range+' includes '+values+'. '+last);
  },
  steps:[
   ['Label the data','Put Day in A1 and Books in B1. Enter Mon to Thu in A2:A5 and 3, 9, 6 and 0 in B2:B5.'],
   ['Select A1:B5','Include both headings and all four days. Insert a column chart. Use the days as labels and the counts as values.'],
   ['Compare two days','Title the chart “Books borrowed by day”. Start the vertical scale at zero. Tuesday exceeds Wednesday by 9 − 6 = 3 books.'],
   ['Check the last row','Thursday has a label even when its count is zero. Shorten the range to A1:B4 and the whole day disappears. Restore A1:B5.'],
   ['Follow the trend','Try a line chart. Follow the values in time order. Borrowing rises from Monday to Tuesday, then falls on Wednesday and Thursday.']
  ],
  make(n){
   const round=Math.floor(n/3),a=2+(round*5)%11,b=a+2+round%7,c=b+1+round%4;
   if(n%3===0){
    const i=round%3;
    return {q:longDays[i]+' shows '+a+' books and '+longDays[i+1]+' shows '+b+'. How many more books were borrowed on '+longDays[i+1]+'?',
     answer:b-a,hint:'Read both counts using the same scale. Subtract the smaller count from the larger one.',
     why:'The gap between the two values is '+b+' − '+a+' = '+(b-a)+' books.'};
   }
   if(n%3===1){
    const end=5+round%5;
    return choice('Day and Books are the headings in A1 and B1. Which range includes both headings and every entry down to row '+end+'?',
     ['A1:B'+end,'B1:B'+end,'A1:B'+(end-1)],'Find the top left and bottom right cells.',
     'A1 starts the headings. B'+end+' is the last count. The rectangle includes the day labels in column A.',
     'Column A supplies the days. This selects only the counts.','The last day would be missing.');
   }
   switch(round%4){
    case 0:return choice('A chart of '+a+', '+b+', '+c+' and 0 books has a Thursday label but no visible Thursday column. Why?',
     ['Thursday has a count of zero','The chart omitted Thursday','Thursday is the highest count'],
     'Look for Thursday on the horizontal axis.','The day is present. Its zero count gives a column of height zero.',
     'An omitted day would also lose its label.','The highest count has the tallest column.');
    case 1:return choice('You want to follow the trend in books borrowed over '+(round%28+3)+' consecutive days. Which chart joins the readings in date order?',
     ['Line chart','Column chart','Pie chart'],'Look for a connected sequence of points.',
     'A line links each day to the next, making rises and falls easy to follow.',
     'A column chart compares heights without joining the readings.','A pie chart shows parts of a whole.');
    case 2:return choice('A column chart compares '+a+' books with '+b+' books. Where should the vertical scale start to show the full heights fairly?',
     ['0',String(a),String(b)],'A day with no books should have no height.',
     'Starting at zero makes each height proportional to its count.','The smaller count would look like zero.','Both counts would be at or below the baseline.');
    default:return choice('Which title explains a chart showing '+a+' books borrowed on Monday and '+b+' on Tuesday?',
     ['Books borrowed by day','Daily totals','People visiting the library'],'Name the quantity and the groups being compared.',
     'The title states what was counted and how the counts are grouped.','Totals of what? Name the quantity.','Books and visitors are different quantities.');
   }
  },
  apply:'Enter four daily book counts. Choose a column or line chart, add a title and explain one comparison using the numbers.',
  criteria:['All four days are shown in order.','My title says what the chart shows.','I compared two days using their counts.']
 });

 const scores=[9,10,11],targets=[10,9,11];
 const conditional=target=>'=IF(B2>='+target+',"Yes","No")';
 const decision=(score,target)=>score>=target?'Yes':'No';
 studioPacks.push({
  id:'ict-if',subject:'ict',title:'Make a decision with IF',
  goal:'Use a score to return Yes or No. Check what happens exactly at the target.',
  controls:[{label:'Score in B2',choices:scores.map(String)},{label:'Target',choices:targets.map(String)}],
  model([i,j]){
   const score=scores[i],limit=targets[j],yes=score>=limit,result=decision(score,limit);
   const answerBox=(cx,active,name,direction)=>{
    const y=158,colour=active?gold:pale;
    return stroke('M200 138H'+cx+'V'+y,active?gold:guide,active?3:1.5)+
     rect(cx-77,y,154,40,colour,7)+text(cx,y+26,direction+' → '+name,ink,16);
   };
   const model=text(200,27,conditional(limit),mint,20)+
    rect(20,43,176,38,pale,5)+text(108,68,'B2 score = '+score,ink)+
    rect(204,43,176,38,gold,5)+text(292,68,'C2 = '+result,ink)+
    text(200,112,score+' ≥ '+limit+' ?',white,21)+
    answerBox(105,yes,'Yes','TRUE')+answerBox(295,!yes,'No','FALSE')+stroke('M200 121V138',gold,3);
   const why=score===limit?'The score equals the target. The equals sign includes it.':score>limit?'The score is above the target.':'The score is below the target.';
   return svg(216,model,'C2 uses '+conditional(limit)+'. '+why+' With '+score+' in B2, the test is '+(yes?'true':'false')+' and C2 shows '+result+'.');
  },
  steps:[
   ['Name the test','B2 contains a score. We want Yes for a score of at least 10. Write B2>=10 to include 10 itself.'],
   ['Write the two outcomes','Type =IF(B2>=10,"Yes","No") in C2. The first text is for a true test. The second is for a false test. Put both texts in double quotes.'],
   ['Test below the target','Set B2 to 9. The test is false, so C2 shows No. Change the score without retyping the formula.'],
   ['Test the boundary','Try 10, then 11. Both give Yes. Using > instead of >= would reject 10.']
  ],
  make(n){
   const r=Math.floor(n/3),target=r===0?10:6+(r*7)%17,score=target+[-1,0,1][r%3];
   const formula=conditional(target),result=decision(score,target);
   if(n%3===0)return {
    q:'Write an IF formula in C2. Return "Yes" if the score in B2 is at least '+target+' and "No" otherwise. Use >=.',
    answer:0,hint:'Test B2 first. Follow the test with the two quoted answers, true first and false second.',
    why:'The test includes '+target+'. With '+score+' in B2, C2 shows '+result+'.',
    formula,cells:{B2:score},dest:'C2',headers:{B1:'Score',C1:'Ready?'},fn:'IF'
   };
   if(n%3===1){
    const value=target+[0,1,-1][r%3],yes=value>=target;
    return choice('B2 holds '+value+'. What does '+formula+' show?',
     [yes?'Yes':'No',yes?'No':'Yes',String(value)],'Decide whether the score reaches the target. Read the two outcomes in order.',
     value+' is '+(value===target?'equal to':yes?'above':'below')+' '+target+'. The test is '+(yes?'true, so use Yes.':'false, so use No.'),
     value===target?'The equals sign includes the target.':'Read the true result first and the false result second.','The score is the input. IF returns one of the quoted texts.');
   }
   return {q:'B2 contains a whole number. What is the smallest score that makes '+formula+' return Yes?',
    answer:target,hint:'The two symbols >= mean greater than or equal to.',
    why:'The score '+target+' itself passes. The previous whole number, '+(target-1)+', falls below the target.'};
  },
  apply:'In C2, use IF to show "Yes" when B2 is at least 10 and "No" otherwise. Try 9, 10 and 11. Explain what happens at 10.',
  criteria:['My formula checks B2.','I tested 9, 10 and 11.','I explained why 10 gives Yes.']
 });

 const codes=['P1','P2','P3','P4'],prices=[3,9,6,4],keys=['P2','P1','P3','P4','P5'];
 const lookup=end=>'=VLOOKUP(D2,A2:B'+end+',2,FALSE)';
 function records(values,key){
  const cells={};
  codes.forEach((code,i)=>{cells['A'+(i+2)]=code;cells['B'+(i+2)]=values[i];});
  cells.D2=key;
  return cells;
 }
 studioPacks.push({
  id:'ict-lookup',subject:'ict',title:'Find a price with VLOOKUP',
  goal:'Look up a code in the first column and return its price from the same row.',
  controls:[{label:'Code in D2',choices:keys},{label:'Search range',choices:['A2:B5','A2:B4']}],
  model([i,short]){
   const key=keys[i],end=5-short,index=codes.slice(0,end-1).indexOf(key);
   const found=index>=0,price=found?prices[index]:'#N/A';
   const headers=text(77,59,'A · Code',white,16)+text(163,59,'B · Price',white,16);
   const rows=codes.map((code,j)=>{
    const y=70+j*34,active=j===index,inside=j+2<=end;
    const fill=active?gold:inside?pale:sea,fg=inside?ink:white;
    return text(16,y+22,j+2,white,16)+rect(33,y,86,32,fill)+text(76,y+22,code,fg)+
     rect(121,y,86,32,fill)+text(164,y+22,prices[j],fg);
   }).join('');
   const result=text(307,64,'D2 · Find',white,16)+rect(245,73,124,42,mint,6)+text(307,101,key,ink,20)+
    text(307,146,'E2 · Price',white,16)+rect(245,155,124,42,gold,6)+text(307,183,price,ink,20);
   const body=text(200,26,lookup(end),mint,17)+headers+rows+result+
    text(200,232,found?'A'+(index+2)+' matches. Read B'+(index+2)+'.':'No exact match in A2:A'+end,gold,16);
   const explanation=found?'D2 contains '+key+'. It matches A'+(index+2)+'. E2 returns the price '+price+' from B'+(index+2)+'.':
    key==='P4'?'P4 is in row 5, outside the selected range. Restore A2:B5 to include it.':'P5 is missing. #N/A means there is no exact match. It is different from a price of zero.';
   return svg(250,body,lookup(end)+'. '+explanation+' '+codes.map((c,j)=>c+' costs '+prices[j]).join(', ')+'.');
  },
  steps:[
   ['Choose a code','Put P2 in D2. The codes P1, P2, P3 and P4 are in A2:A5. The prices 3, 9, 6 and 4 are in B2:B5.'],
   ['Choose the table','Select A2:B5. VLOOKUP searches the first column of this range. The price is in the second column, so its index is 2.'],
   ['Require an exact match','In E2 type =VLOOKUP(D2,A2:B5,2,FALSE). FALSE asks for the exact code. P2 matches A3, so E2 returns 9 from B3.'],
   ['Check a different key','Change D2 to P4. E2 now shows 4. If the range ended in row 4, it would miss P4 in row 5 and return #N/A.']
  ],
  make(n){
   const r=Math.floor(n/3),i=(r+1)%4,key=codes[i];
   const values=prices.map(p=>p*(1+r%3)+(r*7)%17),formula=lookup(5);
   if(n%3===0)return {
    q:'D2 holds '+key+'. Write a VLOOKUP formula in E2 to find the code in A2:B5 and return its price. Use D2 and an exact match.',
    answer:values[i],hint:'Start with the cell containing the code. Count columns from the left of A2:B5. Use FALSE for an exact match.',
    why:key+' matches A'+(i+2)+'. The price in B'+(i+2)+' is '+values[i]+'. Index 2 returns the second column.',
    formula,cells:records(values,key),dest:'E2',headers:{A1:'Code',B1:'Price',D1:'Find',E1:'Result'},fn:'VLOOKUP'
   };
   if(n%3===1){
    const j=(i+1)%4;
    return {q:'A2:A5 contains P1, P2, P3, P4 in order. B2:B5 contains '+values.join(', ')+'. D2 holds '+codes[j]+'. What price does '+formula+' return?',
     answer:values[j],hint:'Find the matching code in column A. Stay on that row and read column B.',
     why:codes[j]+' is in A'+(j+2)+', so the formula reads B'+(j+2)+' and returns '+values[j]+'.'};
   }
   if(r%2===0){
    const missing='P'+(5+r%19);
    return choice('A2:A5 contains only P1 to P4. D2 holds '+missing+'. What does '+formula+' return?',
     ['#N/A','0','The price of P4'],'FALSE requires the entire code to match.',
     missing+' has no matching row. #N/A reports that the value was not found.',
     'Zero could be a real price. A missing code has no price to read.','An exact match cannot use a nearby row.');
   }
   const end=5+r%7;
   return choice('The range A2:B'+end+' has codes in A and prices in B. Which formula returns the price for the exact code in D2?',
    [lookup(end),'=VLOOKUP(D2,A2:B'+end+',1,FALSE)','=VLOOKUP(D2,A2:B'+end+',2,TRUE)'],
    'Which column holds prices? Which setting requires an exact code?',
    'The prices are in column 2 of the range. FALSE requires an exact match.',
    'Index 1 returns a code. Prices are in the next column.','TRUE asks for an approximate match.');
  },
  apply:'Use VLOOKUP in E2 to return a price from A2:B5. Change D2 from P2 to P4. Compare the two prices and explain which rows supplied them.',
  criteria:['I used D2 as the search key.','I asked for an exact match.','I checked and compared the prices for two codes.']
 });
})();
