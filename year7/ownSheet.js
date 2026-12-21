// Practice only. The isolated model reads four numbers and a small, fixed
// grammar. No document, links, external cells or executable expressions.
const ownSheet=(()=>{
 const defaults=[3,9,6,0],examples=['=SUM(B2:B5)','=AVERAGE(B2:B5)','=MIN(B2:B5)','=MAX(B2:B5)','=B2+B3','=B2*B4'];
 function html(){
  return `<section id="osheet-root" aria-labelledby="osheet-title"><style>
#osheet-root{background:var(--paper);padding:clamp(12px,2vw,22px);border:1px solid var(--line);border-radius:15px;margin-top:16px;overflow-wrap:anywhere}
#osheet-root h2{font-size:1.5rem;margin-bottom:6px}
#osheet-root input,#osheet-root button{min-width:0;min-height:44px;border:1px solid var(--muted);border-radius:9px;color:var(--ink);background:var(--paper);padding:7px 9px;font-size:max(16px,1rem)}
#osheet-root input[aria-invalid=true]{border:2px solid var(--rust)}
#osheet-root .osheet-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,315px),1fr));gap:18px;margin:15px 0}
#osheet-root .osheet-body>div{min-width:0}
#osheet-root .osheet-row{display:grid;grid-template-columns:2em 4.2em minmax(0,1fr);gap:7px;align-items:center;margin-top:5px}
#osheet-root .osheet-used label{color:var(--accent);font-weight:700;text-decoration:underline}
#osheet-root .osheet-used input{background:var(--tint)}
#osheet-root .osheet-track{height:20px;background:var(--mist);border-left:2px solid var(--ink);border-right:1px solid var(--muted)}
#osheet-root .osheet-bar{height:100%;display:block;background:var(--accent)}
#osheet-root .osheet-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
#osheet-root button{color:var(--accent);background:var(--mist);font-size:.93rem}
#osheet-root button:hover{text-decoration:underline}
#osheet-formula{width:100%;margin:5px 0 8px}
#osheet-result{background:var(--tint);display:block;padding:10px;border-radius:9px;font-weight:bold}
#osheet-result.osheet-error{background:var(--mist);color:var(--rust)}
#osheet-root .osheet-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;color:var(--muted);font-size:.94rem}
</style>
<h2 id="osheet-title">Your practice spreadsheet</h2>
<p>Can you make the total 24 by changing just B5? Count turtles on four evenings. Then try a different formula.</p>
<div class="osheet-body"><div><b>Counts · 0 to 30 turtles</b>
${defaults.map((a,j)=>`<div class="osheet-row"><label for="osheet-b${j+2}">B${j+2}</label><input class="osheet-count" id="osheet-b${j+2}" type="text" inputmode="numeric" maxlength="5" autocomplete="off" value="${a}"><span class="osheet-track" aria-hidden="true"><span class="osheet-bar" style="width:${a*100/30}%"></span></span></div>`).join('')}
</div><div>
<label for="osheet-formula"><b>Formula in B6</b></label>
<input type="text" id="osheet-formula" aria-describedby="osheet-help" spellcheck="false" autocomplete="off" autocapitalize="characters" maxlength="48" value="${examples[0]}">
<output id="osheet-result" role="status" aria-atomic="true"></output>
<div class="osheet-actions" role="group" aria-label="Try a formula">${examples.map(t=>`<button type="button" data-osheet-code="${t}">${t}</button>`).join('')}</div></div></div>
<p id="osheet-help">Use a range like B2:B4 or two cells with +, −, *, / or ^. Underlined cells feed the result.</p>
<div class="osheet-foot"><span>This sheet stays in this studio.</span><button type="button" id="osheet-reset">Reset sheet</button></div></section>`;
 }
 function calculate(raw,values){
  const src=raw.trim().toUpperCase().replace(/\s+/g,'').replaceAll('−','-').replaceAll('÷','/').replaceAll('×','*');
  if(!src.startsWith('='))return {error:'Start the formula with =.'};
  const fn=/^=(SUM|MIN|MAX|AVERAGE)\(B([2-5]):B([2-5])\)$/.exec(src);
  if(fn){
   const start=Number(fn[2])-2,end=Number(fn[3])-2;
   if(start>end)return {error:'Put the smaller row number first, as in B2:B4.'};
   const nums=values.slice(start,end+1),total=nums.reduce((a,b)=>a+b,0);
   const op=fn[1],used=nums.map((_,j)=>j+start);
   if(op==='SUM')return {used,result:total,how:nums.join(' + ')};
   if(op==='AVERAGE')return {used,result:total/nums.length,how:'('+nums.join(' + ')+') ÷ '+nums.length};
   const min=op==='MIN';
   return {used,result:min?Math.min(...nums):Math.max(...nums),how:(min?'Smallest':'Largest')+' of '+nums.join(', ')};
  }
  const pair=/^=B([2-5])([+*/^-])B([2-5])$/.exec(src);
  if(!pair)return {error:'Use B2 to B5. Try =B2+B3 or =SUM(B2:B5).'};
  const used=[Number(pair[1])-2,Number(pair[3])-2],[a,b]=used.map(j=>values[j]),op=pair[2];
  const how=a+' '+({'+':'+','-':'−','*':'×','/':'÷','^':'raised to the power'}[op])+' '+b;
  if(op==='/'&&b===0)return {error:'You cannot divide by zero. Change '+('B'+pair[3])+'.',used};
  if(op==='^'&&a===0&&b===0)return {error:'Try a non-zero base or exponent for this calculation.',used};
  const result=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:a**b;
  if(Math.abs(result)>Number.MAX_SAFE_INTEGER)return {error:'This result is too large for the sheet. Try a smaller power.',used};
  return {used,how,result};
 }
 function mount(){
  const root=document.getElementById('osheet-root');
  if(!root)return;
  const fields=Array.from(root.querySelectorAll('.osheet-count')),formula=root.querySelector('#osheet-formula'),output=root.querySelector('#osheet-result');
  function refresh(){
   const values=fields.map((f,i)=>{
    const valid=/^\d{1,2}$/.test(f.value.trim())&&Number(f.value)<=30;
    const value=valid?Number(f.value):null;
    f.setAttribute('aria-invalid',String(!valid));
    f.parentElement.querySelector('.osheet-bar').style.width=((value||0)*100/30)+'%';
    return value;
   });
   const bad=values.indexOf(null);
   const data=bad>=0?{error:'Enter a whole number from 0 to 30 in B'+(bad+2)+'.'}:calculate(formula.value,values);
   fields.forEach((f,j)=>f.parentElement.classList.toggle('osheet-used',!!data.used?.includes(j)));
   formula.setAttribute('aria-invalid',String(bad<0&&!!data.error&&!data.used));
   output.classList.toggle('osheet-error',!!data.error);
   if(data.error){output.textContent=data.error;return;}
   const rounded=Number(data.result.toFixed(3));
   output.textContent=data.how+(rounded===data.result?' = ':' ≈ ')+rounded+(data.result===24&&data.used.length===4&&data.how.includes('+')&&!data.how.includes('÷')?' · Target reached!':'');
  }
  root.oninput=refresh;
  root.querySelectorAll('[data-osheet-code]').forEach(b=>b.onclick=()=>{formula.value=b.dataset.osheetCode;refresh();});
  root.querySelector('#osheet-reset').onclick=()=>{
   fields.forEach((f,j)=>f.value=String(defaults[j]));
   formula.value=examples[0];refresh();
  };
  refresh();
 }
 return {html,mount};
})();
