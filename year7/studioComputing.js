// Turtle Bay media team. Only fictional records and pre-set choices are used.
// Spreadsheet examples compute from the same cells shown in the visual model.
;(()=>{
 const ink='#132e41', sea='#10655f', marine='#276685', cloud='#e8f4f7', mint='#b5ead4', gold='#ffce76', coral='#ffa88c', white='#ffffff';
 const xml=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const path=(d,c,stroke='none',width=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const text=(x,y,t,c=ink,s=16,a='middle')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="${a}" fill="${c}">${xml(t)}</text>`;
 const group=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
 const view=(body,caption,h=210)=>`<svg aria-hidden="true" viewBox="0 0 400 ${h}" width="100%" style="display:block;border-radius:13px">${rect(0,0,400,h,ink)}${body}</svg><p style="margin-top:.65rem">${xml(caption)}</p>`;
 const loop=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const task=(q,options,hint,why,...errors)=>({q,options,answer:0,hint,why,...(errors.length===options.length-1?{wrong:['',...errors]}:{})});
 const studio=data=>studioPacks.push({subject:'ict',...data});
 const packs=['Reef talk','Field notes','Bird count'],folders=['Slides','Reports','Data'],files=['Reef-talk-v2','Field-notes-v2','Bird-count-v2'];
 const access=['Private','Team can edit','Anyone can edit'];
 const folderIcon=(x,y,active)=>group(x,y,path('M0 0V-9H17L24 -2H48V28H0Z',active?gold:'#88b2ca')+path('M0 3H52L48 28H0Z',active?'#ffdf9b':'#c3d9e7'));
 studio({
  id:'ict-files',title:'Rescue the team files',goal:'Organise project files and decide who can change them.',
  controls:[{label:'Work in progress',choices:packs},{label:'Save inside',choices:folders},{label:'Sharing',choices:access}],
  model([f,k,a]){
   const destination=f===k,who=['Only you can edit. The team still needs access.','The named team can edit together.','Anyone could change the work. Restrict access to the team.'][a];
   const nodes=folders.map((s,i)=>group(i*130,0,folderIcon(46,54,k===i)+text(70,102,s,k===i?gold:white))).join('');
   const open=a===2;
   return view(text(200,22,'Turtle Bay  /  Media team',white)+nodes+
    path('M'+(70+k*130)+' 109v7H200v8','none',gold,3)+rect(12,124,376,71,cloud,11)+
    rect(25,135,37,46,[marine,sea,ink][f],4)+text(43,165,['▶','¶','#'][f],white,21)+
    text(74,151,files[f],ink,17,'start')+text(74,178,access[a],sea,15,'start')+
    loop([1,3,5][a],j=>group(356-j*24,159,dot(0,-6,6,open?'#a73721':sea)+path('M-10 13Q-9 -3 0 3Q9 -3 10 13Z',open?'#a73721':sea))),
    'Your team needs to edit this draft. '+files[f]+' is in '+folders[k]+'. '+(destination?'It matches the file type. ':'Try the '+folders[f]+' folder. ')+who);
  },
  steps:[
   ['Plan a folder tree','Draw a bubble for the project. Connect it to Slides, Reports and Data. A table of bird counts belongs in Data.'],
   ['Give each file a job','Save the table as Bird-count-v1. Before changing the layout, duplicate it as Bird-count-v2. Keep the earlier copy.'],
   ['Check access','Suppose two teammates will enter data. Give them edit access. Give someone who only needs to read it view access.'],
   ['Submit safely','Open the latest file, check the audience and attach it to the correct assignment. Confirm submission and sign out of a shared device.']
  ],
  make(n){
   const i=n%3,title=packs[i],kind=['slide deck','written report','spreadsheet'][i],name=files[i].slice(0,-1),v=Math.floor(n/21)%8+1;
   switch(Math.floor(n/3)%7){
    case 0:return task('Where would the team look for the '+title+' '+kind+'?',[folders[i],folders[(i+1)%3],folders[(i+2)%3]],'Decide what kind of file you have.','The team files a '+kind+' in '+folders[i]+'.');
    case 1:return task('You have '+name+v+'. Which name shows the next version of this same file?',[name+(v+1),name+v,files[(i+1)%3].slice(0,-1)+(v+1)],'Keep the project name and advance the version number.','The next version is '+name+(v+1)+'. The previous version can stay intact.','This reuses the current version number.','This changes the project name.');
    case 2:return task('A visitor needs to read the '+title+' file. What is the least access that works?',['Give the visitor view access','Give the visitor edit access','Keep it private'],'What does this visitor actually need to do?','View access lets the visitor read the file and protects the shared original.','Editing allows extra changes.','A private file is inaccessible to the visitor.');
    case 3:return task('A stranger asks for a class access code while you work on '+title+'. What should you do?',['Keep it private and tell a trusted adult','Send it directly','Post it to the team chat'],'Think about who is authorised to join.','A class code can open a restricted space. Ask a trusted adult for help without passing it on.');
    case 4:return task('Your teammate receives repeated hurtful comments on '+title+'. Which action helps?',['Support them and report it privately','Forward the comments around','Reply with insults'],'Look for a response that protects your teammate.','Offer support, keep evidence privately if safe, and involve a trusted adult. Avoid spreading the messages.');
    case 5:return task('The '+title+' file is saved on a shared laptop. What should happen before you leave?',['Check it has synced and sign out','Close the lid only','Delete the shared file'],'Consider both file safety and account privacy.','Check the work is saved and sign out so the next person cannot use your account.');
    default:return task('You need to try a new layout for '+title+' and keep the old one. Which action works?',['Duplicate it and name the copy','Rename the original only','Start by deleting the original'],'How many versions should remain?','A duplicate gives you a second version to change. Renaming only changes the name.');
   }
  },
  apply:'Sketch a folder tree for a class exhibition. Add a team slide deck, a private reflection and a results table. Label who should have access.',
  criteria:['Each file has a clear home and a version number.','Team members can edit their shared work.','Private notes stay private.']
 });

 const formats=['Slide','Poster','Report'],headings=['Generic','Specific'],details=['No details','Event details','Source credit'];
 const deckTitle=['News','Reef rescue'];
 const reef=group(0,0,rect(0,0,110,82,'#81dacf',8)+path('M0 32Q18 24 53 32T110 32V82H0Z',marine)+dot(80,17,10,'#ffdd81')+path('M5 72Q52 63 110 71V82H0Z','#f8cd81')+path('M27 72V46M27 58L17 53V48M28 63L38 55V48','none',coral,6)+path('M57 46Q72 27 89 46Q72 64 57 46L46 56V36Z',gold)+dot(80,43,2,ink));
 studio({
  id:'ict-design',title:'Make the message clear',goal:'Plan a slide, poster or report and explain your design choices.',
  controls:[{label:'Format',choices:formats},{label:'Heading',choices:headings},{label:'Supporting line',choices:details}],
  model([f,h,d]){
   const line=['','Friday · Hall 2','Art by Reef Club'][d],title=deckTitle[h];
   const body=[
    rect(18,14,364,180,white,8)+rect(18,14,364,10,sea)+text(40,58,title,ink,26,'start')+text(40,96,'Count reef fish',sea,17,'start')+text(40,122,'with our team.',ink,17,'start')+group(252,67,reef)+text(40,174,line,ink,16,'start'),
    rect(101,7,198,198,mint,7)+text(200,39,title,ink,25)+group(145,50,reef)+text(200,158,'Join the count',ink,20)+text(200,186,line,ink,16),
    rect(33,9,334,192,white,5)+text(50,33,'Field report',sea,15,'start')+rect(50,42,300,2,marine)+text(50,73,title,ink,23,'start')+text(50,103,'We counted fish',ink,16,'start')+text(50,124,'at two reef sites.',ink,16,'start')+group(231,75,reef)+rect(50,166,300,2,marine)+text(50,189,line,sea,15,'start')+text(345,189,'1',ink,15,'end')
   ];
   return view(body[f],formats[f]+' heading “'+title+'”. '+(h?'The topic is clear. ':'Name the topic so readers know what to expect. ')+(line?'Supporting line “'+line+'”. ':'The supporting line is blank. ')+['Give one idea per slide and explain it aloud.','A visitor needs to know when and where to join.','The header names the report. The footer gives the page number.'][f]);
  },
  steps:[
   ['Start with a reader','A visitor wants to join the fish count. A poster must make sense without a speaker. A slide can rely on your spoken explanation.'],
   ['Make a planning map','Put “Reef rescue” in the middle. Link it to three bubbles for the activity, the place and the time.'],
   ['Set the reading order','Use a large heading, an image that shows the activity and the line “Friday · Hall 2”. Use dark text on a light background.'],
   ['Review the work','Read it from a distance. Credit any artwork you have permission to use. In a report, use a header for the title and a footer for page numbers.']
  ],
  make(n){
   const events=['Turtle count','Reef rescue','Kayak club','Rock hunt','Desert walk','Robot show'],e=events[Math.floor(n/8)%events.length];
   const jobs=[
    ['Which heading helps people find the '+e+' invitation?',[e+' · Join us','Welcome','Our project'],'Imagine seeing only the heading.','Use the event name so a visitor immediately knows the topic.'],
    ['Your '+e+' poster gives the date and time but no place. Which addition helps most?',['Meeting point · Hall 2','A second title','A decorative border'],'Could a new visitor find you?','A meeting point tells readers where to go.'],
    ['Which colour choice makes the '+e+' heading easiest to read?',['Dark navy on white','Pale grey on white','Dark navy on black'],'Compare light and dark tones.','A dark foreground against a light background gives strong contrast.'],
    ['A '+e+' report needs the page number at the bottom of every page. Which feature helps?',['Page number in the footer','Image in the header','Larger line spacing'],'Which area repeats at the bottom?','The footer repeats at the bottom. Automatic page numbering keeps the numbers in order.'],
    ['Your '+e+' slide has a full page of text. How could you help a listening audience?',['Keep one idea and speak the details','Shrink the letters','Add more paragraphs'],'Think about reading while listening.','Keep a short point on screen. Put extra explanation in the speaker notes.'],
    ['You find a picture for '+e+' online. What should you check before using it?',['Permission and how to credit it','Only the colour','Only the download speed'],'Seeing an image and having permission to reuse it are different.','Check the licence or ask permission, then credit the creator as required.'],
    ['Which reflection on the '+e+' poster gives a specific way to improve it?',['The date is hard to read. I will enlarge it.','It was fine.','It was difficult.'],'Find an observation followed by an action.','A useful review identifies a problem and explains a change you can test.'],
    ['Which tool best organises days and lesson times for the '+e+' timetable?',['A table with headings','A single long sentence','A background image'],'How can readers follow a day down a column?','A table lines up days and times. Row and column headings explain what the entries mean.']
   ];return task(...jobs[n%jobs.length]);
  },
  apply:'Sketch a slide and a poster inviting pupils to one activity. Cover the main heading and ask whether the remaining image and words still explain the event.',
  criteria:['The heading names the activity.','A reader can see the details clearly.','The poster works without a speaker.','I can name one improvement and explain why it helps.']
 });

 // Reusable miniature worksheet with visible column and row headings.
 const cols=['A','B','C','D'];
 function sheet(rows,select,top=45){
  const w=352/rows[0].length,h=30;
  return group(10,top,rows[0].map((_,x)=>rect(28+x*w,0,w-1,h-1,sea)+text(28+(x+.5)*w,20,cols[x],white)).join('')+
   rows.map((row,y)=>group(0,(y+1)*h,rect(0,0,27,h-1,sea)+text(13,20,y+1,white)+row.map((t,x)=>{
    const c=select(x,y);
    return rect(28+x*w,0,w-1,h-1,c||(y?white:cloud))+text(28+(x+.5)*w,20,t,ink,15);
   }).join(''))).join(''));
 }
 const labels=['Zone','Mon','Tue','Wed'],sites=['Pier','Pool','Reef'];
 const table=[[...labels],...sites.map((s,i)=>[s,4+3*i,5+3*i,6+3*i])];
 studio({
  id:'ict-cells',title:'Find the missing reading',goal:'Locate a cell and tell text labels apart from numbers.',
  controls:[{label:'Column',choices:cols},{label:'Row',choices:['1','2','3','4']}],
  model([x,y]){
   const t=table[y][x],key=cols[x]+(y+1),kind=typeof t==='number'?'Number':'Text label';
   return view(text(200,26,'Fish counts   /   '+key+'   /   '+kind,white,17)+sheet(table,(j,k)=>j===x&&k===y?gold:j===x||k===y?mint:null,40),
    'The active cell '+key+' is in column '+cols[x]+', row '+(y+1)+'. '+(typeof t==='number'?sites[y-1]+' on '+labels[x]+' had '+t+' fish.':'“'+t+'” is a text label.')+(key==='C3'?' You found the pool reading for Tuesday.':' Try finding the pool count for Tuesday.'));
  },
  steps:[
   ['Read the headings','A workbook can hold several worksheets. In the fish count sheet, days run across row 1 and zones down column A.'],
   ['Follow the column','Tuesday is under C. Keep your finger in that column.'],
   ['Find the row','Pool sits in row 3. Move across until you reach C.'],
   ['Write the reference','Column first, then row. C3 holds 8. C1 holds the text label Tue.']
  ],
  make(n){
   const x=(n%4)+1,y=2+(Math.floor(n/4)%8),c=String.fromCharCode(65+x),ref=c+y,other=c+(y+1),day=['Mon','Tue','Wed','Thu'][x-1],zone=['Pier','Pool','Reef','Beach','Inlet','Cove','Jetty','Port'][y-2];
   if(n%3===0)return task('In a new fish survey, '+day+' is in column '+c+' and '+zone+' is in row '+y+'. Which cell holds the count?',[ref,y+c,other],'Follow a letter down and a number across.','Column '+c+' crosses row '+y+' at '+ref+'.','Place the letter before the row number.','This is one row too low.');
   if(n%3===1)return task('Cell '+ref+' is active. Where is the cell immediately below it?',[other,String.fromCharCode(66+x)+y,c+(y-1)],'Move down one square. Which heading stays the same?','Keep column '+c+' and add one to row '+y+'. You reach '+other+'.','That moves right.','That moves up.');
   return task('In a new survey, A'+y+' contains “'+zone+'”, '+c+'1 contains “'+day+'”, and '+ref+' contains '+(n%29+5)+'. Which cell contains a number?',[ref,'A'+y,c+'1'],'Look for a measured value rather than a heading.','The count in '+ref+' is numeric. The zone and day are labels.','This cell names a zone.','This cell names a day.');
  },
  apply:'Draw a worksheet of your own. Use day labels across the top and places down the left. Mark a mystery cell with a star. Write a clue that lets someone find it.',
  criteria:['The sheet has column letters and row numbers.','The clue names the day and place.','The answer gives the letter before the number.']
 });

 const left=[4,8,12],right=[1,2,4],ops=['+','-','*','/','^'],opNames=['add','subtract','multiply','divide','raise to a power'];
 const maths=(a,b,k)=>[a+b,a-b,a*b,a/b,a**b][k];
 const calculation=(a,b,k)=>a+[' + ',' − ',' × ',' ÷ ',' raised to the power '][k]+b+' = '+maths(a,b,k);
 studio({
  id:'ict-formulas',title:'Run a formula machine',goal:'Predict how a formula changes when you edit an input or copy a row.',
  controls:[{label:'Input B2',choices:left.map(String)},{label:'Operator',choices:ops},{label:'Input C2',choices:right.map(String)},{label:'Display',choices:['Results','Formulas']}],
  model([x,y,z,f]){
   const a=left[x],b=right[z],code=r=>'=B'+r+ops[y]+'C'+r;
   const rows=[['Test','Input 1','Input 2','Result'],['Original',a,b,f?code(2):maths(a,b,y)],['Copy',4,2,f?code(3):maths(4,2,y)]];
   return view(text(200,27,'D2    '+code(2)+'    →    '+maths(a,b,y),gold,19)+sheet(rows,(j,k)=>k&&j===3?gold:k&&j?mint:null,40)+
    text(200,189,code(3)+'    →    '+calculation(4,2,y),white,15),'In D2, '+calculation(a,b,y)+'. Copying down one row changes the references to B3 and C3. Edit B2 and watch which result changes. Switch the display to compare the formulas.');
  },
  steps:[
   ['Set up a model','The media team packs 8 cameras in each of 2 crates. Put 8 in B2 and 2 in C2. Use a heading and border to separate labels from inputs.'],
   ['Choose the operation','In D2 type =B2*C2. The equals sign starts a formula. The star means multiply. You get 8 × 2 = 16 cameras.'],
   ['Ask “what if?”','Change C2 to 4. The references stay the same. The formula recalculates and shows 32 cameras. A typed number 16 would stay fixed.'],
   ['Inspect a copy','Copy D2 down into D3. Relative references move too, so you get =B3*C3. The display can reveal the formulas or their results.'],
   ['Fix one location','To keep a cost in B2 fixed, write =$B$2*C2. When copied down, it becomes =$B$2*C3. The dollar signs lock column B and row 2.']
  ],
  make(n){
   const k=n%5,op=ops[k],r=n%9+2,b=2+Math.floor(n/5)%3,a=k===4?2+n%4:b*(n%12+3),formula='=B'+r+op+'C'+r;
   const mode=Math.floor(n/5)%4;
   if(mode===1){
    const prompt=['add B@ and C@','subtract C@ from B@','multiply B@ by C@','divide B@ by C@','raise B@ to the power C@'][k].replaceAll('@',r);
    return task('Which formula will '+prompt+'?',[formula,formula.slice(1),'=B'+r+ops[(k+1)%5]+'C'+r],'Check the first character and the operation.',formula+' starts with = and uses '+op+' to '+opNames[k]+'.','A spreadsheet formula needs the starting = sign.','This operator means '+opNames[(k+1)%5]+'.');
   }
   if(mode===2){
    const lock=r%2===0,ref=lock?'$B$'+r:'B'+r,start='='+ref+op+'C'+r,end='='+(lock?ref:'B'+(r+1))+op+'C'+(r+1);
    return task('Copy '+start+' from D'+r+' down one row. Which formula appears?',[end,start,'=B'+(r+1)+op+'C'+r],'Move each unfixed row down by one. A dollar sign locks the part after it.',(lock?'The fixed reference stays at B'+r+'. ':'Both references move down one row. ')+'The new formula is '+end+'.','At least C'+r+' must move down.','The second reference also needs to move.');
   }
   const changed=mode===3?a+(k===3?b:1):a;
   const input=mode===3?'B'+r+' changes from '+a+' to '+changed+'. ':'B'+r+' contains '+a+'. ';
   return {q:input+'C'+r+' contains '+b+'. What number does '+formula+' show?',answer:maths(changed,b,k),hint:'Use the current cell values. The '+op+' symbol means '+opNames[k]+'.',why:'Replace the references with their values. '+calculation(changed,b,k)+'.'};
  },
  apply:'Build a two-row model for boxes of art supplies. Label quantity, packs and total. Predict what happens if one quantity doubles, then change the cell and compare.',
  criteria:['My formula starts with = and uses cell references.','I checked the copied formula in the second row.','I can explain which total changed.']
 });

 const aggregateNames=['SUM','MIN','MAX','AVERAGE'];
 const aggregate=(arr,i)=>{
  const sum=arr.reduce((a,b)=>a+b,0);
  return [sum,Math.min(...arr),Math.max(...arr),sum/arr.length][i];
 };
 const reasons=(arr,i)=>{
  const total=aggregate(arr,0),list=arr.join(' + '),avg=aggregate(arr,3);
  return [list+' = '+total+'.','The smallest value is '+Math.min(...arr)+'.','The largest value is '+Math.max(...arr)+'.',list+' = '+total+'. Divide by '+arr.length+' readings. '+total+' ÷ '+arr.length+' = '+avg+'.'][i];
 };
 studio({
  id:'ict-functions',title:'Chart the returning turtles',goal:'Select a range, calculate a summary and check it against a chart.',
  controls:[{label:'Last count in B5',choices:['0','4','8','12']},{label:'Include',choices:['B2 to B5','B2 to B4']},{label:'Function',choices:aggregateNames}],
  model([x,skip,f]){
   const arr=[3,9,6,4*x],data=arr.slice(0,4-skip),formula='='+aggregateNames[f]+'(B2:B'+(5-skip)+')';
   const bars=arr.map((d,j)=>{
    const y=171-8*d,c=j===3&&skip?coral:mint;
    return rect(96+j*76,y,44,8*d,c,3)+text(118+j*76,y-6,j===3&&skip?'out':d,c,15)+text(118+j*76,193,'B'+(j+2),white,15);
   }).join('');
   return view(text(200,25,formula+'   =   '+aggregate(data,f),gold,18)+text(200,47,'Turtles counted on four evenings',white,15)+
    loop(4,j=>text(47,176-j*32,4*j,white,14)+path('M66 '+(171-j*32)+'H384','none','#507385'))+bars,
    'Counts in B2, B3, B4 and B5 are '+arr.join(', ')+'. '+(skip?'B5 is outside this formula. ':'All four counts are included. ') +reasons(data,f)+' Try adding or removing a zero. What changes?');
  },
  steps:[
   ['Choose the range','Put an evening label in column A and a turtle count in column B. Use 3, 9, 6 and 0. B2:B5 includes both ends and all the cells between.'],
   ['Get the total','Use =SUM(B2:B5). The total count is 3 + 9 + 6 + 0 = 18. MIN finds 0 and MAX finds 9.'],
   ['Check the mean','Use =AVERAGE(B2:B5). The mean is 18 ÷ 4 = 4.5. A recorded zero still counts as an observation.'],
   ['Check a claim','Shorten the range to B2:B4. The mean rises to 6. Drawing a column chart from zero helps you see the size of each count.']
  ],
  make(n){
   const f=n%4,arr=[n%7+2,n%5+7,n%4+4,Math.floor(n/4)%6],r=2+n%6,range='B'+r+':B'+(r+3);
   if(Math.floor(n/4)%3===1){
    const ask=['total','smallest reading','largest reading','mean'][f],fn=(i,offset=0)=>'='+aggregateNames[i]+'(B'+r+':B'+(r+3-offset)+')';
    return task('Which formula gives the '+ask+' across all four cells '+range+'?',[fn(f),fn((f+2)%4),fn(f,1)],'Check the function name and the two ends of the range.',aggregateNames[f]+' calculates the '+ask+'. Use '+range+' to include all four cells.','This function calculates a different summary.','That range leaves out the last reading.');
   }
   const data=arr.join(', ');
   if(Math.floor(n/4)%3===2&&f===2)return task('A column chart compares '+data+' turtles at four beaches. Why start the scale at zero?',['Bar lengths represent the counts fairly','It removes the highest count','It changes the average'],'What does each bar length show?','The length from zero represents the full count. A cut-off scale can exaggerate differences.','A zero baseline keeps all four counts.','The same counts have the same mean.');
   return {q:'Cells '+range+' contain '+data+' in order. What does ='+aggregateNames[f]+'('+range+') return?',answer:aggregate(arr,f),hint:['Add all the values.','Find the lowest reading.','Find the highest reading.','Find the sum and divide by the number of readings, including any zeros.'][f],why:reasons(arr,f)};
  },
  apply:'Make a four-day count chart for an imaginary animal survey. Include a real zero. Compare the total and mean with and without that observation.',
  criteria:['The chart has a title, labelled categories and a scale from zero.','My formula includes all four observations.','I can explain why the mean changed.']
 });

 const ids=['R1','R2','R3','R4'],charge=[30,60,90],levels=[20,60,80];
 const match=(key,arr)=>arr.find(row=>row[0]===key);
 studio({
  id:'ict-lookup',title:'Dispatch a reef rover',goal:'Use an exact lookup and an IF test to decide whether a rover can launch.',
  controls:[{label:'Rover ID in D2',choices:ids},{label:'Battery in B3',choices:charge.map(c=>c+'%')},{label:'Minimum charge',choices:levels.map(c=>c+'%')}],
  model([i,b,l]){
   const key=ids[i],rows=[['R1',20],['R2',charge[b]],['R3',80]],record=match(key,rows),limit=levels[l],level=record?.[1];
   const result=record?(level>=limit?'Launch':'Charge'):'No match';
   const machine=group(283,104,rect(-40,-20,72,49,mint,16)+dot(30,2,21,marine)+dot(30,2,14,ink)+dot(25,-3,5,white)+
    path('M-38 -7L-59 -20V23L-38 9Z',gold)+rect(-16,-36,5,19,white)+dot(-14,-37,6,record?gold:coral)+rect(-27,28,46,6,marine,3));
   return view(text(200,24,'D2 = '+key+'    /    Minimum '+limit+'%',white,16)+
    ['ID','Battery'].map((t,j)=>rect(12+83*j,39,82,29,marine)+text(53+83*j,59,t,white,15)).join('')+
    rows.map((r,y)=>r.map((a,j)=>rect(12+83*j,69+y*30,82,29,key===r[0]?gold:white)+text(53+83*j,89+y*30,j?a+'%':a)).join('')).join('')+
    machine+text(287,155,result,record?mint:coral,16)+text(200,192,'=VLOOKUP(D2,A2:B4,2,FALSE)',white,16),
    (record?key+' matches row '+(i+2)+'. E2 gets '+level+'%. '+level+'% '+(level>=limit?'≥':'<')+' '+limit+'%, so the result is '+result+'.':'R4 has no row. An exact lookup returns #N/A. Check the ID before deciding.')+' Columns A and B hold IDs and charges. The first row is the header.');
  },
  steps:[
   ['Choose a key','A rover ID is a key that identifies one row. Set D2 to R2. Keep the battery in B3 at 60%.'],
   ['Find the reading','In E2, use =VLOOKUP(D2,A2:B4,2,FALSE). Find R2 in the first column of the range. Return the second column of the same row. FALSE asks for an exact match.'],
   ['Make a decision','Use =IF(E2>=60%,"Launch","Charge"). The first result applies when the test is true. Equality counts, so 60% gives Launch.'],
   ['Test the edges','Change the battery to 30% and check for Charge. Try R4. No exact match means we have no reading. It does not mean 0%.']
  ],
  make(n){
   const limit=[30,40,50,60,70,80][Math.floor(n/4)%6],delta=[0,-5,5,10][(n+Math.floor(n/8))%4],value=limit+delta,key='R'+(2+n%7),start=2+n%5;
   if(n%4===3)return task('A table contains only R1 and '+key+'. What does an exact VLOOKUP for R9 return?',['#N/A','0%','The last battery reading'],'Look for the whole key in the first column.','Neither key is R9. An exact lookup with FALSE reports a missing match.','A missing row is different from a measured zero.','An exact match cannot select the nearest row.');
   if(n%4===2)return task('IDs are in A'+start+':A'+(start+3)+' and battery values in column B. Which formula looks up D2 exactly and returns the battery?',['=VLOOKUP(D2,A'+start+':B'+(start+3)+',2,FALSE)','=VLOOKUP(D2,A'+start+':B'+(start+3)+',1,FALSE)','=VLOOKUP(D2,A'+start+':B'+(start+3)+',2,TRUE)'],'Count columns from the left within the range. Which setting requires an exact match?','Column B is second in this range. FALSE requires an exact match.','Index 1 returns the ID.','TRUE asks for approximate matching.');
   const test=n%8<4?'>=':'>',launch=test==='>='?value>=limit:value>limit;
   return task('The lookup for '+key+' gives E2 = '+value+'%. What does =IF(E2'+test+limit+'%,"Launch","Charge") show?',[launch?'Launch':'Charge',launch?'Charge':'Launch','#N/A'],'Read the comparison sign carefully. The first result is for true.',value+'% '+test+' '+limit+'% is '+(launch?'true, so use the first result, Launch.':'false, so use the second result, Charge.'),'The sign > excludes equality. The sign >= includes it.','A matching battery value was found.');
  },
  apply:'Create a table of three model rovers. Set one battery below your threshold, one exactly at it and one above. Predict the decisions and test an unknown ID.',
  criteria:['Each rover has a unique ID in the first column.','The exact lookup returns the matching charge.','I tested equality and a missing ID separately.']
 });
})();
