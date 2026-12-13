// Particle and molecule models. Each view is a snapshot. Pupils control each change.
(() => {
  'use strict';
  const wrong = message => ({ok:false, message});
  const right = message => ({ok:true, message});
  const button = (id, label, attrs='') => '<button type="button" class="btn" id="ch-'+id+'" '+attrs+'>'+label+'</button>';
  const bind = (root, id, action) => { root.querySelector('#ch-'+id).onclick=action; };
  const stateNames=['Solid','Liquid','Gas'];
  const behaviour=[
    'The particles vibrate around fixed positions.',
    'The particles stay close and can slide past one another.',
    'The particles travel freely between collisions and spread through the container.'
  ];
  const gasSites=[
    [34,21],[105,15],[69,30],[161,26],[184,74],[126,50],[23,55],[93,61],[43,85],
    [172,113],[114,104],[65,126],[145,138],[74,90],[15,113],[34,135],[189,144],[149,76]
  ];
  // Even when the model changes shape, the same 18 particles remain. A star tracks one.
  function sites(phase,frame,tall,mould) {
    const columns=tall?3:phase===1&&!mould?9:6, gap=21, width=columns*gap;
    if(phase===2) {
      return gasSites.map(([x,y],i)=>{
        if(frame===1)return [210-x,159-y];
        if(frame===2)return [x,159-y];
        return [x,y];
      });
    }
    const points=[];
    for(let i=0;i<18;i++){
      const col=i%columns, row=Math.floor(i/columns);
      const x=(210-width+gap)/2+gap*col, y=141-gap*row;
      if (phase===0) {
        const a=(i+3*frame)*1.37;
        points.push([x+Math.sin(a)*.8,y+Math.cos(a)*.8]);
      } else {
        const offset=(row%2?1:-1)*(frame===1?-1:1)*4;
        points.push([x+offset+Math.sin(i*3.9+frame)*1.6,y+row+Math.cos(i*2.1+frame)*1.1]);
      }
    }
    return points;
  }
  function vessel(phase, opts={}) {
    const {frame=0,tall=false,star=false,counts=false,mould=false,empty=false}=opts;
    const points=sites(phase,frame,tall,mould);
    const tag=phase===0?9:(phase===1?[9,14,13][frame]:[7,11,2][frame]);
    const wall=tall?38:69;
    const dots=empty?'':points.map(([x,y],i)=>{
      const marked=star && i===tag;
      const numeral='<text y="3.5" font-size="10" text-anchor="middle" fill="#102b39" font-weight="700">'+(i+1)+'</text>';
      const symbol='<path d="M0 -6 1.8 -2 6 -2 2.7 1 3.6 5.4 0 3.2 -3.6 5.4 -2.7 1 -6 -2 -1.8 -2Z" fill="#192d42"/>';
      return '<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+')">'+
        '<circle r="9" fill="'+(marked?'#ffcd65':'#7fe3dc')+'" stroke="'+(marked?'#ffe6b6':'#d9feff')+'" stroke-width=".85"/>'+
        (counts?numeral:marked?symbol:'<ellipse cx="-3" cy="-3.6" rx="3.1" ry="1.9" fill="#e1ffff" transform="rotate(-30 -3 -3.6)"/>')+'</g>';
    }).join('');
    const description=(mould?(tall?'Tall mould. ':'Wide mould. '):'Sealed chamber. ')+
      (empty?'Empty.':'18 equal-sized particles. '+behaviour[phase]+
      (star?' The star marks one particle near the '+(points[tag][1]<84?'top':'bottom')+
      (points[tag][0]<93?' left.':points[tag][0]>116?' right.':' centre.'):''));
    const shell=mould?
      '<path d="M'+(105-wall)+' 9V151H'+(105+wall)+'V9" fill="#294859" stroke="#b8dadd" stroke-width="3.5" stroke-linecap="round"/>':
      '<rect x="4" y="4" width="202" height="151" rx="9" fill="#214457" stroke="#b6d7df" stroke-width="2"/>'+
      '<path d="M15 9 H195" stroke="#6992a4" stroke-linecap="round" stroke-width="2"/>';
    return '<svg class="ch-tank" viewBox="0 0 210 160" role="img" aria-label="'+esc(description)+'">'+shell+dots+'</svg>';
  }
  function phaseOf(s){return [0,1,2].includes(s.heat)?s.heat:0;}
  function snapshot(s){return [0,1,2].includes(s.frame)?s.frame:0;}
  function lab(s){
    const phase=phaseOf(s), frame=snapshot(s);
    return '<div class="ch-grid"><div class="ch-window">'+vessel(phase,{star:true,frame})+'</div>'+
      '<div class="ch-controls"><div class="ch-tools">'+button('cool','Cool',phase===0?'disabled':'')+button('warm','Warm',phase===2?'disabled':'')+'</div>'+
      '<div aria-live="polite"><strong>'+stateNames[phase]+' · View '+(frame+1)+' of 3</strong><p>'+behaviour[phase]+'</p></div>'+
      button('step','Next snapshot')+
      '<p class="ch-note">The star follows one of 18 particles.</p></div></div>';
  }
  function compare(s){
    return '<div class="ch-grid"><div class="ch-controls">'+
      '<div class="ch-pair"><div>Liquid'+vessel(1,{counts:s.numbers})+'</div><div>Gas'+vessel(2,{counts:s.numbers})+'</div></div>'+
      button('numbers',s.numbers?'Hide numbers':'Count the particles','aria-pressed="'+!!s.numbers+'"')+
      (s.numbers?'<p role="status" class="ch-note">18 particles before and 18 after.</p>':'')+
      '</div><div><strong>What changed when the liquid became a gas?</strong>'+
      choices(s,'spread',['Each particle grew larger.','More particles appeared.','The gaps between particles grew.'])+'</div></div>';
  }
  function cast(s){
    const phase=(s.warm&&!s.cold)?1:0;
    const detail=stateNames[phase]+' · '+ (s.tall?'Tall mould':'Wide mould');
    const prompts={
      hard:'The solid holds its shape. Melt it before pouring.',
      cooled:'You cooled the wide block. Melt it again to reshape it.',
      placed:'The liquid has taken the tall shape. How will you keep it?',
      set:'The particles are fixed in the tall shape.',
      melt:'The liquid can flow.',
      initial:'The solid starts in the wide mould.'
    };
    const key=Object.prototype.hasOwnProperty.call(prompts,s.labMessage)?s.labMessage:'initial';
    return '<div class="ch-grid"><div class="ch-pair ch-casting"><div>Wide'+
      vessel(phase,{mould:true,empty:!!s.tall})+'</div><div>Tall'+
      vessel(phase,{mould:true,tall:true,empty:!s.tall})+'</div></div>'+
      '<div class="ch-controls"><div role="status"><strong>'+detail+'</strong><p>'+prompts[key]+'</p></div>'+
      '<div class="ch-tools">'+button('melt','Warm',phase===1?'disabled':'')+button('set','Cool',phase===0?'disabled':'')+'</div>'+
      button('pour',s.tall?'Pour into wide mould':'Pour into tall mould')+
      button('reset','Start again')+'</div></div>';
  }
  register('chemistry',{
    skill:'Particles and changes of state',
    hook:'Can you reshape a solid?',
    summary:'Follow a single particle. Then cast a tall block using the same 18 particles.',
    teaching:{
      title:'One substance, three states',
      idea:'In a solid, particles vibrate in place. In a liquid, they can slide past one another. In a gas, they move through large gaps.',
      picture:'<div class="ch-trio">'+stateNames.map((name,i)=>'<div>'+name+vessel(i)+'</div>').join('')+'</div>',
      question:'What happens to the size of each particle when a solid melts?',
      choices:['It stays the same.','It increases.'],answer:0,
      why:'The particles move differently when the solid melts. Each particle keeps its size.',
      clue:'Look at a single circle in each picture. Compare the circle itself with the gap around it.'
    },
    steps:[
      {
        title:'Track a particle as the solid melts',
        instruction:'Warm the sample until it becomes liquid. Use Next snapshot in the liquid to see where the starred particle moves.',
        hint:'Look for particles that stay close together but can move past one another.',
        help:'Warm the solid once, then choose Next snapshot. If you reach the gas, cool it once.',
        action:'Check my model',
        render:lab,
        setup(root,s,update){
          const phase=phaseOf(s);
          bind(root,'cool',()=>update({heat:Math.max(0,phase-1),frame:0}));
          bind(root,'warm',()=>update({heat:Math.min(2,phase+1),frame:0}));
          bind(root,'step',()=>update({frame:(snapshot(s)+1)%3,seen:!!s.seen||phase===1}));
        },
        check(s){
          if(phaseOf(s)===0)return wrong('The particles still vibrate in fixed places. Warm the solid so they can slide past each other.');
          if(phaseOf(s)===2)return wrong('These particles have spread through the container. Cool the gas one step to see a liquid.');
          if(!s.seen)return wrong('You made a liquid. Choose Next snapshot and notice which particles are now beside the star.');
          return right('The solid melted. Its particles can now change neighbours while staying close together. This lets a liquid flow.');
        }
      },
      {
        title:'Why does the gas fill the container?',
        instruction:'The same sample turns into a gas in a sealed container. Compare the two snapshots.',
        hint:'Compare the size of a single circle in each view. Then look at the spaces around it.',
        help:'Use Count the particles. All 18 are still present. The same circles fill more space because they are further apart.',
        action:'Check my explanation',render:compare,
        setup(root,s,update){bind(root,'numbers',()=>update({numbers:!s.numbers}));},
        check(s){
          if(s.spread===0)return wrong('Each circle has the same width in both snapshots. Look at the empty space around each one.');
          if(s.spread===1)return wrong('Count the particles in each view. Both contain 18. How can the same particles occupy more space?');
          if(s.spread!==2)return wrong('Select the change that explains what you see in the gas.');
          return right('All 18 particles are still there. The gas particles travel far apart between collisions and spread throughout the container.');
        }
      },
      {
        title:'Cast a tall block',
        instruction:'Turn the wide solid into a tall solid using the same 18 particles. The moulds show a model of the particles inside each shape.',
        hint:'Choose a state that flows into a mould, then a state that holds the new shape.',
        help:'Warm the wide solid, pour the liquid into the tall mould and cool it until it sets.',
        action:'Check my block',render:cast,
        setup(root,s,update){
          bind(root,'melt',()=>update({warm:true,cold:false,labMessage:'melt'}));
          bind(root,'set',()=>update({cold:true,labMessage:s.tall?'set':'cooled'}));
          bind(root,'pour',()=>update(s.warm&&!s.cold?{tall:!s.tall,labMessage:s.tall?'melt':'placed'}:{labMessage:'hard'}));
          bind(root,'reset',()=>update({warm:false,tall:false,cold:false,labMessage:'initial'}));
        },
        check(s){
          if(!s.tall)return wrong(s.warm&&!s.cold?'Your liquid can now flow into the tall mould.':'Start by warming the wide block until the particles can slide.');
          if(!s.warm||!s.cold)return wrong('Your liquid fills the tall mould. Cool it so it holds its new shape.');
          return right('Melting allowed the sample to flow. Cooling made it solidify in its new shape. All 18 particles are still present.');
        }
      }
    ],
    souvenir:'My tall casting',
    recap:'Changes of state affect how particles move and how they are arranged. The particles themselves keep the same size.',
    takeaway(){return 'I melted a wide block, moved the liquid into a tall mould and cooled it. The same 18 particles now form a tower.';},
    reviews:[
      {question:'Why can a small amount of liquid take the shape of the bottom of a curved jug?',options:['Every particle bends.','The particles can slide past each other.','The particles turn into gas.'],correct:1,why:'Liquid particles move past each other while staying close. Together they take the shape of the space at the bottom.'},
      {question:'A closed container of water vapour cools. Droplets appear inside. What happened?',options:['Water particles came closer together.','More water particles formed.','The particles stopped moving.'],correct:0,why:'The vapour condensed to form liquid water. The same particles are now much closer together and still move.'},
      {question:'A small solid crystal sits still on a shelf at room temperature. What are its particles doing?',options:['Moving freely throughout the room.','Staying perfectly still.','Vibrating around fixed positions.'],correct:2,why:'The crystal keeps its shape because each particle stays near its own position, even as it vibrates.'}
    ]
  });

  // Letter labels and accessible descriptions carry the same information as the colours.
  // Lines in this schematic mark connected atoms. Bond order is outside this model.
  const molecules=[
    {name:'Oxygen',formula:'O₂',atoms:'OO',description:'two oxygen atoms',points:[[41,35],[79,35]]},
    {name:'Water',formula:'H₂O',atoms:'HOH',description:'two hydrogen atoms and one oxygen atom',points:[[31,48],[60,24],[89,48]]},
    {name:'Carbon dioxide',formula:'CO₂',atoms:'OCO',description:'two oxygen atoms and one carbon atom',points:[[21,35],[60,35],[99,35]]},
    {name:'Nitrogen',formula:'N₂',atoms:'NN',description:'two nitrogen atoms',points:[[41,35],[79,35]]}
  ];
  const atomColours={O:'#ab3f22',N:'#275695',H:'#067066',C:'#283345'};
  function molecule(id){
    const m=molecules[id];
    return '<svg viewBox="0 0 120 72" class="ch-molecule" aria-hidden="true">'+
      '<polyline points="'+m.points.map(p=>p.join(',')).join(' ')+'" stroke="#547081" stroke-width="5" fill="none"/>'+
      m.points.map(([x,y],i)=>{
        const symbol=m.atoms[i];
        return '<g transform="translate('+x+' '+y+')"><circle r="16" fill="'+atomColours[symbol]+'"/>'+
          '<path d="M-10 -7Q-4 -14 4 -12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>'+
          '<text text-anchor="middle" y="6" fill="white" font-weight="700" font-size="17">'+symbol+'</text></g>';
      }).join('')+'</svg>';
  }
  function moleculeButtons(kind, chosen=[]){
    return '<div class="ch-samples">'+molecules.map((m,i)=>{
      const selecting=kind==='select',pressed=chosen.includes(i);
      return button(kind+'-'+i,molecule(i)+'<span>'+m.name+'</span><span class="ch-formula">'+(selecting?(pressed?'✓ ':''):'+ ')+m.formula+'</span>',
        'aria-label="'+(selecting?'Select ':'Add ')+m.name+', '+m.description+'" '+(selecting?'aria-pressed="'+pressed+'"':''));
    }).join('')+'</div>';
  }
  const validList=v=>Array.isArray(v)?v.filter(x=>Number.isInteger(x)&&x>=0&&x<4):[];
  const selected=s=>[...new Set(validList(s.picked))];
  function elements(s){
    const chosen=selected(s);
    return '<div class="ch-fig"><p class="ch-key">Each letter stands for an atom. A line shows that the atoms are joined.</p>'+
      moleculeButtons('select',chosen)+'<p role="status" class="ch-note">'+chosen.length+' selected · Choose a card again to undo.</p></div>';
  }
  function vial(s){
    const swaps=[!!s.swap0,!!s.swap1,!!s.fixed,!!s.swap3];
    const ids=swaps.map((swapped,i)=>(i===2)!==swapped?2:1);
    return '<div class="ch-fig"><div class="ch-samples ch-vial">'+ids.map((id,i)=>{
      const m=molecules[id];
      return button(i===2?'replace':'toggle-'+i,molecule(id)+'<span>'+m.formula+'</span>',
        'aria-label="Slot '+(i+1)+', '+m.name+'. Swap for '+(id===2?'water':'carbon dioxide')+'."');
    }).join('')+'</div><div><strong>Why is pure water a compound?</strong>'+
      choices(s,'pure',['It contains several kinds of molecule.','Every molecule has H and O atoms joined together.','There is only one kind of atom.'])+'</div></div>';
  }
  function sample(s){return validList(s.mix).slice(0,3);}
  function totalAtoms(list) {
    const counts={O:0,C:0,H:0,N:0};
    for(const i of list)for(const a of molecules[i].atoms) counts[a]++;
    return counts;
  }
  function tray(s){
    const list=sample(s);
    const counts=totalAtoms(list);
    const extras=counts.H+counts.N;
    return '<div class="ch-fig"><div class="ch-grid ch-work"><div><strong>Choose molecules</strong>'+
      moleculeButtons('add')+'</div><div class="ch-collection"><strong>Your sample</strong><div class="ch-slots">'+
      [0,1,2].map(i=>{
        const id=list[i];
        if(id===undefined)return '<span class="ch-empty" aria-label="Empty slot '+(i+1)+'">'+(i+1)+'</span>';
        return button('remove-'+i,molecule(id)+'<span>'+molecules[id].formula+' ×</span>','aria-label="Remove '+molecules[id].name+' from slot '+(i+1)+'"');
      }).join('')+'</div><div role="status"><p class="ch-counts"><span>O · '+counts.O+' / 6</span><span>C · '+counts.C+' / 2</span>'+
      '<span>Other · '+extras+'</span></p><p class="ch-note">'+(s.full?'All three slots are full. Remove one molecule to make space.':
      'Select a molecule in your sample to remove it.')+'</p></div></div></div></div>';
  }
  register('chemistry2',{
    skill:'Elements, compounds and mixtures',
    hook:'Can you identify a mystery sample?',
    summary:'Read the letters on each atom and use a particle count to rebuild a mixture.',
    teaching:{
      title:'Zoom in on one molecule',
      idea:'Each letter marks a type of atom. An element contains one type. A compound contains different types chemically joined. A mixture contains more than one substance.',
      picture:'<div class="ch-compare"><div>'+molecule(0)+'Oxygen · O₂</div><div>'+molecule(2)+'Carbon dioxide · CO₂</div></div>',
      question:'Which molecule contains atoms of two different elements?',
      choices:['O₂','CO₂'],answer:1,
      why:'CO₂ contains a carbon atom (C) joined to two oxygen atoms (O). O₂ has two atoms, both oxygen.',
      clue:'Count different letters. Which picture has both C and O?'
    },
    steps:[
      {
        title:'Which molecules belong to elements?',
        instruction:'Select both molecules made from only one type of atom each.',
        hint:'Check the letters within each card. How many different letters can you see?',
        help:'O next to O gives one type of atom. N next to N also gives one type. Choose oxygen and nitrogen.',
        action:'Check my selection',render:elements,
        setup(root,s,update){
          molecules.forEach((_,i)=>bind(root,'select-'+i,()=>{
            const list=selected(s);
            update({picked:list.includes(i)?list.filter(n=>n!==i):[...list,i]});
          }));
        },
        check(s){
          const a=selected(s);
          if(a.includes(1))return wrong('Water has both H and O. That makes it a compound. Select water again to remove it.');
          if(a.includes(2))return wrong('Carbon dioxide has both C and O. Remove it and look for just one letter repeated.');
          if(a.length===1)return wrong('That molecule has only one type of atom. Can you find the other molecule with a repeated letter?');
          if(a.length===0)return wrong('Choose two cards. Find the molecules in which the same letter appears twice.');
          return right('O₂ and N₂ each contain two atoms of a single element. Two atoms can be of the same type.');
        }
      },
      {
        title:'Repair the water sample',
        instruction:'Make all four molecules water. Tap any molecule to swap between water (H₂O) and carbon dioxide (CO₂), then choose a reason.',
        hint:'Pure water has identical H₂O molecules. Check the letters in each molecule.',
        help:'Swap the O–C–O molecule for H₂O. All four molecules should now contain H and O atoms chemically joined.',
        action:'Check my sample',render:vial,
        setup(root,s,update){
          ['swap0','swap1','fixed','swap3'].forEach((key,i)=>bind(root,i===2?'replace':'toggle-'+i,()=>update({[key]:!s[key]})));
        },
        check(s){
          if(s.swap0||s.swap1||!s.fixed||s.swap3)return wrong('Look for any C in your sample. Tap each molecule with a C to replace it with water.');
          if(s.pure===0)return wrong('Every molecule here is H₂O. Several different kinds of molecule in this model would make a mixture.');
          if(s.pure===2)return wrong('The molecules are identical. Now look inside one molecule. How many different letters do you see?');
          if(s.pure!==1)return wrong('Your sample now contains only water. Choose the reason that explains why water is a compound.');
          return right('The sample is pure because it contains only water. Water is a compound because its hydrogen and oxygen atoms are chemically joined.');
        }
      },
      {
        title:'Rebuild the mystery mixture',
        instruction:'Use three molecules to make a sample with exactly six oxygen atoms (O), two carbon atoms (C) and no other atoms. You can use a molecule more than once.',
        hint:'Find the only molecule that contains carbon. How many of those do you need?',
        help:'Two CO₂ molecules give you two C and four O atoms. Add O₂ for the last two oxygen atoms.',
        action:'Check my mixture',render:tray,
        setup(root,s,update){
          const list=sample(s);
          molecules.forEach((_,i)=>bind(root,'add-'+i,()=>update(list.length===3?{full:true}:{mix:[...list,i],full:false})));
          list.forEach((_,i)=>bind(root,'remove-'+i,()=>update({mix:list.filter((v,n)=>n!==i),full:false})));
        },
        check(s){
          const list=sample(s), counts=totalAtoms(list);
          if(counts.H||counts.N)return wrong('The sample can contain only C and O. Remove any molecule containing H or N.');
          if(counts.C>2)return wrong('Three CO₂ molecules give three C atoms. Take one away and find a molecule made only of oxygen.');
          if(counts.C<2)return wrong('Each CO₂ molecule supplies one C atom. Choose two CO₂ molecules. You can remove one of your selections to make space.');
          if(counts.O!==6||list.length!==3)return wrong('You have both carbon atoms. Find a molecule that adds just two oxygen atoms.');
          return right('You combined two molecules of carbon dioxide and one of oxygen. The mixture contains a compound and an element.');
        }
      }
    ],
    souvenir:'A mixture from eight atoms',
    recap:'An element has one type of atom. A compound has different types chemically joined. A mixture contains different substances together.',
    takeaway(s){return 'I matched the missing sample with '+sample(s).map(i=>molecules[i].formula).join(' + ')+'. I counted two carbon and six oxygen atoms.';},
    reviews:[
      {question:'A sample contains only F₂ molecules. Each consists of two fluorine atoms joined together. How would you classify it?',options:['A compound','A mixture','An element'],correct:2,why:'Only fluorine atoms are present. A molecule of an element can contain two identical atoms.'},
      {question:'Every molecule in a sample is methane, CH₄. What makes the sample a pure compound?',options:['Each molecule contains carbon and hydrogen chemically joined, and they are all methane.','Each molecule contains one atom.','Carbon and hydrogen form separate substances in the sample.'],correct:0,why:'Only methane is present. Inside each molecule, the two types of atom are joined.'},
      {question:'A model of air contains N₂, O₂ and CO₂ molecules. What does the model show?',options:['A single element because all three are gases.','A mixture containing two elements and one compound.','One compound containing three kinds of atom.'],correct:1,why:'The separate N₂ and O₂ molecules represent two elements. CO₂ is a compound. The three substances together form a mixture.'}
    ]
  });
})();
