// A one-dimensional journey. Every new graph is local to this open activity.
// Native number fields and dragging use the same points and arithmetic.
const ownGraph=(()=>{
 const names='ABCD';
 const scenarios=[
  [[0,0],[20,60],[30,60],[60,0]],
  [[0,0],[10,20],[20,60],[40,100]],
  [[0,0],[30,120],[50,40],[60,60]]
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
   <div class="og-row"><button class="btn soft" data-og-trip="0">Stop and return</button><button class="btn soft" data-og-trip="1">Change speed</button><button class="btn soft" data-og-trip="2">Turn twice</button></div>
   <div class="og-grid"><div><svg id="og-chart" viewBox="0 0 400 270" aria-hidden="true"></svg></div>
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
  const check=get('check'),save=get('save');
  let pts,drag,tickX,tickY;
  const line=(d,c='#acbfbf',w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const X=t=>52+314*t/(4*tickX),Y=d=>215-165*d/(4*tickY);
  function update(){
   msg.textContent='';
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
    pts.map(([t,d],i)=>names[i]+' ('+t+', '+d+')').join(' · ')+'</p>'+chart.outerHTML+out.innerHTML;
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));
   a.href=url;a.download='Journey-graph.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  update();
 }
 return {html,mount};
})();
