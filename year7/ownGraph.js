// A one-dimensional journey. Saved with the pupil's current studio.
// Native number fields and dragging use the same points and arithmetic.
const ownGraph=(()=>{
 const names='ABCD';
 const scenarios=[
  [[0,0],[20,60],[30,60],[60,0]],
  [[0,0],[10,20],[20,60],[40,100]],
  [[0,0],[30,120],[50,40],[60,60]],
  [[0,0],[200,2000],[340,2000],[440,0]]
 ];
 const rows=scenarios[0].slice(1).map((p,i)=>'<b>'+names[i+1]+'</b>'+p.map((v,j)=>
  `<input type="number" aria-label="Point ${names[i+1]}, ${j?'distance from home in metres':'elapsed time in seconds'}" min="${j?0:1}" max="${j?2000:600}" step="1" inputmode="numeric" required value="${v}">`).join('')).join('');
 function html(){
  return `<section id="og-book" aria-labelledby="og-title">
   <style>
   #og-book{background:var(--paper);padding:clamp(12px,2vw,22px);border:1px solid var(--line);border-radius:17px;margin-top:16px}
   #og-book p{margin:9px 0}
   #og-book .og-grid{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:center}
   #og-chart{width:100%;height:auto;display:block;background:#f1f7f5;border-radius:13px;user-select:none;-webkit-user-select:none}
   #og-chart [data-og]{cursor:grab;touch-action:none}
   #og-fields{display:grid;grid-template-columns:1.5em 1fr 1fr;align-items:center;gap:7px;text-align:center}
   #og-fields input{padding:7px;min-width:0;width:100%;min-height:44px;border:1px solid var(--muted);border-radius:8px;background:var(--paper);color:var(--ink);text-align:center;font-size:1rem}
   #og-fields input[aria-invalid=true]{border:2px solid var(--rust)}
   #og-book .og-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
   #og-result{border-radius:12px;background:var(--mist);padding:5px 14px;margin:9px 0;overflow-wrap:anywhere}
   #og-result article{border-bottom:1px solid var(--line);padding-block:7px}
   #og-feedback{color:var(--rust);font-weight:bold}
   @media(max-width:775px){#og-book .og-grid{grid-template-columns:minmax(0,1fr)}}
   @media print{#og-book .og-row{display:none}}
   </style>
   <h2 id="og-title">My journey graph</h2>
   <p>Start at home (A) on a straight path heading east. Drag B, C or D, or edit their numbers. The clock starts at zero and keeps running.</p>
   <div class="og-row"><button class="btn soft" data-og-trip="0">Stop and return</button><button class="btn soft" data-og-trip="1">Change speed</button><button class="btn soft" data-og-trip="2">Turn twice</button><button class="btn soft" data-og-trip="3">Station return</button></div>
   <div class="og-grid"><div><svg id="og-chart" viewBox="0 0 400 270" aria-hidden="true"></svg><button id="og-compare" class="textbtn" aria-pressed="false">Compare speeds</button><p id="og-compare-note" role="status"></p></div>
   <div><div id="og-fields"><span></span><b>Time (s)</b><b>From home (m)</b><b>A</b><span>0</span><span>0</span>${rows}</div>
   <p>Use whole seconds up to 600 and distances from 0 to 2,000 metres.</p><p id="og-feedback" role="alert"></p></div></div>
   <div id="og-result" aria-live="polite" aria-atomic="true"></div>
   <p><b>Try this</b> · Go out, stop for exactly 10 seconds, then return home faster than you went out.</p>
   <div class="og-row"><button class="btn primary" id="og-check">Check my journey</button><button id="og-save" class="btn soft">Download graph</button></div>
   <p id="og-check-note" role="status"></p>
   <p class="fineprint">Your graph stays in this studio. You can also download a printable copy.</p>
   </section>`;
 }
 const text=(x,y,t)=>`<text x="${x}" y="${y}" font-size="16" text-anchor="middle" font-weight="bold" fill="#153448">${t}</text>`;
 const fmt=n=>String(Number(n.toFixed(3))).replace('-','−');
 function mount(){
  const book=document.getElementById('og-book');if(!book)return;
  const get=id=>book.querySelector('#og-'+id);
  const fields=[...book.querySelectorAll('input')],chart=get('chart'),msg=get('check-note'),out=get('result');
  const check=get('check'),save=get('save'),compare=get('compare'),compareNote=get('compare-note');
  let pts,drag,tickX,tickY;
  const line=(d,c='#acbfbf',w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const X=t=>52+314*t/(4*tickX),Y=d=>215-165*d/(4*tickY);
  function update(){
   msg.textContent='';compareNote.textContent='';
   pts=[[0,0],...[0,2,4].map(i=>[fields[i].valueAsNumber,fields[i+1].valueAsNumber])];
   let error='';
   fields.forEach((el,i)=>{
    const k=1+Math.floor(i/2),v=el.valueAsNumber;
    const ok=el.validity.valid&&(i%2||v>pts[k-1][0]);
    el.setAttribute('aria-invalid',String(!ok));
    if(!ok&&!error)error=!el.validity.valid?'Check the '+(i%2?'distance':'time')+' at '+names[k]+'. Use a whole number within the limits.':'Time at '+names[k]+' must be later than '+names[k-1]+'.';
   });
   get('feedback').textContent=error;
   check.disabled=save.disabled=!!error;
   if(error){out.innerHTML='';chart.style.opacity='.35';return;}
   chart.style.opacity='1';
   if(!drag){
    tickX=Math.max(1,Math.ceil(pts[3][0]/4));
    tickY=Math.max(1,Math.ceil(Math.max(...pts.map(p=>p[1]))/4));
   }
   let svg=text(156,22,'Distance from home (m)')+text(208,262,'Time (s)');
   for(let j=0;j<=4;j++){
    const x=X(j*tickX),y=Y(j*tickY);
    svg+=line('M'+x+' 50V215M52 '+y+'H366')+text(25,y+6,j*tickY)+text(x,241,j*tickX);
   }
   svg+=line('M52 50V215H366','#153448',2)+line('M'+pts.map(([t,d])=>X(t)+' '+Y(d)).join('L'),'#106d65',4);
   if(compare.getAttribute('aria-pressed')==='true'){
    const [firstTime,firstDistance]=pts[1];
    if(firstDistance===0)compareNote.textContent='Move B above the axis to compare the speed over A to B.';
    else{
     const speed=firstDistance/firstTime;
     for(const [factor,colour] of [[2,'#9d311b'],[0.5,'#4747a1']]){
      const t=Math.min(4*tickX,4*tickY/(speed*factor));
      svg+='<path d="M52 215L'+X(t)+' '+Y(t*speed*factor)+'" stroke="'+colour+'" stroke-width="3" stroke-dasharray="'+(factor===2?'10 4':'3 4')+'" fill="none"/>';
     }
     compareNote.textContent='From A to B, the speed is '+fmt(speed)+' m/s. The steeper dashed line is twice as fast ('+fmt(speed*2)+' m/s). The dotted line is half as fast ('+fmt(speed/2)+' m/s).';
    }
   }
   chart.innerHTML=svg+pts.map(([t,d],i)=>`<g transform="translate(${X(t)} ${Y(d)})" ${i?'data-og="'+i+'"':''}><circle r="14" fill="${i?'#ffda88':'#eff8f5'}" stroke="#173348" stroke-width="2"/>${text(0,5,names[i])}<circle r="22" fill="transparent"/></g>`).join('');
   let total=0;
   const steps=pts.slice(1).map(([t,d],i)=>{
    const [t0,d0]=pts[i],dt=t-t0,delta=d-d0,slope=delta/dt;
    total+=Math.abs(delta);
    const unit=delta===0?'Stopped':delta>0?'Away from home':'Towards home';
    return `<article><b>${names[i]} → ${names[i+1]} · ${unit}</b><br>Gradient = (${d} − ${d0}) ÷ (${t} − ${t0}) = ${fmt(delta)} ÷ ${dt} ${delta*1000%dt?'≈':'='} ${fmt(slope)} m/s. Speed ${fmt(Math.abs(slope))} m/s.</article>`;
   });
   const [time,end]=pts[3],distances=pts.slice(1).map(([t,d],i)=>Math.abs(d-pts[i][1]));
   out.innerHTML=steps.join('')+`<p><b>Distance travelled</b> · ${distances.join(' + ')} = ${total} m.<br><b>Displacement</b> · ${end} m${end?' east of home':' (back home)'}.<br><b>Average speed</b> · ${total} ÷ ${time} ${total*1000%time?'≈':'='} ${fmt(total/time)} m/s.</p><p>Gradient shows direction as well as rate. For speed, use its size. Count every leg for distance travelled. Displacement compares the start and end.</p>`;
  }
  book.querySelectorAll('[data-og-trip]').forEach(b=>b.onclick=()=>{
   const values=scenarios[+b.dataset.ogTrip].slice(1).flat();
   fields.forEach((el,i)=>el.value=values[i]);update();
  });
  compare.onclick=()=>{
   const show=compare.getAttribute('aria-pressed')!=='true';
   compare.setAttribute('aria-pressed',String(show));
   compare.textContent=show?'Hide comparison':'Compare speeds';
   update();
  };
  get('fields').oninput=update;
  chart.onpointerdown=e=>{
   const point=e.target.closest('[data-og]');
   if(!point||drag||check.disabled)return;
   const i=+point.dataset.og;
   drag={id:e.pointerId,i};chart.setPointerCapture(e.pointerId);
  };
  chart.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const i=drag.i;
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse());
   const x=Math.min(i<3?pts[i+1][0]-1:Math.min(600,4*tickX),Math.round((p.x-52)*4*tickX/314));
   const y=Math.min(2000,4*tickY,Math.round((215-p.y)*4*tickY/165));
   fields[2*i-2].value=Math.max(pts[i-1][0]+1,x);
   fields[2*i-1].value=Math.max(0,y);
   update();
  };
  chart.onlostpointercapture=()=>{drag=null;update();};
  check.onclick=()=>{
   const [,[b,x],[c,y],[d,z]]=pts;
   msg.textContent=!x?'Start by travelling away from home.':x!==y?'A stop needs a flat line. Match the distances at B and C.':c-b!==10?'Use the time difference from B to C. Aim for 10 seconds.':z?'Bring D down to zero metres.':d-c>=b?'The return covers the same distance. Give it less time.':'✓ You did it! The falling line is steeper than the rising line, so you returned faster.';
  };
  save.onclick=()=>{
   const page='<!doctype html><meta charset="utf-8"><title>My journey graph</title><style>body{font:16px/1.45 sans-serif;max-width:700px;margin:auto;padding:12px}svg{width:100%;max-height:330px}article{margin-bottom:8px}article,p{break-inside:avoid}</style><h1>My journey graph</h1><p>One straight path east from home. Coordinates in seconds and metres.</p><p>'+
    pts.map(([t,d],i)=>names[i]+' ('+t+', '+d+')').join(' · ')+'</p>'+chart.outerHTML+'<p>'+compareNote.textContent+'</p>'+out.innerHTML;
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));
   a.href=url;a.download='Journey-graph.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  update();
 }
 return {html,mount};
})();

