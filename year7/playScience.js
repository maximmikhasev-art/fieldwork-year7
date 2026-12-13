// Interactive extensions use only discrete, bounded model states. IDs in each
// choice row remain stable between renders so keyboard focus can be restored.
(()=>{
const num=(v,max,other=-1)=>Number.isInteger(v)&&v>=0&&v<=max?v:other;
const cycle=(n,k)=>Math.max(0,Math.floor(n)||0)%k;
const mode=(s,k)=>num(s?.v,k-1,0);
const verdict=(ok,message)=>({ok:Boolean(ok),message});
const no=message=>verdict(false,message),yes=message=>verdict(true,message);
const panel=body=>'<div class="ps-lab">'+body+'</div>';
const plate=(title,body)=>'<div class="ps-board"><div class="ps-label">'+title+'</div>'+body+'</div>';
const read=text=>'<p class="ps-read" role="status">'+text+'</p>';
const detail=text=>'<p class="ps-detail">'+text+'</p>';
const ribbon=text=>'<div class="ps-test">'+text+'</div>';
const flag=text=>'<div class="ps-plus">'+text+'</div>';
const choose=(key,s,label,items)=>'<div><b>'+label+'</b><div class="ps-row" role="group" aria-label="'+label+'">'+items.map((item,i)=>'<button type="button" data-ps="'+key+'" data-ps-i="'+i+'" aria-pressed="'+(s[key]===i)+'">'+item+'</button>').join('')+'</div></div>';
const step=(key,title)=>'<button class="ps-next" type="button" data-ps="'+key+'">'+title+'</button>';
const row=text=>'<div class="ps-row">'+text+'</div>';
function bind(fn){
 return (root,s,patch)=>root.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.ps,i=Number(b.dataset.psI);
  patch(fn?fn(key,i,s):{[key]:i});
 });
}
const svg=(w,h,label,body,cls='')=>'<svg class="'+cls+'" role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const text=(x,y,t,c='#173e4d',size=14,anchor='middle')=>'<text text-anchor="'+anchor+'" fill="'+c+'" x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="700">'+t+'</text>';
const circle=(x,y,r,f,st='none',sw=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+sw+'"/>';
const rect=(x,y,w,h,r,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>';
const line=(d,c,w=2,pattern='none')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+pattern+'"/>';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

// Two 20 kg buggies, both moving right at 4 m/s. Over 2 seconds every
// 10 N of steady resultant force changes the speed by exactly 1 m/s.
const presets=[[20,20],[40,20],[40,60],[60,60],[60,40],[20,40]];
function runs(s){
 const [a,d]=presets[s.v],b=20+20*s.sail,e=20+20*s.track;
 return {a,d,b,e,u:4+(a-d)/10,w:4+(b-e)/10,shift:e===60?-10:10};
}
function traces(u,w){
 const y=v=>126-v*13;
 return svg(344,157,'Buggy A and B both start at 4 metres per second. After two seconds A travels at '+u+' and B at '+w+' metres per second.',
 rect(0,0,344,157,10,'#fff')+
 seq(5,i=>line('M42 '+y(i*2)+'H266','#d6e2e7',1)+text(28,y(i*2)+5,i*2))+
 line('M42 15V126H266','#294857')+text(15,11,'m/s','#173e4d',11)+text(44,146,'0 s')+text(154,146,'1 s')+text(265,146,'2 s')+
 line('M42 74L266 '+y(u),'#006d69',5)+line('M42 74L266 '+y(w),'#c5551b',3,'7 4')+
 circle(42,74,4,'#183e49')+circle(266,y(u),5,'#006d69')+rect(263,y(w)-3,6,6,0,'#c5551b')+
 (u===w?text(302,y(u)+5,'A + B'):text(296,y(u)+5,'A','#006d69')+text(296,y(w)+5,'B','#a14516')));
}
const bugClean=s=>({v:mode(s,6),sail:num(s?.sail,2,0),track:num(s?.track,2,2),guess:num(s?.guess,2)});
addMission('physics2',{
 title:'Match the two speed traces',description:'Make two sail buggies move alike on different tracks.',action:'Test both buggies',
 init:n=>bugClean({v:cycle(n,6)}),clean:bugClean,
 render(s,done){
  const {a,d,b,e,u,w,shift}=runs(s);
  return panel(plate('Speed over two seconds',traces(u,w)+read('A · '+u+' m/s at the end &nbsp; B · '+w+' m/s at the end')+
    detail('Both start at 4 m/s to the right. Each has a mass of 20 kg. The forces stay steady.'))+
   ribbon('<b>Buggy A</b> has a sail force of '+a+' N to the right and resistance of '+d+' N to the left.')+
   (done?read('B · Sail '+b+' N and resistance '+e+' N.'): '<p>Give B a different sail force and resistance. Make the two lines overlap.</p>'+
   choose('sail',s,'B · Sail force to the right',['20 N','40 N','60 N'])+choose('track',s,'B · Resistance to the left',['20 N','40 N','60 N']))+
   (done?flag('With resistance changed to '+(e+shift)+' N, B would reach '+(w-shift/10)+' m/s.'):choose('guess',s,'What if B ran again with '+Math.abs(shift)+' N '+(shift>0?'more':'less')+' resistance and the same sail force?',['Slower finish','Same speed','Faster finish'])));
 },
 setup:bind((k,i)=>k==='guess'?{guess:i}:{[k]:i,guess:-1}),
 check(s){const {a,b,u,w,shift}=runs(s);
  if(a===b)return no('Give B a different sail force from A. Then adjust resistance.');
  if(w!==u)return no(w>u?'B finishes faster. Increase resistance or reduce the sail force.':'B finishes slower. Reduce resistance or increase the sail force.');
  if(s.guess<0)return no('The lines match. Predict what changing resistance would do to B.');
  if(s.guess!==(shift>0?0:2))return no('Resistance acts against the buggy. Imagine pushing against a stronger or weaker headwind.');
  return yes('Different forces gave the same resultant. With the new resistance, B would finish at '+(w-shift/10)+' m/s.');
 },
 hint:'Subtract resistance from sail force. Make the difference for B equal to the difference for A.',
 summary(s){const {a,b,d,e,u}=runs(s);return 'A used '+a+' − '+d+' N and B used '+b+' − '+e+' N. Both reached '+u+' m/s because the resultant forces matched.';}
});

// Parallel light rays approximate a distant Sun. Three named observatories
// line up with the three central paths. A fourth path misses the planet.
const sites=['North','Centre','South','Misses Earth'],moonY=[60,89,118,19];
const sunClean=s=>({v:mode(s,4),guess:num(s?.guess,3),open:s?.open===true&&num(s?.guess,3)>=0,aim:num(s?.aim,3)});
function sky(i,open){
 const y=moonY[i],cx=247;
 const hit=i!==3;
 const shadowAt=i===1?200:210;
 const stars=seq(28,n=>circle(6+((n*97)%319),9+((n*51)%149),n%3===0?1.3:.8,'#85a3bc'));
 const body=rect(0,0,330,172,10,'#12263f')+stars+
 circle(12,88,43,'#f89b47')+circle(12,88,36,'#ffda75')+
 seq(4,j=>line('M53 '+moonY[j]+'H190','#ebd494',1,'4 4'))+
 circle(cx,89,47,'#3488b6','#b8e6ef',2)+
 '<path d="M218 56l22-12 12 12-4 14-13 8-14-8Z M227 87l16-5 23 19-15 25-8-10-4-14Z M276 63l14 17-13 10-9-13Z" fill="#6dc39e"/>'+
 (open?'<path d="M131 '+(y-8)+'H'+(hit?shadowAt+2:310)+'v16H131Z" fill="#030b18" opacity=".89"/>':'')+
 circle(131,y,9,'#ddd8c4','#fff1d8')+circle(129,y-3,2.8,'#9c9a94')+
 seq(3,j=>circle(j===1?200:210,moonY[j],5,open&&i===j?'#081b2a':'#ffd77e','#fff',1.8)+rect(219,moonY[j]-10,64,20,6,'#163a54')+text(251,moonY[j]+5,sites[j],'#fff',13))+
 text(31,155,'Sun','#ffdd91',14)+text(131,155,'Moon','#eee',14)+text(247,155,'Earth','#c4e7ff',14);
 return svg(330,172,'Sun on the left. Moon '+(i===3?'above Earth':'level with the '+sites[i].toLowerCase()+' station')+'. Three stations on Earth are marked north, centre and south. Light travels to the right.',body);
}
function facing(i){
 const body=rect(0,0,330,101,9,'#18344e')+
 seq(3,j=>circle(55+110*j,38,25,'#ffd170','#ffb44c',3)+(i===j?circle(55+110*j,38,25,'#13243a'):'')+
 text(55+110*j,88,sites[j],'#fff'));
 return svg(330,101,'Model skies from the three stations. '+(i===3?'All see the Sun.':sites[i]+' sees a dark disc.'),body);
}
const target=s=>(s.v+1)%3;
addMission('science',{
 title:'Catch the Moon’s shadow',description:'Predict the dark station, then steer a model eclipse to a new one.',action:'Check my alignment',
 init:n=>sunClean({v:[0,3,1,2][cycle(n,4)]}),clean:sunClean,
 render(s,done){
  const i=s.open&&s.aim>=0?s.aim:s.v;
  return panel(plate('Light travels from left to right',sky(i,s.open)+detail('Simplified side view. The dots are three stations. The light rays are parallel in this model.'))+
  (!s.open?choose('guess',s,'Where will the Moon’s dark shadow fall?',sites)+(s.guess>=0?row(step('observe','Reveal the station views')):''):
   plate('What the three stations see',facing(i)+read(i===3?'All three stations see the Sun.':sites[i]+' is in shadow.'))+
   (done?'':detail('First prediction · '+sites[s.guess]+'. First result · '+sites[s.v]+'.')+
   choose('aim',s,'Now put the shadow on the '+sites[target(s)].toLowerCase()+' station.',['Upper path','Middle path','Lower path','Above Earth']))));
 },
 setup:bind((k,i)=>k==='observe'?{open:true}:{[k]:i}),
 check(s){
  if(!s.open)return no('Choose a landing point and reveal the views. An unexpected result is a useful clue.');
  if(s.aim!==target(s))return no('Line up the Moon with the '+sites[target(s)].toLowerCase()+' station. Follow a horizontal line back towards the Sun.');
  return yes('That station sees a solar eclipse. A change in the Moon’s path changes where its shadow falls.');
 },
 hint:'Trace a horizontal line from the Moon to the right. A path above the top of Earth misses every station.',
 summary:s=>'The first shadow result was “'+sites[s.v]+'”. I moved the Moon to put the '+sites[target(s)].toLowerCase()+' station in shadow.'
});

// Casting is a reversible rearrangement of a fixed collection of 18 dots.
// Rows are stored from top to bottom. Each mould uses the same 18 positions.
const moulds=['Block','Tower','Pyramid','Boat'];
const patterns=[[6,6,6],[3,3,3,3,3,3],[2,4,5,7],[3,1,8,6]];
const castClean=s=>{
 const count=num(s?.count,2),phase=count<0?0:num(s?.phase,2,0),shape=num(s?.shape,3);
 return {v:mode(s,4),count,phase:phase===2&&shape<0?1:phase,shape,reverse:num(s?.reverse,2)};
};
function casting(s){
 const liquid=s.phase===1,shape=s.phase===2?s.shape:s.v;
 const rows=patterns[shape];
 let body=rect(0,0,332,157,11,'#1b3850')+rect(26,134,280,5,2,'#90b6bf');
 if(liquid)body+='<path d="M46 32L63 132H269L286 32" fill="none" stroke="#b8eef5" stroke-width="5"/>';
 let j=0;
 for(let row=0;row<rows.length;row++)for(let col=0;col<rows[row];col++,j++){
  const x=liquid?83+(j%9)*20+(j>=9?6:0):166+20*(col-(rows[row]-1)/2);
  const y=liquid?119-Math.floor(j/9)*20+(j%3)-1:123-(rows.length-row-1)*20;
  body+=circle(x,y,9,liquid?'#efad4d':'#73d4ca','#eafffa',1.1)+circle(x-3,y-3,2,'#fff');
 }
 return svg(332,157,liquid?'Liquid. All particles are together at the bottom of the container.':'Solid in the '+moulds[shape].toLowerCase()+' shape.',body);
}
addMission('chemistry',{
 title:'Cast a new shape',description:'Turn a solid into your own sculpture without losing a particle.',action:'Check my sculpture',
 init:n=>castClean({v:cycle(n,4)}),clean:castClean,
 render(s,done){
  return panel(plate(s.phase===1?'Liquid':moulds[s.phase===2?s.shape:s.v]+' · Solid',casting(s)+detail('A closed model starts with 18 particles. Each dot stands for one particle.'))+
   (done?read('The '+moulds[s.v].toLowerCase()+' became a '+moulds[s.shape].toLowerCase()+'. All 18 particles remain.'):
   choose('count',s,'How many particles will the new shape have?',['12','18','24'])+
   (s.phase===0?(s.count<0?detail('Predict a count, then melt the solid.'):row(step('melt','Melt the solid'))):
    s.phase===1?choose('shape',s,'Choose a mould different from the first.',moulds)+(s.shape>=0?row(step('cool','Cool in this mould')):''):
    row(step('melt','Melt again'))+choose('reverse',s,'How could you recover the original shape?',['Add new particles','Shrink each particle','Melt and use the original mould']))));
 },
 setup:bind((k,i)=>k==='melt'?{phase:1,shape:-1,reverse:-1}:k==='cool'?{phase:2}:{[k]:i}),
 check(s){
  if(s.phase!==2)return no('Choose your prediction, melt the solid and cool it in a different mould.');
  if(s.shape===s.v)return no('That matches the original shape. Melt once more and try a different mould.');
  if(s.count!==1)return no('Count the dots in your sculpture. You can revise the count. Nothing escaped from the model.');
  if(s.reverse!==2)return no('You only need the same 18 particles. What lets you move them into the first mould?');
  return yes('The new solid uses all 18 particles. Melting and freezing again can restore the original shape.');
 },
 hint:'Melting lets particles move past each other. The particles do not shrink or disappear.',
 summary:s=>'I changed a '+moulds[s.v].toLowerCase()+' into a '+moulds[s.shape].toLowerCase()+' and conserved all 18 particles.'
});

// Each molecule palette has unique atom counts for any multiset. Water is
// identified by H, carbon dioxide by C and nitrogen by N. O remains for O₂.
const formulas=['O₂','H₂O','CO₂','N₂'],symbols=['OO','HOH','OCO','NN'];
const colours={O:'#ac402e',N:'#2c619f',C:'#263648',H:'#006758'};
function atomPic(i){
 const list=[...symbols[i]];
 const atoms=list.map((a,k)=>[a,47+(k-(list.length-1)/2)*29,i===1&&k===1?16:28]);
 const bonds=line(atoms.map(([a,x,y],k)=>(k?'L':'M')+x+' '+y).join(' '),'#8eb0bb',5);
 return svg(94,46,formulas[i],bonds+atoms.map(([a,x,y])=>circle(x,y,13,colours[a],'white',1.1)+text(x,y+5,a,'white',15)).join(''));
}
const cleanList=(a,n)=>Array.isArray(a)?a.filter(i=>num(i,3)>=0).slice(0,n):[];
function mixClean(s){
 const v=mode(s,3),n=v+3,secret=cleanList(s?.secret,n),hidden=Boolean(s?.hidden===true&&secret.length===n&&new Set(secret).size>1);
 return {v,secret,hidden,copy:hidden?cleanList(s?.copy,n):[]};
}
const counts=list=>['H','C','O','N'].map(x=>list.reduce((a,i)=>a+[...symbols[i]].filter(ch=>ch===x).length,0));
const tally=list=>'<div class="ps-tally">'+counts(list).map((v,i)=>'<b>'+['H','C','O','N'][i]+' · '+v+'</b>').join('')+'</div>';
const pretty=list=>formulas.map((f,i)=>list.includes(i)?list.filter(j=>j===i).length+' × '+f:'').filter(Boolean).join(', ');
addMission('chemistry2',{
 title:'Crack the atom code',description:'Hide a mixture and rebuild it from a tally of its atoms.',action:'Check the reconstruction',
 init:n=>mixClean({v:cycle(n,3)}),clean:mixClean,
 render(s,done){
  const n=s.v+3,list=s.hidden?s.copy:s.secret;
  return panel((s.hidden?plate('Secret tally',tally(s.secret)+(done?'':detail('Work alone or swap with a partner. Use the atom counts to rebuild the '+n+' molecules. Order does not matter.'))):ribbon('Design a mixture with <b>'+n+' molecules</b>. Use at least two different kinds. Then hide your design.'))+
    plate((s.hidden?'Rebuilt sample':'My sample')+' · '+list.length+' of '+n,'<div class="ps-plates">'+seq(n,i=>'<span>'+(list[i]===undefined?'Empty':atomPic(list[i])+formulas[list[i]])+'</span>')+'</div>'+tally(list))+
    (done?'':(list.length<n?'<div><b>Add a molecule</b>'+row(formulas.map((f,i)=>'<button type="button" data-ps="add" data-ps-i="'+i+'" aria-label="Add '+f+'">'+atomPic(i)+f+'</button>').join(''))+'</div>':'')+
    (list.length?row(step('undo','Undo last molecule')):'')+
    (s.hidden?row(step('reset','Design another mixture')):list.length===n?(new Set(list).size>1?row(step('hide','Hide and solve')):flag('One kind gives a pure substance. Undo the last and add a different kind.')):'')));
 },
 setup:bind((k,i,s)=>{
  if(k==='hide')return {hidden:true,copy:[]};
  if(k==='reset')return {hidden:false,copy:[],secret:[]};
  const key=s.hidden?'copy':'secret';
  return {[key]:k==='undo'?s[key].slice(0,-1):s[key].concat(i)};
 }),
 check(s){
  if(!s.hidden)return no('Complete a mixture and hide it first.');
  if(s.copy.length<s.v+3)return no('Fill the empty spaces. Compare the two atom counts as you go.');
  const a=counts(s.secret),b=counts(s.copy),i=b.findIndex((v,j)=>v!==a[j]);
  if(i>=0)return no('Check '+['hydrogen (H)','carbon (C)','oxygen (O)','nitrogen (N)'][i]+'. The secret has '+a[i]+' and your sample has '+b[i]+'. Undo molecules to adjust your mix.');
  return yes('All four atom totals match. You reconstructed the mixture from its clues.');
 },
 hint:'Only water has H. Only carbon dioxide has C. Count those first, then find the oxygen and nitrogen pairs.',
 summary:s=>'I reconstructed '+pretty(s.secret)+' using the number of each type of atom.'
});

// Compare two specific textbook models. A single distinguishing feature must
// be justified before pupils can keep their identification in the journal.
const cells=['Cheek cell','Underground root cell','Green leaf cell'];
const parts=['Nucleus','Cell wall','Chloroplasts'];
const challenges=[[0,1,1],[1,2,2],[1,0,1],[2,1,2]];
const cellClean=s=>({v:mode(s,4),lens:num(s?.lens,2),pick:num(s?.pick,1)});
function microscope(c,lens){
 // All layers are shown within a neutral circular field of view. We deliberately
 // keep size and shape hidden until switching to the whole-cell illustration.
 const whole=lens===3,plant=c>0;
 const base=circle(140,92,85,'#dff2ee','#173d4d',7)+circle(140,92,78,'#fff');
 const outline=whole?(plant?rect(88,35,104,112,13,'#ade4d0'):circle(140,92,56,'#f6dbb3')):'';
 const dots=seq(9,i=>circle(99+((13*i)%87),64+((19*i)%55),3,'#c1dddb'));
 const wall=plant&&(whole||lens===1)?'<rect x="88" y="35" width="104" height="112" rx="13" fill="none" stroke="#14745c" stroke-width="6"/>':'';
 const chl=c===2&&(whole||lens===2)?seq(8,i=>'<g transform="translate('+(105+23*(i%4))+' '+(i<4?55:128)+') rotate('+(i%2?24:-15)+')"><ellipse rx="10" ry="6" fill="#3a7a26"/>'+line('M-5 0H5','#caea86')+'</g>'):'';
 const nuc=whole||lens===0?circle(133,92,18,'#67439e','#492578',2)+circle(139,87,7,'#ab8ccb'):'';
 return svg(280,184,lens<0?'Choose a feature to reveal.':whole?cells[c]:layer(c,lens),base+outline+dots+wall+chl+nuc+(lens<0?text(140,109,'?','#34626e',52):''),'ps-lens');
}
function layer(c,l){
 const shown=l===0||l===1&&c>0||l===2&&c===2;
 return parts[l]+(shown?' visible':' absent in this model');
}
addMission('biology',{
 title:'The missing slide label',description:'Pick the one feature that tells two possible cells apart.',action:'File my identification',
 init:n=>cellClean({v:cycle(n,4)}),clean:cellClean,
 render(s,done){
  const [a,b]=challenges[s.v];
  return panel((done?'':ribbon('The label fell off a model cell. The two possible labels are <b>'+cells[a].toLowerCase()+'</b> and <b>'+cells[b].toLowerCase()+'</b>. Each filter shows just one feature.'))+
   plate(done?cells[b]+' · full model':'Mystery slide',microscope(b,done?3:s.lens)+(!done&&s.lens>=0?read(layer(b,s.lens)):'')+detail('Simplified diagram. Grey dots show the background.'))+
   (done?read('Evidence · '+layer(b,s.lens)):choose('lens',s,'Which feature can settle the case?',parts)+(s.lens>=0?choose('pick',s,'What label fits the evidence?',s.v<2?[cells[a],cells[b]]:[cells[b],cells[a]]):'')));
 },
 setup:bind((k,i)=>k==='lens'?{lens:i,pick:-1}:{pick:i}),
 check(s){
  const [a,b,l]=challenges[s.v];
  if(s.lens===-1)return no('Choose a feature to reveal the evidence.');
  if(s.lens!==l)return no(s.lens===0?'Both models contain a nucleus. Find a feature that just one has.':s.lens===1?'Both plant cells have a wall. Consider which one absorbs sunlight.':'Neither of these cells has chloroplasts. What surrounds a plant cell?');
  if(s.pick<0)return no('Now choose the cell that fits what the filter shows.');
  if(s.pick!==(s.v<2?1:0))return no(l===1?'The root cell is a plant cell with a wall. A cheek cell has no cell wall.':'The green leaf cell uses chloroplasts to absorb light. The underground root in this model lacks them.');
  return yes('The '+cells[b].toLowerCase()+' fits. '+layer(b,l)+'. The other possible cell has a different result.');
 },
 hint:'Both plant cells have a cell wall. Of these three cells, only the green leaf cell has chloroplasts.',
 summary(s){const [,b,l]=challenges[s.v];return 'I identified the '+cells[b].toLowerCase()+'. My evidence was the '+(b===0||b===1&&l===2?'absence':'presence')+' of '+parts[l].toLowerCase()+'.';}
});

// The two food chains represent an imaginary wadi. A replacement works only
// if it connects the producer to the eater on the broken branch.
const nodes=['Grass','Locust','Lizard','Mouse','Owl'];
const replacements=['Grasshopper','Gecko','Gerbil'];
const facts=['Eats grass. Eaten by lizards.','Eats locusts. Eaten by owls.','Eats grass seeds. Eaten by owls.'];
const lossClean=s=>({v:mode(s,3),guess:num(s?.guess,2),open:s?.open===true&&num(s?.guess,2)>=0,repair:num(s?.repair,2)});
function foodWeb(s){
 const missing=s.v+1,live=s.open,done=live&&s.repair===s.v;
 const loc=[[45,95],[120,42],[223,42],[165,144],[306,95]];
 const shapes=[
 '<path d="M-17 12L-24 -9 -8 4 -7 -15 1 5 11 -17 12 3 23 -7 17 12Z" fill="#4e8d37"/>',
 '<ellipse rx="16" ry="6" fill="#c38827"/>'+circle(13,-3,6,'#946415')+line('M0 0L-8 -10 -19 10M11 1L21 8M13 -3L24 -12','#715326',2),
 line('M-1 0Q-16 3 -24 -10M7 1L14 10M5 0L10 -10M-7 0L-12 9M-7 0L-12 -10','#267452',4)+'<ellipse rx="15" ry="6" fill="#488451"/>'+circle(14,0,6,'#488451')+circle(16,-2,1.4,'#fff'),
 line('M-7 2Q-24 -12 -26 3','#ae7553')+'<ellipse rx="14" ry="9" fill="#8e766b"/>'+circle(7,-8,6,'#754d41')+circle(9,-8,3,'#f8c1b0')+circle(13,0,5,'#9b7766')+circle(13,-2,1.4,'#172f39'),
 '<path d="M-13 -13L0 -5 13 -13V4A13 13 0 0 1 -13 4Z" fill="#824527"/>'+seq(2,i=>circle(-6+i*12,-1,6,'#f7d28e')+circle(-6+i*12,-1,3,'#1f3848'))+'<path d="M-4 5L0 10 4 5Z" fill="#f4a549"/>'
 ];
 const edge=[[0,1],[1,2],[2,4],[0,3],[3,4]].map(([a,b])=>{
   const [x,y]=loc[a],[x2,y2]=loc[b],dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)-64;
   const off=live&&!done&&(a===missing||b===missing),colour=off?'#a65331':'#0c7066';
   return '<g transform="translate('+x+' '+y+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+') translate(32 0)">'+line('M0 0H'+(len-3),colour,2.7,off?'4 3':'none')+(off?line('M'+(len/2-5)+' -5l10 10m-10 0l10 -10',colour,2):'<path d="M'+len+' 0l-9 -5v10Z" fill="'+colour+'"/>')+'</g>';
 }).join('');
 const icons=loc.map(([x,y],i)=>{
   const lost=live&&missing===i;
   return '<g transform="translate('+x+' '+y+')">'+circle(0,0,26,lost?(done?'#cef4dd':'#fce6ce'):'#fff')+
    (lost&&!done?text(0,9,'×','#953c21',28):shapes[i])+
    text(0,i===1||i===2?-28:39,lost?(done?replacements[s.v]:'Gap'):nodes[i],'#183c4c',13)+'</g>';
 }).join('');
 return svg(350,192,'Energy moves from grass through locust and lizard to owl, or from grass seeds through mouse to owl.'+(live?' '+nodes[missing]+' missing.'+(done?' Replaced by '+replacements[s.v]+'.':''):''),edge+icons);
}
addMission('biology2',{
 title:'Repair a food route',description:'Predict which route breaks and find another link to feed the owl.',action:'Check my food web',
 init:n=>lossClean({v:cycle(n,3)}),clean:lossClean,
 render(s,done){
  const ready=s.repair===s.v;
  return panel(plate('Wadi food web · model',foodWeb(s)+detail('Arrows point from food to eater. The mouse eats grass seeds.'))+
    (!s.open?choose('guess',s,'Suppose the '+nodes[s.v+1].toLowerCase()+' disappears. Which route still feeds the owl?',['Via lizard','Via mouse','Neither'])+(s.guess>=0?row(step('simulate','Test the loss')):''):
    (done?read('Both routes work with the '+replacements[s.v].toLowerCase()+'.'):
     ribbon('The '+nodes[s.v+1].toLowerCase()+' is missing. '+(s.guess===(s.v===2?0:1)?'Your prediction fits. ':'Trace the solid arrows. ')+'The owl still gets food via the '+(s.v===2?'lizard':'mouse')+'.')+
     choose('repair',s,'Which animal can fill this gap in the model?',replacements.map((name,i)=>name+'<span>'+facts[i]+'</span>'))+
     (s.repair<0?'':read(ready?'Both routes are complete.':'This animal cannot connect both sides of the gap.')))));
 },
 setup:bind((k,i)=>k==='simulate'?{open:true}:{[k]:i}),
 check(s){return !s.open?no('Make a prediction, then test the loss.'):s.repair<0?no('Choose an animal to fill the missing link.'):s.repair!==s.v?no('Check what the animal eats and what eats it. Both arrows must work.'):yes('Both routes work again in this model. The '+replacements[s.v].toLowerCase()+' gets energy from its food and passes it on to its eater.');},
 hint:'Follow each chain from grass to owl. The replacement must eat what came before it and be eaten by what comes next.',
 summary:s=>'I filled the '+nodes[s.v+1].toLowerCase()+' gap with a '+replacements[s.v].toLowerCase()+'. The owl has two food routes again.'
});
})();
