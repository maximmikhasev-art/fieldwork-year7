// Workbook lessons and two independent digital-literacy extensions.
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
  id:'ict-files',title:'Files, folders and versions',goal:'Organise project files and decide who can change them.',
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
   ['Check the version','Use a short file name with a version number. Open the new version to check it before you edit.']
  ],
  make(n){
   const i=n%3,title=packs[i],kind=['slide deck','written report','spreadsheet'][i],name=files[i].slice(0,-1),v=Math.floor(n/21)%8+1;
   switch(Math.floor(n/3)%7){
    case 0:return task('Where would the team look for the '+title+' '+kind+'?',[folders[i],folders[(i+1)%3],folders[(i+2)%3]],'Decide what kind of file you have.','The team files a '+kind+' in '+folders[i]+'.');
    case 1:return task('You have '+name+v+'. Which name shows the next version of this same file?',[name+(v+1),name+v,files[(i+1)%3].slice(0,-1)+(v+1)],'Keep the project name and advance the version number.','The next version is '+name+(v+1)+'. The previous version can stay intact.','This reuses the current version number.','This changes the project name.');
    case 2:return task('A visitor needs to read the '+title+' file. What is the least access that works?',['Give the visitor view access','Give the visitor edit access','Keep it private'],'What does this visitor actually need to do?','View access lets the visitor read the file and protects the shared original.','Editing allows extra changes.','A private file is inaccessible to the visitor.');
    case 3:return task('The '+title+' '+kind+' is missing. Which file type would you look for first?',[['.pptx','.docx','.xlsx'][i],['.docx','.xlsx','.pptx'][i],['.xlsx','.pptx','.docx'][i]],'Match the file ending to the kind of work.','The standard Microsoft Office file ending for a '+kind+' is '+['.pptx','.docx','.xlsx'][i]+'.');
    case 4:return task('How can a teammate find an older version of '+title+' among many files?',['Search by project name and check the version','Open every image','Change the folder colour'],'Look for the part shared by all versions.','Search for the common part of the name, then check the version number.');
    case 5:return task('Move a '+title+' draft to another folder. How many copies of the draft should you have afterwards?',['One','Two','None'],'Think about what moving a file does.','A move changes the location of the file. Copying it makes a second file.');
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
  id:'ict-cells',title:'Cells, rows and columns',goal:'Locate a cell and tell text labels apart from numbers.',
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

 // Both the model and the independent worksheet use the same coordinates.
 const signs=['+','-','*','/','^'],labelsOp=['Add','Subtract','Multiply','Divide','Power'];
 const calculations=['add the two numbers','subtract the second number from the first','multiply the two numbers','divide the first number by the second','raise the first number to the power of the second'];
 studio({
  id:'ict-formulas',title:'Write a formula',goal:'Use cell references to add, subtract, multiply, divide and raise a number to a power.',
  controls:[{label:'Operation',choices:labelsOp},{label:'Inputs',choices:['12 and 3','Try new numbers']}],
  model([i,k]){
   const a=k?[57,544,229,941,2][i]:12,b=k?[143,34,7,50,5][i]:3,y=2+i*2;
   const f='=B'+y+signs[i]+'C'+y,res=[a+b,a-b,a*b,a/b,a**b][i];
   return view(text(200,28,'D'+y+'     '+f,gold,22)+sheet([['Operation','Input 1','Input 2','Answer'],[labelsOp[i],a,b,res]],(x,r)=>r?x===3?gold:x?mint:null:null,47).replace('>2</text>','>'+y+'</text>')+text(200,178,a+' '+signs[i]+' '+b+' = '+res,white,20),
    'In D'+y+', '+f+' gives '+res+'. '+(k?'The formula has stayed the same.':'Change the inputs to see the result recalculate.'));
  },
  steps:[
   ['Locate the inputs','Look along row 6. B6 holds 12 and C6 holds 3. Select D6, the empty answer cell.'],
   ['Start with =','Type = in D6. The next part tells the spreadsheet which cells to read.'],
   ['Write the multiplication','Type =B6*C6. The keyboard symbol * multiplies the values. Press Enter to get 36. For other rows use + to add, - to subtract and / to divide.'],
   ['Test the formula','Change B6 to 229 and C6 to 7. D6 becomes 1603. Typing 36 directly would leave the old result in place.'],
   ['Inspect the sheet','Duplicate the sheet to keep a separate copy. Choose Show formulas to see =B6*C6 instead of 1603. Switch back to check the values.']
  ],
  make(n){
   const i=[2,0,1,3,4,2,0,3,1,4][n%10],r=2+i*2,x='B'+r,y='C'+r,dest='D'+r;
   const a=n<3?12:i===4?2+n%5:5+(n*7%51),b=n<3?3:2+n%4;
   const cells={[x]:a,[y]:b},op=signs[i],formula='='+x+op+y,answer=[a+b,a-b,a*b,a/b,a**b][i];
   return {q:'In '+dest+', '+calculations[i]+' using '+x+' and '+y+' ('+a+' and '+b+').',answer,cells,formula,dest,op,
    hint:'Start with =. Put '+op+' between the two cell references.',why:formula+' uses '+x+' ('+a+') and '+y+' ('+b+'). The result is '+Number(answer.toFixed(4))+((i===3&&a%b)?' to at most four decimal places.':'.')};
  },
  apply:'Complete the four rows on Basic formulas. Test your work by changing an input. Describe one result that changed.',
  criteria:['Every answer uses the cells in its own row.','I changed an input and checked the result.']
 });

 const functions=['SUM','MAX','MIN','AVERAGE'];
 const namesFn=['total','highest number','lowest number','mean'];
 studio({
  id:'ict-functions',title:'SUM, MAX, MIN and AVERAGE',goal:'Choose a range, compare the results and test what a zero does to the mean.',
  controls:[{label:'Books on Thursday',choices:['0','4','8','12']},{label:'Include',choices:['All four days','First three days']},{label:'Function',choices:functions}],
  model([x,skip,k]){
   const v=[3,9,6,x*4],arr=v.slice(0,4-skip),result=[arr.reduce((a,b)=>a+b),Math.max(...arr),Math.min(...arr),arr.reduce((a,b)=>a+b)/arr.length][k];
   const formula='='+functions[k]+'(B2:B'+(5-skip)+')';
   return view(text(200,31,formula+'  =  '+result,gold,20)+v.map((n,i)=>rect(12+95*i,57,90,107,skip&&i===3?cloud:mint,6)+text(57+95*i,85,'B'+(i+2))+text(57+95*i,116,n,ink,24)+text(57+95*i,149,['Mon','Tue','Wed','Thu'][i])).join('')+text(200,193,'Books borrowed per day',white),'The '+namesFn[k]+' is '+result+'. '+(skip?'B5 lies outside the range.':'All four cells are included.'));
  },
  steps:[
   ['Read the range','B2 to B5 hold the numbers of books borrowed on four days. The colon in B2:B5 includes both ends and every cell in between.'],
   ['Add with SUM','In B6, enter =SUM(B2:B5). The result is 3 + 9 + 6 + 0 = 18.'],
   ['Compare the limits','Use =MAX(B2:B5) for the largest value, 9. Use =MIN(B2:B5) for the smallest, 0.'],
   ['Find the mean','Enter =AVERAGE(B2:B5). There are four values, including zero. The mean is 18 ÷ 4 = 4.5.'],
   ['Test a shorter range','Change B5 to B4 in the formula. Now =AVERAGE(B2:B4) gives 18 ÷ 3 = 6. The total stayed at 18 but the number of days changed.']
  ],
  make(n){
   const k=n%4,fn=functions[k],v=n<4?[3,9,6,0]:[n%9+1,n%8+7,n%5+2,n%7],cells={B2:v[0],B3:v[1],B4:v[2],B5:v[3]};
   const sum=v.reduce((a,b)=>a+b),answer=[sum,Math.max(...v),Math.min(...v),sum/4][k],formula='='+fn+'(B2:B5)';
   return {q:'In B6 use a function to find the '+namesFn[k]+' for all four days ('+v.join(', ')+').',cells,dest:'B6',fn,formula,answer,
    hint:'Choose '+fn+' and put the range from B2 through B5 inside brackets.',why:formula+' gives '+answer+'. '+[v.join(' + ')+' = '+sum+'.','Check which day has the largest count.','A recorded zero counts as a number.',sum+' ÷ 4 = '+answer+'.'][k]};
  },
  apply:'Enter four counts of books borrowed, including one zero. Use all four functions. Explain why the zero affects the mean.',
  criteria:['All four formulas use the full range.','I explained what happens if I leave out zero.']
 });
})();

