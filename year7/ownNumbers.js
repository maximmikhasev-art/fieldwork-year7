// Fixed templates only. Store tenths as integers to avoid rounding during
// substitution. The largest product (999 × 999)² fits exactly in a JS number.
const ownNumbers=(()=>{
 const forms=['ax + b','a(x + b)','ax² + b','(ax)² + b','(ax + b) ÷ c','ax + b ÷ c'];
 const fields=['x','a','b','c'];
 // Each rule uses the worked example as its starting point. Stored edits override these defaults.
 const scenarios={
  'algebra-negative':[2,['-4','3','-1','4'],'Compare ax² + b with (ax)² + b. Which part is squared?'],
  'algebra-grouping':[4,['6','1','6','3'],'Compare a long and a short fraction bar. Start with a = 1, then try x = −12.'],
  'algebra-formulas':[0,['4','3','8','4'],'For boat hire, x is the hours, a is the hourly rate and b is the fixed fee. Change x and watch the cost.']
 };
 const fallback=[0,['-3','2','5','4'],'Choose a rule, change a value and follow the steps.'];
 function html(id){
  const [active,initial,instruction]=scenarios[id]||fallback;
  return `<section id="own-lab" class="st-method" aria-labelledby="own-title">
   <style>
    #own-lab{margin-top:15px;overflow-wrap:anywhere}
    #own-lab .own-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(9rem,100%),1fr));gap:10px;margin:10px 0}
    #own-lab button{background:var(--mist);border:1px solid var(--muted);min-width:46px;min-height:46px;border-radius:10px;padding:7px}
    #own-lab button[aria-pressed=true]{background:var(--accent);color:#fff;text-decoration:underline;text-underline-offset:4px}
    #own-lab label{display:block;font-weight:bold}
    #own-lab input{min-height:46px;font-size:1rem;width:100%;min-width:0;border-radius:9px;padding:6px 9px;border:1px solid var(--muted);background:var(--paper)}
    #own-lab input[aria-invalid=true]{border:2px solid var(--rust)}
    #own-lab .own-entry{display:flex;gap:5px}
    #own-lab .own-grid [hidden]{display:none}
    #own-lab .own-buttons{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
    #own-lab .own-amend{color:var(--rust);margin-top:10px;font-weight:bold}
    #own-lab .own-sum{font-size:1.15rem;line-height:1.55;font-weight:bold;font-variant-numeric:tabular-nums}
    #own-lab mark{color:#422d0e;background:#ffe3a5;padding:1px 3px;border-radius:4px}
    #own-lab .own-frac{display:inline-grid;max-width:100%;text-align:center;vertical-align:middle;line-height:1.4}
    #own-lab .own-frac span:first-child{border-bottom:2px solid currentColor;padding:0 3px 3px}
    #own-lab .own-frac span:last-child{padding-top:3px}
    #own-lab .own-frac span{min-width:0}
   </style>
   <h2 id="own-title">Try my own numbers</h2>
   <p>${instruction}</p>
   <div class="own-buttons" role="group" aria-label="Expression">${forms.map((f,i)=>'<button type="button" data-own-form="'+i+'" aria-pressed="'+(i===active)+'">'+f+'</button>').join('')}</div>
   <div class="own-grid">${fields.map((key,i)=>'<div><label for="own-'+key+'">'+key+'</label><div class="own-entry"><input id="own-'+key+'" type="text" autocomplete="off" inputmode="'+(i===3?'numeric':'decimal')+'" value="'+initial[i]+'" aria-describedby="own-rules"><button type="button" data-own-sign="'+i+'" aria-label="Change the sign of '+key+'">±</button></div></div>').join('')}</div>
   <p id="own-rules" class="fineprint">Use −99.9 to 99.9, with up to one decimal place. Tap ± to change a sign. <span id="own-divisor">Use a non-zero whole divisor c from −99 to 99.</span></p>
   <div id="own-result" role="status" aria-atomic="true"></div>
  </section>`;
 }
 const num=n=>String(n).replace('-','−');
 const term=n=>n<0?'('+num(n)+')':num(n);
 const sign=n=>n<0?' − '+num(-n):' + '+num(n);
 const mark=s=>'<mark>'+s+'</mark>';
 const frac=(a,b)=>'<span class="own-frac"><span>'+a+'</span><span aria-label="divided by '+num(b)+'">'+term(b)+'</span></span>';
 function quotient(top,bottom){
  // Keep repeating decimals exact. Display terminating fractions both ways.
  let p=Math.abs(top),q=Math.abs(bottom);
  while(q)[p,q]=[q,p%q];
  const a=top/p*Math.sign(bottom),b=Math.abs(bottom)/p;
  if(b===1)return num(a);
  let rest=b;
  for(const prime of [2,5])while(rest%prime===0)rest/=prime;
  return frac(num(a),b)+(rest===1?' = '+num(a/b):'');
 }
 function solve(form,[X,A,B,C]){
  const x=X/10,a=A/10,b=B/10,c=C/10;
  const ax=A*X,total=ax+10*B;
  const t=mark('('+num(x)+')'),m=term(a)+' × '+t,tail=' + '+term(b);
  const step=(title,text)=>'<li><b>'+title+'</b><p class="own-sum">'+text+'</p></li>';
  const first=expr=>step('Replace each letter',expr);
  const done=out=>step('Result',out);
  let steps;
  switch(form){
   case 0:
    steps=first(m+tail)+step('Multiply before adding',num(ax/100)+sign(b))+done(num(total/100));
    break;
   case 1:
    steps=first(term(a)+' × ('+t+tail+')')+step('Add inside the brackets',term(a)+' × '+mark(term((X+B)/10)))+done(num(A*(X+B)/100));
    break;
   case 2:
    steps=first(m+'²'+tail)+step('Square only x',term(a)+' × '+mark(num(X*X/100))+tail)+step('Multiply by a',num(A*X*X/1000)+sign(b))+done(num((A*X*X+100*B)/1000));
    break;
   case 3:
    steps=first('('+m+')²'+tail)+step('Multiply inside the brackets',mark('('+num(ax/100)+')')+'²'+tail)+step('Square the whole product',num(ax*ax/10000)+sign(b))+done(num((ax*ax+1000*B)/10000));
    break;
   case 4:
    steps=first(frac(m+tail,c))+step('Multiply on top',frac(num(ax/100)+sign(b),c))+step('Add on top, then divide',frac(mark(num(total/100)),c))+done(quotient(total,100*c));
    break;
   case 5:
    steps=first(m+' + '+frac(num(b),c))+step('Only b is divided by c',num(ax/100)+' + '+frac(num(b),c))+
     step('Give both terms the same denominator',frac(num(ax*c/100)+sign(b),c))+done(quotient(ax*c+10*B,100*c));
  }
  return '<ol>'+steps+'</ol>';
 }
 function mount(id){
  const root=document.getElementById('own-lab');
  if(!root)return;
  const boxes=fields.map(key=>root.querySelector('#own-'+key));
  const signs=root.querySelectorAll('[data-own-sign]');
  const buttons=root.querySelectorAll('[data-own-form]');
  const result=root.querySelector('#own-result');
  let form=Array.from(buttons).findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
  const normal=text=>text.trim().replace(/[−–]/g,'-').replace(/٫/g,'.').replace(/[٠-٩]/g,k=>String(k.charCodeAt(0)-1632));
  function update(){
   boxes[3].parentElement.parentElement.hidden=form<4;
   root.querySelector('#own-divisor').hidden=form<4;
   const values=boxes.map((box,k)=>{
    signs[k].disabled=box.disabled=k===3&&form<4;
    const s=normal(box.value);
    const valid=box.disabled||(k===3?/^[+-]?\d{1,2}$/.test(s)&&Number(s)!==0:/^[+-]?(?:\d{1,2}(?:\.\d)?|\.\d)$/.test(s));
    box.setAttribute('aria-invalid',String(!valid));
    return !valid?null:box.disabled?10:Math.round(Number(s)*10);
   });
   const bad=values.indexOf(null);
   if(bad<0){
    const [X,A,B,C]=values,x=X/10,a=A/10,b=B/10,c=C/10;
    const comparison=[num(A*(X+B)/100),num((A*X+10*B)/100),num(((A*X)**2+1000*B)/10000),num((A*X*X+100*B)/1000)];
    if(form>=4)comparison.push(quotient(A*X*c+10*B,100*c),quotient(A*X+10*B,100*c));
    const reverse=id==='algebra-formulas'&&form===0&&a!==0?'<p><b>Find x again</b> ('+num((A*X+10*B)/100)+' − '+term(b)+') ÷ '+term(a)+' = '+num(x)+'</p>':'';
    result.innerHTML=solve(form,values)+reverse+'<p><b>Compare</b> '+forms[form^1]+' = '+comparison[form]+'.</p>';
   }
   else result.innerHTML='<p class="own-amend">'+(bad===3?'Use a whole number for c between −99 and 99. Division by zero is undefined.':'Check '+fields[bad]+'. Use up to two digits before the decimal point and one after it.')+'</p>';
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{
   form=i;buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));update();
  });
  boxes.forEach((box,i)=>{
   box.oninput=update;
   signs[i].onclick=()=>{
    const s=normal(box.value);
    box.value=s.startsWith('-')?s.slice(1):'-'+s.replace(/^\+/,'');
    update();box.focus();
   };
  });
  update();
 }
 return {html,mount,lesson:id=>({html:()=>html(id),mount:()=>mount(id)})};
})();
