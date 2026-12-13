// Biology. The diagrams are simplified comparisons, not microscopy or population forecasts.
(() => {
  const tip = message => ({ok:false,message});
  const ok = message => ({ok:true,message});
  const numberList=(a,n)=>Array.isArray(a)?[...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<n))]:[];
  const toggle=(a,i)=>a.includes(i)?a.filter(j=>j!==i):[...a,i];
  const bind = (root,fn)=>root.querySelectorAll('[data-by]').forEach(b=>b.onclick=()=>fn(b.dataset.by,Number(b.dataset.i)));
  const control=(key,i,active,label,style='by-select')=>'<button type="button" class="'+style+'" data-by="'+key+'" data-i="'+i+'" aria-pressed="'+active+'">'+label+'</button>';
  const mark=on=>'<span aria-hidden="true" class="by-check">'+(on?icon('tick'):'')+'</span>';
  const checked=(key,i,on,title,symbol='',wide=false)=>control(key,i,on,mark(on)+symbol+'<span>'+title+'</span>','by-select'+(wide?' by-wide':''));
  const panel=(left,right)=>'<div class="by-lab">'+left+'<div>'+right+'</div></div>';
  const svg=(w,h,description,art,cls='')=>'<svg viewBox="0 0 '+w+' '+h+'" '+(description?'role="img" aria-label="'+esc(description)+'"':'aria-hidden="true"')+' class="'+cls+'" xmlns="http://www.w3.org/2000/svg">'+art+'</svg>';
  const place=(x,y,body,rot=0,scale=1)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+scale+')">'+body+'</g>';
  const captions=(text)=>'<p class="by-caption" role="status">'+esc(text)+'</p>';
  const label=(x,y,t,sz=15)=>'<text x="'+x+'" y="'+y+'" fill="#172f39" text-anchor="middle" font-size="'+sz+'" font-weight="700">'+esc(t)+'</text>';

  // Match callout icons to the silhouettes in the two cell diagrams.
  const nucleus='<circle r="20" fill="#9b83bd" stroke="#503871" stroke-width="2"/><circle cx="4" cy="2" r="8" fill="#5c3e88"/><path d="M-13 -3Q-11 -13 -2 -13M-13 6L-11 9" fill="none" stroke="#d9cdf4" stroke-width="3" stroke-linecap="round"/>';
  const chloroplast='<ellipse rx="13" ry="7.5" fill="#90bd46" stroke="#315f25" stroke-width="1.9"/><path d="M-7 -2H-3M-7 1H-3M-2 4H3M0 -4H5M3 0H9M4 3H8" stroke="#255929" stroke-width="1.8" stroke-linecap="round"/>';
  const mitochondrion='<path d="M-12 0C-10 -9 14 -9 12 3C12 10 7 7 2 6S-12 9 -12 0Z" fill="#f3ae76" stroke="#9c451d" stroke-width="1.6"/><path d="M-8 -1L-5 3L-1 -3L3 3L6 -2L8 3" stroke="#913f20" fill="none" stroke-width="1.5"/>';
  const membrane='<path d="M-11 -6Q-1 -9 0 -2T12 1" stroke="#924668" stroke-width="2.4" fill="none"/>';
  const wall='<path d="M-10 8V-6H10" stroke="#406f42" stroke-width="6" fill="none" stroke-linejoin="round"/>';
  const cytoplasm='<path d="M-11 -4Q-8 -12 2 -10Q16 -6 8 5Q5 12 -5 8Q-12 6 -11 -4Z" fill="#f9d8b6" stroke="#8e4c32" stroke-width="1.6"/><g fill="#8e4c32"><circle cx="-5" cy="0" r="1.8"/><circle cx="4" cy="-4" r="1.5"/><circle cx="2" cy="4" r="1.3"/></g>';
  const structures=['Nucleus','Cell wall','Cytoplasm','Chloroplasts','Cell membrane'];
  const symbols=[place(0,0,nucleus,0,.51),wall,cytoplasm,place(0,0,chloroplast,0,.86),membrane];
  const keyPic=i=>svg(26,26,'',place(13,13,symbols[i]),'by-key');
  const notes=['The nucleus holds genetic information.','The thick outer wall supports the cell.','Many chemical reactions happen in the cytoplasm.','Chloroplasts contain the green pigment chlorophyll.','The thin cell membrane controls what enters and leaves.'];
  function cell(kind,selected=[],lit=false) {
    const plant=kind!=='cheek',leaf=kind==='leaf';
    const on=i=>selected.includes(i);
    const outline=plant?'M24 21H150Q164 21 164 36V121Q164 137 150 137H31Q16 137 16 120V36Q16 21 24 21Z':'M16 63C26 18 72 3 118 26S173 81 154 112Q126 151 74 139Q8 129 16 63Z';
    const edge='M24 13H150Q172 13 172 36V121Q172 145 150 145H31Q8 145 8 120V36Q8 13 24 13Z';
    const [nx,ny]=plant?[48,79]:[81,73];
    const highlight='fill="none" stroke="#aa5506" stroke-width="3.2" stroke-dasharray="5 3"';
    let art='';
    if(plant)art+='<path d="'+edge+'" fill="#a4c979" stroke="#3b6741" stroke-width="5.5"/>'+(on(1)?'<path d="'+edge+'" '+highlight+'/>':'');
    const inner=on(2)?'#ffca71':'#f8dfc5';
    art+='<path d="'+outline+'" fill="'+inner+'" stroke="#8b3e68" stroke-width="2.6"/>';
    if(on(4))art+='<path d="'+outline+'" '+highlight+'/>';
    const dots=plant?[[30,52],[44,44],[40,106],[120,35],[54,123],[136,126],[140,99],[151,50],[60,56],[144,79]]:[[28,65],[41,59],[54,99],[88,110],[140,111],[125,82],[53,78],[63,39],[102,44],[116,114],[87,125],[137,64],[109,95]];
    dots.forEach(([x,y])=>{art+='<circle cx="'+x+'" cy="'+y+'" r="1.6" fill="#a36b4c"/><circle cx="'+(x+4)+'" cy="'+(y+4)+'" r="1.2" fill="#a36b4c"/>';});
    if(plant)art+='<path d="M77 48C101 38 131 44 135 57S144 103 123 112S67 119 71 100Q74 78 68 64Q63 53 77 48Z" fill="#bce4ec" stroke="#4b8394" stroke-width="1.5"/><path d="M81 54Q104 44 124 54" stroke="#e9faff" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    art+=place(nx,ny,nucleus);
    if(on(0))art+='<circle cx="'+nx+'" cy="'+ny+'" r="24" '+highlight+'/>';
    (plant?[[39,35,12],[151,87,-77],[84,124,-6]]:[[44,47,-42],[119,53,27],[49,113,12],[132,92,-40]]).forEach(([x,y,a])=>{art+=place(x,y,mitochondrion,a,.86);});
    if(leaf)[[29,105,82],[65,34,0],[98,32,-5],[139,38,20],[151,60,85],[145,110,-60],[116,124,0],[53,117,14 ]].forEach(([x,y,a])=>{
      art+=place(x,y,(lit?'<ellipse rx="17" ry="12" fill="#ffdc77"/>':'')+chloroplast+(on(3)?'<ellipse rx="15.2" ry="10" '+highlight+'/>':''),a,.92);
    });
    return art;
  }
  function figure(type,sel=[]) {
    const desc=type==='cheek'?'A cell with a thin membrane, cytoplasm and a nucleus. No wall or chloroplasts are visible.':type==='leaf'?'This green leaf cell has a nucleus, membrane, cytoplasm, large vacuole, chloroplasts and a thick cell wall.':'A cell with a nucleus, a thin membrane, a thick outer wall, cytoplasm and a large vacuole. No chloroplasts are visible.';
    return svg(180,158,desc,cell(type,sel));
  }
  function selectedLight(s) {
    const bright=s.lamp===1;
    const sun=bright?'<path d="M56 26L104 52M49 36L80 79M31 46L52 113" stroke="#d08a16" stroke-width="2.4" stroke-dasharray="6 4"/><circle cx="32" cy="24" r="14" fill="#ffcd5e" stroke="#c07d23" stroke-width="2"/><path d="M32 2V7M32 41V46M10 24H15M49 24H54M16 8L20 12M45 36L49 40M16 40L20 36M45 12L49 8" stroke="#ab621b" stroke-width="2.4"/>':'<path d="M18 3Q15 40 48 28A18 18 0 1 1 18 3Z" fill="#6c76a7"/>';
    return '<figure class="by-scope">'+svg(260,160,bright?'Light reaches the leaf cell. The green ovals have a yellow glow.':'The leaf cell is in darkness.',sun+place(65,0,cell('leaf',[],bright)),'by-sun')+
      '<div class="by-shutter">'+['In darkness','In sunlight'].map((t,i)=>control('lamp',i,+(s.lamp||0)===i,t)).join('')+'</div>'+
      captions(bright?'The green ovals glow where light is absorbed.':'The green ovals are still there in darkness.')+'</figure>';
  }

  register('biology',{
    skill:'Animal and plant cells',hook:'Can you spot a plant cell?',summary:'Compare a leaf with a cheek, switch on sunlight and solve a mystery about a root.',
    souvenir:'Two mystery cells identified',
    recap:'Plant cells have a supporting cell wall outside the membrane. Many cells in green leaves also have chloroplasts that absorb light for photosynthesis.',
    takeaway:()=> 'I recognised the underground root cell by its thick cell wall, even though it had no chloroplasts.',
    steps:[
      {title:'What do the two cells share?',instruction:'Choose all the parts shown in both cells. Each choice highlights a part wherever it appears. Tap again to remove it.',
        hint:'The thick outer wall belongs to the leaf cell. Look just inside it for the thin membrane.',
        help:'Both diagrams have a purple nucleus, pale cytoplasm around it and a thin cell membrane. The thick wall and green ovals are only in this leaf cell.',
        render(s){
          const a=numberList(s.shared,5);
          const side='<figure class="by-scope"><div class="by-ant">'+['cheek','leaf'].map((t,i)=>'<div><b>'+['Cheek cell','Leaf cell'][i]+'</b>'+figure(t,a)+'</div>').join('')+'</div>'+captions(notes[s.lastPart]||'Look for matching shapes in both diagrams.')+'</figure>';
          return panel(side,'<div class="by-pick">Parts in both cells · '+a.length+' selected</div><div class="by-set">'+structures.map((name,i)=>checked('shared',i,a.includes(i),name,keyPic(i),i===4)).join('')+'</div>');
        },
        setup(root,s,update){bind(root,(_,i)=>update({shared:toggle(numberList(s.shared,5),i),lastPart:i}));},
        check(s){
          const a=numberList(s.shared,5);
          if(!a.length)return tip('Tap a part to find it in the diagrams. Start with the purple circle.');
          if(a.includes(1))return tip('The thick green wall surrounds the leaf cell only. Tap Cell wall again to remove it.');
          if(a.includes(3))return tip('The green chloroplasts appear only in the leaf cell. Remove them from your shared parts.');
          if(!a.includes(0))return tip('Look for a large purple circle in each cell. What holds the genetic information?');
          if(!a.includes(2))return tip('Look for the pale material around both nuclei. Many chemical reactions take place there.');
          if(!a.includes(4))return tip('Trace the thin outline in both cells. On the leaf cell it sits just inside the wall.');
          return ok('Both have a nucleus, cytoplasm and a cell membrane. The leaf cell also has a wall, a large central vacuole and chloroplasts.');
        }
      },
      {title:'Where does the leaf absorb light?',instruction:'Switch from darkness to sunlight. Find the part that absorbs light energy for photosynthesis, the process plants use to make sugars.',
        hint:'Look for a glow around the green ovals when light reaches the leaf.',
        help:'The green ovals are chloroplasts. Their green pigment, chlorophyll, absorbs light. Switch to sunlight and select that structure.',
        render(s){return panel(selectedLight(s),'<div class="by-pick">Which part absorbs the light?</div>'+choices(s,'absorber',['Cell wall','Chloroplasts','Nucleus']));},
        setup(root,s,update){bind(root,(_,i)=>update({lamp:i}));},
        check(s){
          if(s.lamp!==1)return tip('Choose In sunlight to see which parts absorb the light.');
          if(s.absorber===0)return tip('The thick wall supports the cell. Look for the glow around smaller structures.');
          if(s.absorber===2)return tip('The nucleus contains genetic information. Which structures glow in this model?');
          if(s.absorber!==1)return tip('Choose the name of the green ovals.');
          return ok('Chloroplasts contain chlorophyll. It absorbs light energy for photosynthesis.');
        }
      },
      {title:'Find the underground root cell',instruction:'One picture shows a cheek cell. The other shows a root cell from deep underground. Select the root cell and the evidence that sets it apart.',
        hint:'Neither cell has chloroplasts. Look at the layers around each cell.',
        help:'A thick cell wall supports plant cells, even in the dark. In picture A, the wall sits outside the thin membrane.',
        render(s){
          const left='<div class="by-ant">'+['root','cheek'].map((type,i)=>control('sample',i,s.sample===i,figure(type)+'<span>'+(s.sample===i?icon('tick'):'')+'Cell '+['A','B'][i]+'</span>','by-card')).join('')+'</div>';
          return panel(left,'<div class="by-pick">Which feature sets it apart?</div>'+choices(s,'evidence',['It has a nucleus.','It has no chloroplasts.','It has a cell wall.']));
        },
        setup(root,s,update){bind(root,(_,i)=>update({sample:i}));},
        check(s){
          if(s.sample===undefined)return tip('Choose Cell A or Cell B. Look closely at the outside edge.');
          if(s.sample!==0)return tip('Cell B has a thin membrane. Find a second, thicker layer outside the membrane.');
          if(s.evidence===0)return tip('Each has a nucleus. Look for a structure that appears in A alone.');
          if(s.evidence===1)return tip('Both lack chloroplasts. The root is underground, where little light reaches it. Which feature distinguishes it?');
          if(s.evidence!==2)return tip('Choose one feature that distinguishes your root cell from the cheek cell.');
          return ok('Cell A has a cell wall. A root cell deep underground can lack chloroplasts and still be a plant cell.');
        }
      }
    ],
    reviews:[
      {question:'A pupil draws a leaf cell with a wall but forgets the boundary that controls which substances enter and leave. What is missing?',options:['Nucleus','Cell membrane','Chloroplast'],correct:1,why:'The cell membrane controls what enters and leaves. It sits just inside the supporting wall.'},
      {question:'A plant has a green stem in sunlight. Which structure would you look for to see whether a stem cell could photosynthesise?',options:['Chloroplast','Cell wall','Nucleus'],correct:0,why:'Chloroplasts absorb light for photosynthesis. A green stem can contain them too.'},
      {question:'A cell from an onion bulb has a nucleus, a thick wall and no chloroplasts. Given a choice of animal or plant, what is the strongest conclusion?',options:['Animal, because it has a nucleus','Animal, because it lacks chloroplasts','Plant, because it has a cell wall'],correct:2,why:'Animal cells lack a cell wall. A plant cell in an underground storage organ can lack chloroplasts.'}
    ],
    teaching:{
      title:'Look at the layers',
      idea:'A cheek cell has a thin membrane. In a plant cell, a thicker wall lies outside the membrane and gives the cell support.',
      picture:svg(320,112,'Left, cheek cell with thin membrane. Right, leaf cell with a thick wall outside its thin membrane.',place(10,0,cell('cheek'),0,.57)+place(190,0,cell('leaf'),0,.57)+label(61,106,'Cheek')+label(241,106,'Leaf')),
      question:'Which of these cells has a membrane?',choices:['Only the cheek cell','Both cells'],answer:1,
      why:'Both membranes control which substances pass in and out. The leaf cell has an extra wall.',
      clue:'Look just inside the thick wall. Can you see a second, thinner edge?'
    }
  });

  // A closed, fictional wadi web. Arrows point from a food to its consumer.
  const names=['Grass','Locust','Lizard','Mouse','Owl'];
  const art=[
    '<path d="M40 59Q6 57 3 30Q22 36 32 48Q20 30 23 8Q39 24 40 42Q44 21 65 5Q61 28 49 47Q63 32 80 36Q62 55 40 59Z" fill="#5c9041" stroke="#376333" stroke-width="1.7"/><path d="M40 58Q35 36 50 12Q53 39 40 58ZM38 57Q23 49 11 39Q30 40 38 57ZM43 58Q53 35 70 26Q60 45 43 58Z" fill="#afc653" stroke="#486a2d" stroke-width="1.4"/><path d="M34 54Q35 28 17 13M46 54Q51 26 73 19" fill="none" stroke="#8b7020" stroke-width="1.9"/><path d="M13 8L20 17M66 22L76 16" stroke="#bb7f28" stroke-width="5.4" stroke-linecap="round"/>',
    '<g stroke="#6a4520" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M54 42L60 54H65M48 43L44 55H51M7 37L30 16L38 37" fill="none"/><path d="M6 30L32 45Q55 48 67 39L58 28L45 26L6 30Z" fill="#b68b35"/><path d="M53 28L60 20Q72 17 74 37L63 42L55 39Z" fill="#bead55"/><path d="M56 30Q34 22 6 30L44 39L57 37Z" fill="#c2c864"/><path d="M44 39L32 18L11 53H19" fill="none" stroke="#734b25" stroke-width="5"/><path d="M44 39L32 18L11 53M61 21Q54 6 45 7M66 21Q64 9 77 7" fill="none" stroke="#ac7924" stroke-width="2"/></g><circle cx="66" cy="27" r="4" fill="#383327"/><circle cx="67" cy="26" r="1.2" fill="#fff"/>',
    '<g stroke="#3c6251" stroke-linejoin="round" stroke-linecap="round"><path d="M45 28L35 14L23 10M50 38L60 48L69 50M32 37L16 43L20 51M59 30L64 17L71 18" fill="none" stroke-width="4.6"/><path d="M5 43Q-1 18 19 27L28 30Q39 19 54 26L65 24Q77 24 81 34Q75 40 61 36L54 39Q40 48 23 35Q8 24 5 43Z" stroke-width="1.8" fill="#66a372"/><path d="M28 32Q39 26 54 32" fill="none" stroke="#d6dd78" stroke-width="4"/><path d="M23 10L18 7M23 10L18 11M20 51H16M20 51L18 55M69 50L72 47M69 50L72 53M71 18L74 14M71 18L76 20" stroke-width="2"/></g><circle cx="69" cy="29" r="2.5" fill="#172f39"/><path d="M34 37H38M43 36L48 35" stroke="#244d3d" stroke-width="2.5" stroke-linecap="round"/>',
    '<path d="M27 43C6 21 21 9 3 13C-1 40 6 51 33 49" fill="none" stroke="#ad6043" stroke-width="2.8" stroke-linecap="round"/><path d="M18 43Q13 18 38 19Q53 18 60 30Q71 30 79 43Q71 49 52 47Q33 54 18 43Z" fill="#bb8662" stroke="#70472c" stroke-width="1.9"/><path d="M24 45Q44 40 54 43L77 43Q57 49 32 49Z" fill="#f7d7aa"/><circle cx="55" cy="24" r="10" fill="#c98d69" stroke="#75412d" stroke-width="1.9"/><circle cx="55" cy="24" r="6" fill="#f6b195"/><circle cx="66" cy="36" r="2.7" fill="#332a22"/><circle cx="79" cy="43" r="2.1" fill="#432816"/><path d="M36 50L43 52M53 47L59 51" stroke="#70472c" stroke-width="2.3" stroke-linecap="round"/>',
    '<path d="M27 46L22 58L32 56L41 61L55 56L51 46" fill="#8b562d" stroke="#5b3e26" stroke-width="1.9"/><path d="M24 20L17 4L31 10Q42 5 53 10L67 4L60 20Q70 52 48 55Q25 58 20 44Q16 31 24 20Z" fill="#996132" stroke="#603e24" stroke-width="2"/><path d="M29 22C19 43 38 54 42 54S61 36 55 22Z" fill="#efd8ac"/><path d="M26 30L36 44L33 52Q18 43 26 30ZM57 30L49 46L51 52Q66 43 57 30Z" fill="#713e2b"/><g stroke="#6a4025" stroke-width="1.7"><circle cx="33" cy="21" r="11" fill="#ffeaca"/><circle cx="51" cy="21" r="11" fill="#ffeaca"/><path d="M37 28L42 34L47 28Z" fill="#e9ae2d"/></g><circle cx="34" cy="21" r="5.6" fill="#302e26"/><circle cx="50" cy="21" r="5.6" fill="#302e26"/><path d="M32 19h1M48 19h1" stroke="white" stroke-width="2.4" stroke-linecap="round"/><path d="M35 35L39 38L42 35M42 35L46 38L49 35M39 43L42 46L45 43" stroke="#87562d" fill="none" stroke-width="2"/>'
  ];
  const pic=i=>svg(84,64,'',art[i]);
  const arrow=svg(40,18,'leads to','<path d="M1 6H26V1L39 9L26 17V12H1Z" fill="#095e55"/>','by-flow');
  const chain=s=>{
    const order=numberList(s.route,3);
    const slots=[0,1,2].map(j=>{
      const i=order[j];
      return '<div class="by-animal">'+(i===undefined?'<div class="by-empty">'+(j+1)+'</div><span>Empty</span>':pic(i)+'<span><b>'+names[i]+'</b></span>')+'</div>';
    }).join(arrow);
    return '<div class="by-chain"><div class="by-slots" role="group" aria-label="My food chain">'+slots+'</div>'+
      '<div class="by-wild">'+[2,0,1].map(i=>control('route',i,order.includes(i),pic(i)+'<span>'+(order.includes(i)?(order.indexOf(i)+1)+'. ':'')+names[i]+'</span>','by-card')).join('')+'</div>'+
      '<div class="by-recap"><p role="status" class="by-caption">'+(order.length?order.map(i=>names[i]).join(' → '):'Choose the organism that makes its own food first.')+'</p><button type="button" class="textbtn" data-by="undo" data-i="0" '+(order.length?'':'disabled')+'>Undo</button></div></div>';
  };
  const webLabels=['Grass feeds locusts and mice. Locusts feed lizards. Both lizards and mice feed owls.',
    'Grass is missing. Neither branch has a source of food.',
    'Locusts are missing. Grass can feed mice, which can feed owls. Lizards have lost their food.',
    '',
    'Mice are missing. The route from grass through locusts and lizards to owls is still open.'];
  function web(missing=-1){
    const positions=[[42,105],[142,43],[244,43],[190,153],[340,105]];
    // Each link includes an explicit path and the bearing of its arrowhead.
    const links=[
      [0,1,'M72 87L104 63',104,63,-37],
      [1,2,'M176 43H210',210,43,0],
      [2,4,'M274 62L305 85',305,85,37],
      [0,3,'M77 119L151 145',151,145,19],
      [3,4,'M228 145L305 119',305,119,-19]
    ];
    const fed=[missing!==0,missing!==0&&missing!==1,missing!==0&&missing!==1,missing!==0&&missing!==3,missing!==0];
    const pathCount=(fed[2]?1:0)+(fed[3]?1:0);
    let drawing='<path d="M0 33L41 6L81 33L105 14L148 38L218 30L274 38L322 8L386 37V0H0Z" fill="#f5ebd4"/><path d="M0 174Q52 156 124 180T259 181Q323 165 386 183V213H0Z" fill="#f2e6ce"/>';
    links.forEach(([a,b,d,x,y,r])=>{
      const live=fed[a]&&fed[b];
      drawing+='<path d="'+d+'" fill="none" stroke="'+(live?'#095e55':'#8f7761')+'" stroke-width="'+(live?4:2.7)+'" '+(live?'':'stroke-dasharray="4 5"')+'/>';
      drawing+=place(x,y,live?'<path d="M5 0L-9 -7V7Z" fill="#095e55"/>':'<path d="M-5 -6L1 0L-5 6" fill="none" stroke="#8f7761" stroke-width="2"/>',r);
    });
    positions.forEach(([x,y],i)=>{
      const gone=missing===i;
      const disc='<circle r="32" fill="'+(gone?'#e5ded1':'#fffdf6')+'" stroke="'+(fed[i]?'#8ba790':'#a49784')+'" stroke-width="1.4"/>';
      drawing+=place(x,y,disc+'<g '+(gone?'class="by-lost"':'')+'>'+place(-31,-24,art[i],0,.74)+'</g>'+(gone?'<path d="M-23 -23L23 23M23 -23L-23 23" stroke="white" stroke-width="7"/><path d="M-23 -23L23 23M23 -23L-23 23" stroke="#993d14" stroke-width="3.8"/>':'')+label(0,49,names[i],16));
    });
    return '<figure class="by-map">'+svg(386,215,webLabels[missing+1],drawing)+
      captions(missing===-1?'Arrows point from food to eater.':'Solid routes to the owl · '+pathCount+' of 2. Dashes mark broken links.')+'</figure>';
  }
  const losses=[0,3,1];
  register('biology2',{
    skill:'Food chains and webs',hook:'What keeps an owl fed?',summary:'Trace two paths through a dry wadi. Remove one organism to see which food routes still work.',
    souvenir:'The wadi food web',
    recap:'An arrow shows where energy passes from food to eater. Food webs can give a consumer more than one route to a producer’s energy.',
    takeaway:()=> 'Without locusts, the lizard lost its only food in my model. The owl could still eat mice that fed on grass seeds.',
    steps:[
      {title:'Trace a meal back to the Sun',instruction:'In this imaginary wadi, a lizard eats a locust. The locust eats grass. Tap the pictures in order, starting with the producer that uses sunlight.',
        hint:'The arrow points from the food to the animal that eats it. Start with the plant.',
        help:'Grass uses light to make sugars. Its energy passes to the locust. The lizard eats the locust. Use Undo to remove the last picture.',
        render:chain,
        setup(root,s,update){bind(root,(k,i)=>{const a=numberList(s.route,3);update({route:k==='undo'?a.slice(0,-1):toggle(a,i)});});},
        check(s){
          const a=numberList(s.route,3);
          if(!a.length)return tip('Tap the picture of the plant that uses energy from sunlight.');
          if(a[0]!==0)return tip('Follow the energy from the plant to its eater. Use Undo until the first space is free.');
          if(a.length===1)return tip('Which animal eats the grass? Put it in the second space.');
          if(a[1]!==1)return tip('The lizard hunts insects. Put the insect between the plant and the lizard.');
          if(a.length!==3)return tip('Which animal eats the locust? Add it to the final space.');
          return ok('Grass is the producer. The locust and the lizard are consumers. The arrows show how food supplies energy to each eater.');
        },action:'Check my chain'
      },
      {title:'Two ways to feed an owl',instruction:'Mice eat grass seeds. An owl eats mice and lizards. Select the two animals that get their food directly from grass in this web.',
        hint:'Find the arrows that start at the grass. Follow each one for a single step.',
        help:'Grass leaves feed the locust. Seeds from the grass feed the mouse. These two animals are primary consumers.',
        render(s){
          const a=numberList(s.direct,5);
          return panel(web(),'<div class="by-pick">Grass feeds them directly</div><div class="by-set">'+[2,1,3,4].map(i=>checked('direct',i,a.includes(i),names[i])).join('')+'</div>'+captions(a.length+' selected · Choose two animals.') );
        },
        setup(root,s,update){bind(root,(_,i)=>update({direct:toggle(numberList(s.direct,5),i)}));},
        check(s){
          const a=numberList(s.direct,5);
          if(a.includes(2))return tip('The lizard gets energy through the locust. Look for animals just one arrow away from grass.');
          if(a.includes(4))return tip('The owl eats mice and lizards. Which two animals eat parts of the plant itself?');
          if(!a.includes(1))return tip('Which insect eats grass leaves? Follow the upper arrow from grass.');
          if(!a.includes(3))return tip('Seeds are part of the plant too. Follow the lower arrow from grass.');
          if(a.length!==2)return tip('Choose only the animals one arrow away from the grass.');
          return ok('The locust and mouse are primary consumers. Both eat parts of the producer directly.');
        }
      },
      {title:'Which food route survives?',instruction:'Remove one organism so the lizard loses its food but the owl keeps one complete food route. Choose the prey still feeding the owl on that route.',
        hint:'Use only the links shown. If grass goes, both routes break. Try removing one of the animals instead.',
        help:'Remove the locust. The lizard then has no food in this model. Trace the solid arrows from grass to mouse to owl.',
        render(s){
          const i=losses.includes(s.missing)?s.missing:-1;
          return panel(web(i),'<div class="by-pick">Remove one from the model</div><div class="by-strip">'+losses.map(j=>control('missing',j,i===j,(i===j?icon('close'):'')+names[j])).join('')+'</div><div class="by-pick">Which prey is on the open route?</div>'+choices(s,'owlMeal',['Mouse','Lizard']));
        },
        setup(root,s,update){bind(root,(_,i)=>update({missing:s.missing===i?-1:i,owlMeal:null}));},
        check(s){
          if(s.missing===0)return tip('Both paths start at the grass. Removing it cuts off both food routes. Try one of the animals.');
          if(s.missing===3)return tip('The lizard can still feed on the locust. Which removal cuts off the lizard’s only source of food here?');
          if(s.missing!==1)return tip('Choose one organism to remove. Watch which arrows turn into dashed lines.');
          if(s.owlMeal===1)return tip('The lizard’s food route is broken. Trace only the solid arrows from grass to owl.');
          if(s.owlMeal!==0)return tip('Follow the solid arrows. Which animal carries energy from grass to the owl now?');
          return ok('With no locusts the lizard loses its food in this model. The mouse still eats grass seeds, so the owl has a route through the mouse.');
        },action:'Check my prediction'
      }
    ],
    reviews:[
      {question:'A hare eats a desert shrub and a fox eats the hare. Which chain shows energy moving from food to eater?',options:['Fox → hare → shrub','Shrub → fox → hare','Shrub → hare → fox'],correct:2,why:'The shrub makes sugars using sunlight. The hare eats the shrub, then the fox eats the hare.'},
      {question:'Snails feed on pond plants. A duck eats both the plants and snails. Which animals get food directly from the plants?',options:['Only the snail','Both snail and duck','Only the duck'],correct:1,why:'The plants feed both animals. The duck has another food source too.'},
      {question:'An eagle eats rabbits and voles. Both feed only on the same grass in this model. Which loss breaks both food routes to the eagle?',options:['Grass','Rabbits','Voles'],correct:0,why:'Both routes depend on grass. Removing just one prey animal leaves the other route open.'}
    ],
    teaching:{
      title:'Which way does energy travel?',
      idea:'A producer uses light energy to make sugars. A consumer eats other organisms. Read each arrow as “provides food for”.',
      picture:svg(300,105,'Grass provides food for a mouse.',place(30,7,art[0])+place(188,7,art[3])+'<path d="M120 37H162V30L182 41L162 52V45H120Z" fill="#095e55"/>'+label(71,92,'Grass',16)+label(230,92,'Mouse',16)),
      question:'The mouse eats seeds from the grass. Which arrow shows that transfer?',choices:['Grass → mouse','Mouse → grass'],answer:0,
      why:'Energy in the seeds passes to the mouse when it eats them.',
      clue:'Start with the organism that supplied the seeds. Point towards the eater.'
    }
  });
})();
