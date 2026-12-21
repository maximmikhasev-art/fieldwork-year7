// A small worksheet, with the same addresses in the demonstration, method and task.
// The exercise checks the relationship between cells as well as the displayed result.
const ownSheet=(()=>{
 const has=id=>['ict-formulas','ict-functions'].includes(id);
 const ops=['+','-','*','/','^'],names=['Addition','Subtraction','Multiplication','Division','Power'];
 const fn=['SUM','MAX','MIN','AVERAGE'],days=['Mon','Tue','Wed','Thu'];
 const defaults=['3','9','6','0'],pairs=[[12,3],[12,3],[12,3],[12,3],[12,3]],testPairs=[[57,143],[544,34],[229,7],[941,50],[2,5]];
 const code=i=>'=B'+(2*i+2)+ops[i]+'C'+(2*i+2);
 const example=i=>'='+fn[i]+'(B2:B5)';
 const same=(a,b)=>typeof a===typeof b&&(typeof a==='number'?Math.abs(a-b)<1e-9:a===b);
 const uniqueRefs=a=>[...a].sort().join(',');
 // One set of values can conceal typing a constant, a missed zero or a reversed test.
 function check(q,raw){
  const {cells,dest,formula}=q;
  const expected=sheetMath.run(formula,cells,dest);
  if(!raw.trim())return 'Enter a formula in '+dest+'. Start with =.';
  const got=sheetMath.run(raw,cells,dest);
  if(got.error)return got.error;
  if(uniqueRefs(got.refs)!==uniqueRefs(expected.refs))return 'Check the references. Use '+(q.fn==='VLOOKUP'?'the search cell and the complete table.':q.fn==='IF'?'the score cell in your test.':q.op?'both input cells in the same row.':'all four cells, including any zero.');
  if(q.fn&&got.fn!==q.fn)return 'Check the function. '+q.hint;
  if(q.op&&got.op!==q.op&&!(q.op==='*'&&got.fn==='PRODUCT')&&!(q.op==='+'&&got.fn==='SUM'))return 'Check the operation. '+q.hint;
  let samples=[cells];
  if(q.fn==='IF'){
   const threshold=Number(formula.match(/>=(\d+)/)?.[1]||10);
   samples.push(...[threshold-1,threshold,threshold+1].map(B2=>({B2})));
  } else if(q.fn==='VLOOKUP'){
   for(const D2 of [cells.A2,cells.A3,cells.A4,cells.A5])samples.push({...cells,D2});
  } else samples.push(...[1,3].map(j=>Object.fromEntries(expected.refs.map((k,i)=>[k,j+i+1]))));
  if(samples.some(c=>{
   const x=sheetMath.run(raw,c,dest),y=sheetMath.run(formula,c,dest);
   return !!x.error||!!y.error||!same(x.value,y.value);
  }))return q.fn==='IF'?'Check both outcomes and what happens exactly at the threshold.':q.fn==='VLOOKUP'?'Return the price for the exact code. Check the column number and FALSE.':'Recheck the order of the cells and the operation. The formula must also work when the inputs change.';
  return '';
 }
 const text=(value,n=100)=>typeof value==='string'?value.slice(0,n):'';
 const clean=v=>Array.isArray(v)?v.slice(0,48).map(x=>x==null?null:text(x)):[];
 const fmt=n=>typeof n==='number'?Number(n.toFixed(5)):n;
 const addr=(i)=>2+i*2;
 function questions(q,answer){
  const cells={...q.cells,[q.dest]:'?'};
  const rows=[...new Set(Object.keys(cells).map(x=>Number(x.slice(1))))].sort((a,b)=>a-b);
  const cols=[...new Set(Object.keys(cells).map(x=>x[0]))].sort();
  return '<div class="fx-question"><table class="fx-grid"><caption>Worksheet · '+q.dest+' is your answer cell</caption><thead><tr><th></th>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(y=>'<tr><th scope="row">'+y+'</th>'+cols.map(x=>{const key=x+y;return '<td'+(key===q.dest?' class="fx-target"':'')+'>'+(key===q.dest?'?':key in cells?'<button type="button" data-fx-insert="'+key+'" aria-label="Insert '+key+', value '+esc(cells[key])+'">'+esc(cells[key])+'</button>':'')+'</td>';}).join('')+'</tr>').join('')+'</tbody></table>'+
   '<label for="st-formula">Formula in '+q.dest+'</label><input id="st-formula" class="line-input" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="100" value="'+esc(answer)+'" placeholder="="><small>Type a formula or tap a cell to insert its address.</small>'+
   '<div class="fx-keys">'+(q.fn==='IF'?['=','IF(','>=',',','"Yes"','"No"',')']:q.fn==='VLOOKUP'?['=','VLOOKUP(',':',',','FALSE',')']:q.fn?['=',...fn.map(x=>x+'('),':',')']:['=',...ops]).map(k=>'<button type="button" data-fx-insert="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div></div>';
 }
 function keys(input){
  document.querySelectorAll('[data-fx-insert]').forEach(b=>b.onclick=()=>{
   const key=b.dataset.fxInsert;
   if(!input.value&&key!=='=')input.value='=';
   input.setRangeText(key,input.selectionStart,input.selectionEnd,'end');
   input.value=input.value.slice(0,100);input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true});
  });
 }
 function worksheet(s,r,create){
  const fun=s.id==='ict-functions',section=create?'project':'sheet';
  const mem=r[section];
  const backup=mem[43]==='copy',copy=mem[44]==='copy'&&backup,offset=copy?20:0;
  const mode=mem[45]==='formulas',fallback=fun&&!create?r.tools:[];
  const val=(i,d)=>mem[offset+i]??String(d);
  let index=Number(mem[46])||0;
  if(!Number.isInteger(index)||index<0||index>=(fun?4:5))index=0;
  const title=fun?'Books borrowed':'Basic formulas';
  const heading=mem[offset+19]||title;
  const problem=fun?'Select a function below. Change a count to see what happens to the result.':'Select an answer in column D. Change either number or edit the formula.';
  const tableStart='<table class="fx-grid" id="fx-table"><thead><tr><th></th>'+['A','B',...(fun?[]:['C','D'])].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>';
  const field=(key,v)=>'<td><input type="text" inputmode="decimal" class="fx-value" id="osheet-'+key.toLowerCase()+'" aria-label="'+key+'" data-ref="'+key+'" value="'+esc(v)+'" maxlength="9" autocomplete="off"></td>';
  const output=(i,key)=>'<td><button type="button" data-fx-row="'+i+'" aria-pressed="'+(i===index)+'" aria-label="Edit formula in '+key+'">'+key+'</button></td>';
  const table=fun?'<tr><th>1</th><th>Day</th><th>Books</th></tr>'+days.map((d,i)=>'<tr><th>'+(i+2)+'</th><td>'+d+'</td>'+field('B'+(i+2),val(i,fallback[i]??defaults[i]))+'</tr>').join('')+
    fn.map((f,i)=>'<tr><th>'+(i+6)+'</th><td>'+f+'</td>'+output(i,'B'+(i+6))+'</tr>').join(''):
   '<tr><th>1</th><th>Task</th><th>Input 1</th><th>Input 2</th><th>Result</th></tr>'+names.map((name,i)=>{
    const y=addr(i);
    return '<tr><th>'+y+'</th><td>'+['Add','Subtract','Multiply','Divide','Power'][i]+'</td>'+field('B'+y,val(i*2,pairs[i][0]))+field('C'+y,val(i*2+1,pairs[i][1]))+output(i,'D'+y)+'</tr>';
   }).join('');
  return '<div class="fx-work" id="osheet-root" data-section="'+section+'">'+
   (!create?'<p>'+problem+'</p>':'')+
   '<div class="fx-layout"><div><div class="fx-line"><label for="fx-name">Sheet</label><input id="fx-name" maxlength="31" value="'+esc(heading)+'" aria-label="Worksheet name"><button class="textbtn" type="button" id="fx-duplicate">'+(backup?(copy?'Original sheet':'Open copy'):'Duplicate sheet')+'</button></div>'+
   tableStart+table+'</tbody></table><div class="fx-line"><button type="button" class="textbtn" aria-pressed="'+mode+'" id="fx-display">'+(mode?'Show results':'Show formulas')+'</button>'+
   (!fun&&!create?'<button type="button" class="textbtn" id="fx-test">Try new inputs</button>':'')+'<button type="button" class="textbtn" id="osheet-reset">Reset sheet</button></div></div>'+
   '<div class="fx-explain"><label for="osheet-formula" id="fx-prompt"></label><input id="osheet-formula" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="100" placeholder="="><output id="osheet-result" role="status"></output>'+
   '<div class="fx-keys">'+(fun?['=',...fn.map(x=>x+'('),':',')']:['=',...ops]).map(k=>'<button type="button" data-fx-insert="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div>'+
   '<div class="st-actions"><button type="button" id="fx-next" class="btn soft">Next row</button>'+(create?'':'<button type="button" id="fx-method" class="btn primary" data-lab="'+s.id+'" data-part="1">See the method →</button>')+'</div>'+
   '<p class="fineprint" id="fx-note"></p></div></div></div>';
 }
 function mount(s,r,changed){
  const box=byId('osheet-root'),create=box.dataset.section==='project',mem=r[box.dataset.section];
  const fun=s.id==='ict-functions',copy=mem[44]==='copy'&&mem[43]==='copy',offset=copy?20:0;
  const fields=[...box.querySelectorAll('.fx-value')],buttons=[...box.querySelectorAll('[data-fx-row]')];
  const formula=byId('osheet-formula'),output=byId('osheet-result');
  let index=Number(mem[46])||0;
  if(!Number.isInteger(index)||!buttons[index])index=0;
  const dest=i=>fun?'B'+(i+6):'D'+addr(i),base=i=>fun?example(i):code(i);
  function put(i,x){mem[offset+i]=x;}
  function commit(){
   fields.forEach((el,j)=>put(j,el.value));
   if(fun&&!create&&!copy)r.tools=[...fields.map(el=>el.value),mem[10],''];
   if(!create)changed();
   save();
  }
  buttons.forEach((el,i)=>{if(mem[offset+10+i]==null)put(10+i,create?'':fun&&!copy&&!i&&r.tools[4]?r.tools[4]:base(i));});
  function update(){
   const cells={},invalid=[];
   for(const el of fields){
    const v=el.value.trim(),valid=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)&&(!fun||+v>=0&&Number.isInteger(+v));
    el.setAttribute('aria-invalid',String(!valid));if(!valid)invalid.push(el.dataset.ref);
    cells[el.dataset.ref]=valid?Number(v):'';
   }
   const shown=mem[45]==='formulas';
   let active;
   buttons.forEach((b,i)=>{
    const raw=mem[offset+10+i],result=sheetMath.run(raw,cells,dest(i));
    if(invalid.some(k=>result.refs.includes(k)))result.error='Check '+invalid.find(k=>result.refs.includes(k))+(fun?'. Enter a whole number of books.':'. Enter a number.');
    if(i===index)active=result;
    b.textContent=shown?raw||'…':!raw?'…':result.error?'Check':fmt(result.value);
    b.setAttribute('aria-label',dest(i)+' · '+b.textContent+' · edit formula');
    b.setAttribute('aria-pressed',String(index===i));
   });
   fields.forEach(f=>f.parentElement.classList.toggle('fx-used',active.refs.includes(f.dataset.ref)));
   byId('fx-prompt').textContent=(fun?fn[index]:names[index])+' · formula in '+dest(index);
   output.textContent=!formula.value?'Begin with =.':active.error||active.how;
   output.classList.toggle('fx-error',!!(formula.value&&active.error));
   const hint=fun?['SUM adds every value in the range.','MAX finds the largest value.','MIN finds the smallest value.','AVERAGE includes a recorded zero.'][index]:['Use + between the two cells.','The first value comes before the minus sign.','Use the keyboard star * to multiply.','Use / to divide. The second value must be non-zero.','Use ^ for a power. This row is extra practice.'][index];
   const wrong=ownSheet.check({cells,dest:dest(index),formula:base(index),op:fun?undefined:ops[index],fn:fun?fn[index]:undefined,hint},formula.value);
   const problem=wrong&&!active.error?'The formula runs. Check whether it matches the row and uses the right cells. ':'';
   byId('fx-note').textContent=problem+hint+(fun?' The colon includes both ends.':' Only rows used in the task are shown.');
   byId('fx-next').textContent=index===buttons.length-1?'Back to first row':'Next · '+(fun?fn[index+1]:names[index+1]);
  }
  function select(i,focus){
   index=i;mem[46]=String(i);formula.value=mem[offset+10+i];update();
   if(focus){save();formula.focus({preventScroll:true});formula.select();byId('osheet-result').scrollIntoView({block:'nearest'});}
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i,true));
  byId('fx-next').onclick=()=>select((index+1)%buttons.length,true);
  fields.forEach(el=>el.oninput=()=>{commit();update();});
  byId('fx-name').oninput=e=>{put(19,e.target.value);commit();};
  formula.oninput=()=>{put(10+index,formula.value);commit();update();};
  formula.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();formula.blur();update();}};
  keys(formula);
  byId('fx-display').onclick=e=>{
   const show=mem[45]!=='formulas';mem[45]=show?'formulas':'values';e.currentTarget.textContent=show?'Show results':'Show formulas';e.currentTarget.setAttribute('aria-pressed',String(show));commit();update();
  };
  if(byId('fx-test')&&fields.every((el,i)=>Number(el.value)===testPairs.flat()[i]))byId('fx-test').textContent='Return to 12 and 3';
  if(byId('fx-test'))byId('fx-test').onclick=()=>{
   const other=fields.every((el,i)=>Number(el.value)===testPairs.flat()[i]);
   fields.forEach((el,i)=>el.value=(other?pairs:testPairs).flat()[i]);commit();update();
   byId('fx-test').textContent=other?'Try new inputs':'Return to 12 and 3';
  };
  byId('fx-duplicate').onclick=()=>{
   commit();
   if(mem[43]!=='copy'){for(let i=0;i<20;i++)mem[i+20]=mem[i]??'';mem[39]='Formulas';mem[43]='copy';}
   mem[44]=copy?'original':'copy';save();
   box.outerHTML=worksheet(s,r,create);mount(s,r,changed);byId('fx-name').focus();
  };
  byId('osheet-reset').onclick=()=>{
   fields.forEach((el,i)=>el.value=fun?defaults[i]:pairs.flat()[i]);
   buttons.forEach((b,i)=>put(10+i,create?'':base(i)));
   if(byId('fx-test'))byId('fx-test').textContent='Try new inputs';
   commit();select(0,false);
  };
  select(index,false);
 }
 function valid(s,r){
  const fun=s.id==='ict-functions',m=r.project,offset=m[44]==='copy'&&m[43]==='copy'?20:0;
  const values=Array.from({length:fun?4:8},(_,i)=>m[offset+i]??(fun?defaults[i]:String(pairs.flat()[i])));
  if(values.some(x=>!(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x.trim()))||!Number.isFinite(Number(x))||fun&&(!Number.isInteger(+x)||+x<0)))return 'Check your input cells first.';
  if(fun&&!values.some(x=>+x===0))return 'Include one day when no books were borrowed.';
  if(!fun&&!values.some((x,i)=>+x!==pairs.flat()[i]))return 'Change one input to test that the formula still works.';
  for(let i=0;i<4;i++){
   const y=addr(i),cells=fun?Object.fromEntries(values.map((v,j)=>['B'+(j+2),+v])):{['B'+y]:+values[i*2],['C'+y]:+values[i*2+1]};
   const q=fun?{fn:fn[i],formula:example(i),dest:'B'+(6+i)}:{op:ops[i],formula:code(i),dest:'D'+y};
   const problem=check({...q,cells,hint:'Try the '+(fun?fn[i]:names[i])+' row again.'},m[offset+10+i]||'');
   if(problem)return q.dest+' · '+problem;
  }
  return '';
 }
 return {has,clean,questions,keys,check,worksheet,mount,valid};
})();
