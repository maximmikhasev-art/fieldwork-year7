// Companion sheets for Create. The parent stores only short strings, never HTML.
// Formula projects keep the trial inputs already tested with the current formula.
const sheetProjects=(()=>{
 const defaults={
  'ict-cells':['Pier','Pool','Mon','Tue','','','','',''],
  'ict-charts':['','Column','','','',''],
  'ict-if':['','9',''],
  'ict-lookup':['','P2','']
 };
 const has=id=>Object.prototype.hasOwnProperty.call(defaults,id);
 const values=(id,r)=>defaults[id].map((x,i)=>typeof r.project?.[i]==='string'?r.project[i].slice(0,100):x);
 const days=['Mon','Tue','Wed','Thu'],places=['B2','C2','B3','C3'];
 const prices={P1:3,P2:9,P3:6,P4:4};
 const keys=Object.keys(prices);
 const count=s=>/^\d{1,3}$/.test(s.trim());
 const shortCell=(id,label,v,i,hint='',numeric=false,max=12)=>
  '<input type="text" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" '+
  'id="sp-'+id+'" data-sp="'+i+'" aria-label="'+esc(id+' '+label)+'"'+(numeric?' inputmode="numeric"':'')+
  ' maxlength="'+(numeric?3:max)+'" placeholder="'+esc(hint)+'" value="'+esc(v[i])+'">';
 const tabs=(v,i,title,choices)=>'<div class="sp-choices" role="group" aria-label="'+esc(title)+'">'+
  choices.map(name=>'<label><input type="radio" name="sp-pick" data-sp="'+i+'" value="'+esc(name)+'"'+(v[i]===name?' checked':'')+'><span>'+esc(name)+'</span></label>').join('')+'</div>';
 const heading=cols=>'<thead><tr><td></td>'+cols.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead>';
 const row=(num,cells)=>'<tr><th scope="row">'+num+'</th>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
 function mystery(v){
  return '<p>Edit the place and day labels. Enter four counts from 0 to 999, then choose a cell to mark with ★.</p>'+
   '<table aria-label="Fish counts by place and day">'+heading(['A','B','C'])+'<tbody>'+
    row(1,['Place',shortCell('B1','first day',v,2),shortCell('C1','second day',v,3)])+
    row(2,[shortCell('A2','first place',v,0),shortCell('B2','count',v,4,'4',true),shortCell('C2','count',v,5,'5',true)])+
    row(3,[shortCell('A3','second place',v,1),shortCell('B3','count',v,6,'7',true),shortCell('C3','count',v,7,'8',true)])+
   '</tbody></table>'+tabs(v,8,'Mystery cell',places);
 }
 function chart(v){
  const rows=days.map((day,i)=>row(i+2,[day,shortCell('B'+(i+2),day+' books',v,2+i,['3','9','6','0'][i],true)])).join('');
  const marks=days.map((day,i)=>{
   const x=93+74*i;
   return '<g id="sp-mark-'+i+'"><rect x="'+(x-18)+'" width="36" fill="currentColor"/>'+
    '<circle cx="'+x+'" fill="currentColor"/><text x="'+x+'" text-anchor="middle"></text>'+
    '<text x="'+x+'" y="190" text-anchor="middle">'+day+'</text></g>';
  }).join('');
  return '<div class="sp-fields"><label><b>Chart title</b>'+shortCell('title','for chart',v,0,'What did you count?',false,70)+'</label>'+
   tabs(v,1,'Chart type',['Column','Line'])+'</div>'+
   '<div class="sp-columns"><div><p>Enter 0 to 999 books for each day.</p>'+
    '<table aria-label="Daily book counts">'+heading(['A','B'])+'<tbody>'+row(1,['Day','Books'])+rows+'</tbody></table></div>'+
    '<figure><figcaption id="sp-title-copy"></figcaption><svg viewBox="0 0 360 206" aria-hidden="true">'+
     '<path d="M54 31H350 M54 96H350 M54 161H350" fill="none" stroke="currentColor" opacity=".45"/>'+
     '<text x="47" y="36" text-anchor="end" id="sp-top"></text><text x="47" y="101" text-anchor="end" id="sp-mid"></text>'+
     '<text x="47" y="166" text-anchor="end">0</text><path id="sp-trace" fill="none" stroke="currentColor" stroke-width="3"/>'+marks+'</svg></figure></div>';
 }
 function showChart(root,v){
  const points=v.slice(2).map(t=>count(t)?Number(t):null);
  const line=v[1]==='Line',top=Math.max(2,Math.ceil(Math.max(...points)/2)*2);
  const put=(id,s)=>root.querySelector('#sp-'+id).textContent=s;
  put('title-copy',v[0].trim()||'Books by day');put('top',top);put('mid',top/2);
  let d='';
  points.forEach((p,i)=>{
   const group=root.querySelector('#sp-mark-'+i),bar=group.querySelector('rect'),dot=group.querySelector('circle'),label=group.querySelector('text');
   const y=161-130*(p||0)/top;
   bar.setAttribute('y',y);bar.setAttribute('height',line?0:161-y);
   dot.setAttribute('cy',y);dot.setAttribute('r',line&&p!==null?5:0);
   label.setAttribute('y',y-10);label.textContent=p===null?'–':p;
   if(line&&p!==null)d+=(i&&points[i-1]!==null?' L':' M')+(93+74*i)+' '+y;
  });
  root.querySelector('#sp-trace').setAttribute('d',d);
 }
 function editor(id,v){
  const test=id==='ict-if',dest=test?'C2':'E2',cell=test?'B2':'D2',fn=test?'IF':'VLOOKUP';
  const table=test?'':'<table aria-label="Item prices">'+heading(['A','B'])+'<tbody>'+row(1,['Code','Price'])+
   keys.map((k,i)=>row(i+2,[k,prices[k]])).join('')+'</tbody></table>';
  return '<div class="sp-columns">'+table+'<div class="sp-entry">'+
   '<div class="sp-fields"><label><b>'+cell+(test?' · Score':' · Code')+'</b>'+shortCell(cell,test?'score':'item code',v,1,'',test,3)+'</label>'+
   '<div><b>'+dest+(test?' · Ready?':' · Price')+'</b><div id="sp-result"></div></div></div>'+
   '<label><b>'+dest+' · Formula</b><textarea id="sp-'+dest+'" data-sp="0" aria-label="'+dest+' '+fn+' formula" '+
   'rows="2" maxlength="100" autocapitalize="off" spellcheck="false" autocomplete="off" autocorrect="off" placeholder="='+fn+'(…)">'+esc(v[0])+'</textarea></label>'+
   '<div class="sp-copy" aria-hidden="true"></div>'+
   '<div class="sp-trials" aria-label="Tests completed">'+(test?['9','10','11']:['P2','P4']).map(t=>'<span data-sp-trial="'+t+'"></span>').join('')+'</div></div></div>';
 }
 function html(id,r){
  if(!has(id))return '';
  const v=values(id,r);
  return '<div id="sp-sheet">'+(id==='ict-cells'?mystery(v):id==='ict-charts'?chart(v):editor(id,v))+
   '<div class="sp-note" id="sp-feedback" role="status" aria-atomic="true"></div></div>';
 }
 function grid(key,book=prices){
  const cells={D2:key};
  keys.forEach((k,i)=>{cells['A'+(i+2)]=k;cells['B'+(i+2)]=book[k];});
  return cells;
 }
 // Test the rule as well as the visible result. A typed constant can coincide
 // with one answer and a truncated lookup table can succeed for the first key.
 function formulaState(id,v){
  const test=id==='ict-if',fn=test?'IF':'VLOOKUP',dest=test?'C2':'E2',source=test?'B2':'D2';
  const key=v[1].trim().toUpperCase(),expr=v[0].trim();
  if(test&&!count(key))return {error:'Enter a whole score from 0 to 999 in B2.'};
  if(!test&&!keys.includes(key))return {error:'Choose a code from P1 to P4 for D2.',result:key?'#N/A':'–'};
  if(!expr)return {error:'Type an '+(test?'IF':'exact VLOOKUP')+' formula in '+dest+'. Start with =.'};
  const run=(k,book)=>sheetMath.run(expr,test?{B2:Number(k)}:grid(k,book),dest);
  const current=run(key);
  if(current.error)return {error:current.error,syntax:true};
  const issue=error=>({error,result:current.value});
  if(current.fn!==fn)return issue('Use '+fn+' in '+dest+' so the answer follows the input.');
  if(!current.refs.includes(source))return issue('Refer to '+source+' so you can change its value without rewriting your formula.');
  if(test){
   for(const n of [9,10,11,0,8,12,100,999]){
    const expected=n>=10?'Yes':'No';
    if(run(n).value!==expected)return issue('Test B2 at '+n+'. The result should be "'+expected+'". '+(n===10?'Include the target by using >=.':'Check the order and spelling of the two outputs.'));
   }
   if(current.value!==(Number(key)>=10?'Yes':'No'))return issue('Use the same threshold for every score. A score of 10 or more gives Yes.');
  }else{
   if(!Object.keys(grid(key)).every(c=>current.refs.includes(c)))return issue('Include the whole table A2:B5, with both codes and prices.');
   for(const book of [prices,{P1:17,P2:6,P3:3,P4:23}]){
    for(const k of keys)if(run(k,book).value!==book[k])return issue('Look up '+k+' and return its price from column 2 of the same row. Use FALSE for an exact match.');
   }
  }
  return {result:current.value,key:test?String(Number(key)):key,how:current.how};
 }
 const trials=id=>id==='ict-if'?['9','10','11']:['P2','P4'];
 const missing=(id,v)=>trials(id).filter(t=>!v[2].split(',').includes(t));
 const nextTrial=(id,v)=>'Keep your formula and change '+(id==='ict-if'?'B2':'D2')+' to '+missing(id,v)[0]+'.';
 function valid(id,r){
  if(!has(id))return '';
  const v=values(id,r);
  if(id==='ict-cells'){
   const labels=v.slice(0,4).map(t=>t.trim().toLowerCase());
   if(labels.some(t=>!t||Number.isFinite(Number(t))))return 'Use words for the place and day labels.';
   if(labels[0]===labels[1]||labels[2]===labels[3])return 'Use two different places and two different days so each clue finds one cell.';
   if(!v.slice(4,8).every(count))return 'Enter a whole count from 0 to 999 in each of the four cells.';
   if(!places.includes(v[8]))return 'Choose a cell to mark with a star.';
  }else if(id==='ict-charts'){
   if(!v[0].trim())return 'Give the chart a title that names what you counted.';
   if(!['Line','Column'].includes(v[1]))return 'Choose a column chart or a line chart.';
   if(!v.slice(2).every(count))return 'Enter all four daily counts. A blank means no entry. Use 0 for no books.';
  }else{
   const status=formulaState(id,v);
   if(status.error)return status.error;
   if(missing(id,v).length)return nextTrial(id,v);
  }
  return '';
 }
 function mount(id,r){
  const root=document.getElementById('sp-sheet');
  if(!root||!has(id))return;
  const v=values(id,r),feedback=root.querySelector('#sp-feedback');
  function update(e){
   const field=e?.target;
   if(field){
    if(!field.matches('[data-sp]'))return;
    const j=Number(field.dataset.sp);
    if(j===0&&v[j]!==field.value&&(id==='ict-if'||id==='ict-lookup'))v[2]='';
    v[j]=field.value.slice(0,100);
   }
   let note='';
   if(id==='ict-charts'){
    showChart(root,v);
    const counts=v.slice(2);
    if(counts.every(count)){
     note=v[1]+' chart. '+days.map((d,i)=>d+' '+Number(counts[i])).join(', ')+'. Compare two days below.';
    }else note=counts.some(t=>t&&!count(t))?'Use a whole number from 0 to 999.':'A dash marks a missing count. Enter 0 for a day with no books.';
   }else if(id==='ict-cells'){
    const index=places.indexOf(v[8]);
    places.forEach((cell,i)=>root.querySelector('#sp-'+cell).parentElement.classList.toggle('sp-chosen',index===i));
    if(index>=0){
     const day=v[2+index%2],place=v[Math.floor(index/2)],value=v[4+index];
     note='★ '+v[8]+' · '+place+' on '+day+'. '+(count(value)?'Count '+value+'. Write your clue below.':'Add the count here.');
    }else note='Choose a cell by its column letter and row number.';
   }else{
    const status=formulaState(id,v),test=id==='ict-if',formula=root.querySelector('[data-sp="0"]');
    root.querySelector('#sp-result').textContent=status.result??'–';
    root.querySelector('.sp-copy').textContent=v[0];
    if(!test)root.querySelectorAll('tbody tr').forEach((row,i)=>row.classList.toggle('sp-match',!!i&&keys[i-1]===v[1].trim().toUpperCase()));
    if(!status.error&&trials(id).includes(status.key)){
     v[2]=trials(id).filter(k=>k===status.key||v[2].split(',').includes(k)).join(',');
    }
    root.querySelectorAll('[data-sp-trial]').forEach(el=>{
     const k=el.dataset.spTrial,done=v[2].split(',').includes(k);
     el.classList.toggle('sp-ok',done);
     el.textContent=done?'✓ '+k+' → '+(test?(Number(k)>=10?'Yes':'No'):prices[k]):'Try '+k;
    });
    // During entry, avoid announcing a new parser error for every character.
    if(status.syntax&&document.activeElement===formula&&e?.type!=='focusout')note='Finish the formula, then press Enter or leave the cell to check.';
    else note=status.error||status.how+'. '+(missing(id,v).length?nextTrial(id,v):'All tests passed. Explain what changed below.');
   }
   if(feedback.textContent!==note)feedback.textContent=note;
   if(field&&e.type==='input'){r.project=v.slice();save();}
  }
  root.addEventListener('input',update);
  root.addEventListener('focusout',update);
  root.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input[type="text"],textarea')){
    e.preventDefault();
    const controls=[...root.querySelectorAll('input[type="text"],textarea')];
    const next=controls[controls.indexOf(e.target)+1];
    if(next)next.focus();else e.target.blur();
   }
  });
  update();
 }
 return {has,html,mount,valid};
})();