// Optional transfer task. Copying a formula and duplicating a sheet are different skills.
;(()=>{
 const lock=['B2','$B$2'],units=[2,3,5],fees=[4,6,8];
 studioPacks.push({
  id:'ict-copy',subject:'ict',title:'Copy a formula down',goal:'See which references change when you copy a formula. Keep one price fixed.',
  controls:[{label:'Unit price',choices:fees.map(String)},{label:'Price reference',choices:lock},{label:'Copy D2 to',choices:['D3','D4']}],
  model([p,l,d]){
   const source='='+lock[l]+'*C2',to=d+3,target=sheetMath.shift(source,to-2);
   const values={B2:fees[p],B3:'',B4:'',C2:2,C3:3,C4:5};
   const result=sheetMath.run(target,values,'D'+to);
   const grid=[['','B · Price','C · Units','D · Cost'],...units.map((n,i)=>[i+2,i?'':fees[p],n,i+2===to?result.value:i?'':n*fees[p]])];
   return '<svg aria-hidden="true" viewBox="0 0 390 215"><rect width="390" height="215" rx="12" fill="#123a47"/>'+
    grid.map((row,j)=>row.map((x,k)=>{
     const px=[8,44,151,258][k],w=[32,103,103,123][k];
     return '<rect x="'+px+'" y="'+(10+j*37)+'" width="'+w+'" height="34" rx="3" fill="'+(j+1===to&&k===3?'#ffd083':!j||!k?'#aadfd3':'#fcfffa')+'"/><text x="'+(px+w/2)+'" y="'+(33+j*37)+'" text-anchor="middle" font-weight="bold" font-size="17" fill="#133646">'+x+'</text>';
    }).join('')).join('')+'<text x="195" y="190" font-size="20" text-anchor="middle" fill="white">'+source+' → '+target+'</text></svg><p>D2 contains '+source+'. D'+to+' contains '+target+' and gives '+result.value+'. '+(l?'The price is still in B2. Only the quantity row moved.':'The price moved to blank B'+to+'. Multiplying by an empty cell gives zero. Fix the price in B2.')+'</p>';
  },
  steps:[['Find the constant','Every box has the same price, 4. Put this once in B2. Quantities in C2, C3 and C4 are 2, 3 and 5.'],['Lock the price','Enter =$B$2*C2 in D2. The dollar signs keep column B and row 2 fixed. D2 is 8.'],['Copy down','Copy D2 to D3. The formula becomes =$B$2*C3, giving 12. In D4 it becomes =$B$2*C4, giving 20.'],['Change one input','Set B2 to 6. All three costs update to 12, 18 and 30. A duplicate sheet would be a separate copy of the whole table.']],
  make(n){
   const r=3+n%7,fixed=n%2===0,formula='='+(fixed?'$B$2':'B2')+'*C2',answer=sheetMath.shift(formula,r-2);
   return {q:'Copy '+formula+' from D2 to D'+r+'. Which formula appears?',options:[answer,formula,'='+(fixed?'B'+r:'$B$2')+'*C'+r],answer:0,hint:'Each row number moves unless it has a $ before it.',why:'C2 moves to C'+r+'. '+(fixed?'$B$2 stays fixed.':'B2 moves to B'+r+'.')+' The copy is '+answer+'.'};
  },
  apply:'At a unit price of 6, use the model to compare the copied formula in D3 and D4. Record both formulas and costs, then explain why a dollar sign matters.',
  criteria:['Both rows use the same price.','The quantities come from two different rows.','I explained why a blank price could give zero.']
 });
})();
