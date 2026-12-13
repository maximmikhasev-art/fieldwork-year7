// Short, reversible investigations. Only the project records pupil progress.
// All scenes have a static final state and an equivalent text observation.
const discovery=(()=>{
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const dot=(x,y,r,c='#ffcb66')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const label=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="white" font-size="15" font-weight="bold">${t}</text>`;
 const move=(x,y,body)=>`<g transform="translate(${x} ${y})"><g data-glide="${x},${y}">${body}</g></g>`;
 const boat='<path d="M-23 0H23L12 10H-15Z" fill="#ffaf59"/><path d="M-2 -33V-3H-20ZM2 -26L19 -3H2Z" fill="#fff4dd"/>';
 const hill='<path d="M0 110L52 49 81 72 170 14 240 90V120H0Z" fill="#396885"/><path d="M0 120L88 68 133 103 200 57 240 80V120" fill="#237b78"/>';
 const labs={
 mathematics:['maths','With 20 m of fence, which pen gives the oryx most space?',['1 × 9','3 × 7','5 × 5'],i=>{
  const a=1+2*i,b=10-a;
  return [repeat(a*b,j=>move(120+(j%b-b/2)*17,48+(Math.floor(j/b)-a/2)*17,'<rect width="16" height="16" rx="2" fill="#72e1bd"/>'))+label(120,112,a*b+' m²'),
  a+' × '+b+' = '+a*b+' m². '+(i===2?'The square wins. Compare the long, thin pen.':'Same fence. Try a more square shape.')];
 }],
 physics:['physics2','A buggy starts at rest. Which net force gets it to the flag in 4 s? Mass 1 kg.',['1 N','2 N','3 N'],i=>{
  const d=8*(i+1);
  return ['<path stroke="#71c8ce" d="M10 80H230M142 80V14"/><path fill="#ff8568" d="M142 14h28l-9 9 9 9h-28Z"/>'+move(30+7*d,72,boat+dot(-12,4,6)+dot(11,4,6))+label(142,104,'16 m'),
  'After 4 s the buggy is at '+d+' m. '+['Short of the flag. Try doubling the force.','Right on the flag. What if the force increases?','Past the flag. Try less force.'][i]];
 }],
 chemistry:['chemistry','Can you turn ice into steam without losing a single particle? Closed container.',['Freeze','Melt','Boil'],i=>[
  '<rect x="12" y="7" width="216" height="106" rx="10" fill="none" stroke="#8acbdf"/>'+repeat(12,j=>move([87+j%4*22,34+j%6*33+(j<6?9:0),30+j%4*58+(j%3)*5][i],[48+Math.floor(j/4)*22,98-Math.floor(j/6)*19,20+Math.floor(j/4)*33+j%3*6][i],dot(0,0,9,'#73deef')+dot(-3,-3,2,'white'))),
  ['Ice has 12 particles in a regular pattern. Try melting it.','Liquid water still has 12, close together but less ordered. Try boiling.','All 12 are still here. Water vapour fills the container. Can you reverse it?'][i]]],
 biology:['biology2','Grass → rabbit → owl. If rabbits leave, what could reconnect this food chain?',['More grass','A grass-eating mouse','Another owl'],i=>[
  '<path stroke="#92efd0" stroke-width="3" stroke-dasharray="5 4" d="M42 57H95'+(i===1?'M145 57H195':'')+'"/><path d="M30 72L12 42 29 54 32 26 38 52 51 39 40 72Z" fill="#91da88"/>'+dot(208,54,22,'#d78260')+dot(199,51,8)+dot(217,51,8)+dot(199,51,4,'black')+dot(217,51,4,'black')+move(119,56,i===1?dot(0,0,15,'#ccc')+dot(-11,-11,8,'#eee')+dot(7,-3,3,'black'):label(0,4,'?'))+label(32,101,'Grass')+label(120,101,i===1?'Mouse':'Gap')+label(205,101,'Owl'),
  ['Grass supplies energy. Which animal can eat it?','Connected! This owl eats mice. Energy can pass from grass to mouse to owl.','Two hungry owls. Find prey that eats grass.'][i]]],
 english:['english','The boat ___ into the harbour. Can one verb make the arrival feel dangerous?',['glided','drifted','lurched'],i=>[
  '<rect width="240" height="120" fill="'+['#347792','#566c86','#343451'][i]+'"/>'+dot(188,29,16)+hill+'<rect y="82" width="240" height="38" fill="#174358"/>'+move(125,76,'<g transform="rotate('+[0,6,-22][i]+')">'+boat+'</g>')+repeat(6,j=>'<path d="M'+j*40+' 99q10 -'+[2,5,15][i]+' 20 0t20 0" stroke="#93ebee" fill="none"/>'),
  ['Glided suggests smooth, controlled movement. Try taking away control.','Drifted suggests the current is in charge. Can you make it sudden?','Lurched suggests sudden, unsteady movement. Try changing the mood back.'][i]]],
 geography:['geography','Two trails climb 100 m. Which has the gentler average gradient? Choose the horizontal distance.',['200 m','400 m','600 m'],i=>[
  hill+'<path d="M20 99H'+(80+i*60)+'V39Z" fill="#132e47" stroke="#ffd879" stroke-width="3"/>'+dot(20,99,5)+dot(80+i*60,39,5)+label(80+i*60,28,'100 m'),
  'Rise ÷ run = 1 in '+(2+i*2)+'. '+(i===2?'Gentlest of the three. Same climb spread over more ground.':'Try spreading the climb over more ground.')]],
 history:['history','A ceramic fragment turns up at Qalhat. Which clue best suggests overseas trade?',['Blue glaze','A ship design','Clay traced abroad'],i=>[
  move(120,55,'<path d="M-49 -36Q0 -23 49 -36L32 12 8 36 -30 17Z" fill="#ffc680"/><path d="M-46 -30Q0 -17 46 -30" stroke="#147999" stroke-width="7"/>'+(i===1?'<g transform="translate(0 6) scale(.65)">'+boat+'</g>':i===2?repeat(18,j=>dot(j*17%51-23,j*13%31-14,2,'#883e24')):''))+label(120,111,'Qalhat • model find'),
  ['Colour alone cannot locate the workshop. Try another clue.','A ship shows the design, but where did the material come from?','Foreign clay suggests movement. Trade is possible. A gift could travel too.'][i]]],
 ict:['computing','A loop draws two tiles each time. How many repeats fill all eight spaces exactly?',['Repeat 2','Repeat 4','Repeat 5'],i=>{
  const n=[4,8,10][i];
  return [repeat(8,j=>'<rect x="'+(20+j*25)+'" y="32" width="23" height="26" fill="none" stroke="#aae6eb"/>')+repeat(n,j=>move(32+j%8*25,j<8?45:84,dot(0,0,10,j>=8?'#ff906a':j%2?'#73e2c1':'#ffcb66')))+label(148,96,n+' tiles'),
  ['Four empty spaces. Try doubling the repeats.','Exactly eight! What happens with one more repeat?','Two extra tiles. How many repeats can you remove?'][i]];
 }],
 arabic:['arabic','Face the market ahead. Which sign takes you to the boat on your right?',['يسارًا','إلى الأمام','يمينًا'],i=>[
  '<path stroke="#548990" stroke-width="23" d="M120 120V15M20 65H220"/>'+hill.replaceAll('fill=', 'opacity=".22" fill=')+'<g transform="translate(208 60)">'+boat+'</g>'+move([32,120,206][i],[65,23,65][i],dot(0,0,11)+dot(0,0,5,'#14364b'))+label(120,110,'Start'),
  ['Left leads away from the boat. Try another sign.','Straight ahead takes you to the market. Try turning right.','Right takes you to the boat. Can you find the way straight ahead?'][i]]]
 };
 function mount(id){
  const [path,q,choices,scene]=labs[id],root=byId('discover');
  root.innerHTML='<div class="find-scene" aria-hidden="true"></div><div><strong>'+q+'</strong><div class="find-row">'+choices.map((c,i)=>'<button aria-pressed="false" '+(id==='arabic'?'lang="ar" dir="rtl"':'')+'>'+c+'</button>').join('')+'</div><div role="status"></div><button class="textbtn">Try the project · '+esc(missions[path].title)+'</button></div>';
  const frame=root.firstChild,buttons=[...root.querySelectorAll('[aria-pressed]')];
  function show(i,play){
   const [svg,note]=scene(i);
   const old=[...frame.querySelectorAll('[data-glide]')].map(el=>el.dataset.glide.split(',').map(Number));
   frame.innerHTML='<svg viewBox="0 0 240 120" width="240" height="120">'+svg+'</svg>';
   if(!play)return;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   root.querySelector('[role=status]').textContent=note;
   if(motionEnabled()&&!state.options.focus)frame.querySelectorAll('[data-glide]').forEach((el,j)=>{
    const [x,y]=el.dataset.glide.split(',').map(Number),[a,b]=id==='physics'?[30,y]:old[j]||[x,120];
    el.animate([{transform:'translate('+(a-x)+'px,'+(b-y)+'px)'},{transform:'translate(0,0)'}],{duration:id==='physics'?950:480,easing:id==='physics'?'cubic-bezier(.33,0,.67,.33)':'ease-out'});
   });
  }
  show(0,false);
  buttons.forEach((b,i)=>b.onclick=()=>show(i,true));
  root.querySelector('.textbtn').onclick=()=>openProject(path);
 }
 return {mount};
})();