// Hide one quantity at a time and derive it from the other two.
// Value, unit choice and unknown all travel in the standard studio save.
const ownSpeed=(()=>{
 const names=['Speed','Distance','Time'];
 const units=[['m/s','m','s',1],['m/s','m','min',60],['km/h','km','h',1],['km/h','km','min',1/60]];
 const fmt=n=>String(Number(n.toPrecision(7)));
 function html(){
  return `<section class="st-method" id="travel-lab" aria-labelledby="travel-title">
   <style>
    #travel-lab{margin-top:16px}
    #travel-lab label{font-weight:700}
    #travel-lab .travel-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;margin:15px 0}
    #travel-lab .line-input{display:block;width:100%;min-height:44px;font-size:max(16px,1rem);margin-top:5px}
    #travel-lab [aria-pressed=true]{background:var(--accent);color:white}
    #travel-lab input[readonly]{border:2px solid var(--accent);background:var(--tint);font-weight:700}
    #travel-steps{border-left:4px solid var(--accent);background:var(--mist);padding:14px}
    #travel-steps p{margin:4px 0}
   </style>
   <h2 id="travel-title">Find a missing value</h2>
   <p>Pick the quantity to find, then the units in your question. Type the other two values.</p>
   <input type="hidden" value="0"><input type="hidden" value="1">
   <fieldset><legend>Find</legend><div class="st-actions">${names.map((s,j)=>`<button class="btn soft" data-find="${j}">${s}</button>`).join('')}</div></fieldset>
   <fieldset><legend>Units in the question</legend><div class="st-actions">${units.map(([s,d,t],j)=>`<button class="btn soft" data-units="${j}">${d} · ${t} · ${s}</button>`).join('')}</div></fieldset>
   <div class="travel-fields">${[3,360,2].map((v,j)=>`<label>${names[j]} <span></span><input class="line-input" type="text" maxlength="16" inputmode="decimal" autocomplete="off" value="${v}"></label>`).join('')}</div>
   <div id="travel-steps" role="status" aria-atomic="true"></div>
   <div class="st-actions"><button class="textbtn" id="travel-reset">Restore the example</button></div>
  </section>`;
 }
 function mount(){
  const root=document.getElementById('travel-lab');
  const [mode,system,...inputs]=root.querySelectorAll('input');
  const result=root.querySelector('#travel-steps');
  if(!/^[012]$/.test(mode.value))mode.value='0';
  if(!/^[0-3]$/.test(system.value))system.value='1';
  function update(){
   const k=Number(mode.value),u=units[Number(system.value)],scale=u[3],base=u[1]==='m'?'s':'h';
   root.querySelectorAll('[data-find]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.find===mode.value)));
   root.querySelectorAll('[data-units]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.units===system.value)));
   let error='';
   const [s,d,t]=inputs.map((f,j)=>{
    f.readOnly=k===j;
    f.parentElement.querySelector('span').textContent='('+u[j]+')'+(f.readOnly?' · Answer':'');
    const str=f.value.trim().replace('٫','.').replace(/[٠-٩]/g,n=>String(n.charCodeAt(0)-1632));
    const value=Number(str);
    const valid=f.readOnly||(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(str)&&Number.isFinite(value)&&value>=0&&value<=1e12&&!(j===2&&!value)&&!(k===2&&!j&&!value));
    f.setAttribute('aria-invalid',String(!valid));
    if(!valid&&!error)error=names[j]+(j===2||k===2&&!j?' must be greater than zero.':' must be zero or greater.')+' Use a number up to 1 trillion.';
    return value;
   });
   function fail(message){result.textContent=message;inputs[k].value='';}
   if(error)return fail(error);
   const time=k===2?d/s:t*scale;
   const value=[d/time,s*time,time/scale][k];
   if(!Number.isFinite(value)||value>1e12||value<0||value>0&&value<1e-9)return fail('Try numbers closer in size.');
   inputs[k].value=fmt(value);
   const show=n=>(Number(fmt(n))===n?'= ':'≈ ')+fmt(n);
   const line=['Average speed = distance ÷ time','Distance = average speed × time','Time = distance ÷ average speed'][k];
   const convert=scale!==1&&k!==2?`<p>${fmt(t)} min ${scale>1?'×':'÷'} 60 ${show(time)} ${base}</p>`:'';
   const step=[`${fmt(d)} ${u[1]} ÷ ${fmt(time)} ${base} ${show(value)} ${u[0]}`,
    `${fmt(s)} ${u[0]} × ${fmt(time)} ${base} ${show(value)} ${u[1]}`,
    `${fmt(d)} ${u[1]} ÷ ${fmt(s)} ${u[0]} ${show(time)} ${base}`][k];
   const finish=scale!==1&&k===2?`<p>${fmt(time)} ${base} ${scale>1?'÷':'×'} 60 ${show(value)} min</p>`:'';
   result.innerHTML='<b>'+line+'</b>'+convert+'<p>'+step+'</p>'+finish;
  }
  root.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>{mode.value=b.dataset.find;update();});
  root.querySelectorAll('[data-units]').forEach(b=>b.onclick=()=>{system.value=b.dataset.units;update();});
  root.querySelector('#travel-reset').onclick=()=>{mode.value='0';system.value='1';inputs[1].value=360;inputs[2].value=2;update();};
  root.oninput=update;
  update();
 }
 return {html,mount};
})();
