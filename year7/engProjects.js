// The same six physical models supply the guided engineering tasks and exhibits.
// Keep settings, never computed answers, in the pupil's saved version.
;(()=>{
  const {benchReading, predictions, cleanTrial, trialReport, trialDefinition}=modules['test-bench'];
  const {getProjectArt}=modules['project-art'];
  const designs={
    car:['Tune the wind tunnel','Adjust air speed to reduce drag on a model supercar.', 'Subtract 3 N from your first drag force. Try the highest speed that stays at or below that result.'],
    space:['Power the satellite','Connect just enough solar panels to run the camera.', 'Add 20 W to your first reading. Stop at the first number of panels that reaches or passes it.'],
    drill:['Fill the core tray','Recover another two metres of rock in as few runs as possible.', 'Add 2 m to your first length. Each extra run adds 0.75 m. Stop when you reach or pass the target.'],
    plane:['Flex a model wing','Find how much mass the wing can take under a new bend limit.', 'Divide your first bend by two. Add mass until the next step would take the bend above that limit.'],
    undersea:['Dive to the pressure mark','Find the shallowest depth that reaches the target pressure.', 'Add 50 kPa to your first pressure. Move down the depth scale in steps of 2 m until you reach or pass the target.'],
    rail:['Test the train brakes','Find when a wheel slows to half its speed or less.', 'Halve the first speed. Move forward one second at a time until the measured speed is at or below that value.']
  };
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const amber='#ffd076',teal='#75e1d3',muted='#5a718a';
  // A diagram changes with the control. Exact values and units sit beside it
  // as standard text for magnification, printing and assistive technology.
  const diagram={
    car:(n,v)=>repeat(n/5,i=>{
      const y=39-6*i;
      return '<path d="M5 '+(y+11)+'Q43 '+(y+11)+' 62 '+y+'T121 '+y+'Q145 '+(y+10)+' 174 '+(y+10)+'m-5 -3 5 3 -5 3" stroke="'+teal+'" stroke-width="1.7" fill="none"/>';
    })+'<path d="M16 71L21 63Q33 57 56 56L80 46Q97 42 113 48L133 55 159 54 163 60 159 72 139 75H34L16 73Z" fill="#267799" stroke="#b5f2ff" stroke-width="1.5"/>'+
      '<path d="M63 57L82 48Q95 45 110 49L122 54Z" fill="#102944" stroke="#b5f2ff"/>'+
      '<path d="M30 63L20 66M107 60L92 70H67M158 59H147" stroke="#e5f9ff" stroke-width="2" fill="none"/>'+
      [44,137].map(x=>'<circle cx="'+x+'" cy="71" r="10" stroke="#dedfe7" stroke-width="2" fill="#172238"/><circle cx="'+x+'" cy="71" r="5" fill="#90aabe"/>').join('')+
      '<rect x="10" y="90" width="156" height="6" rx="3" fill="'+muted+'"/><rect x="10" y="90" width="'+156*v/18+'" height="6" rx="3" fill="'+amber+'"/>',
    space:n=>'<path d="M13 49H167" stroke="#9dbbd6" stroke-width="5"/><rect x="72" y="28" width="36" height="44" rx="5" fill="#ebba61"/><circle cx="90" cy="50" r="12" fill="#112642" stroke="white" stroke-width="3"/><circle cx="94" cy="47" r="3" fill="#fff"/>'+
      repeat(8,i=>{
        const x=i<4?9+30*(i%2):115+30*(i%2), y=18+33*(Math.floor(i/2)%2);
        return '<g transform="translate('+x+' '+y+')"><rect width="26" height="29" rx="2" stroke="#b7cee0" fill="'+(i<n?teal:'#293f56')+'"/>'+(i<n?'<path d="M13 0V29M0 14H26" stroke="#255d6c"/>':'')+'</g>';
      }),
    drill:n=>repeat(12,i=>{
      const x=9+(i%4)*41,y=13+27*Math.floor(i/4);
      return '<g transform="translate('+x+' '+y+')"><rect width="39" height="21" rx="5" fill="'+(i<n?['#e1ad77','#ffd7a2','#e7bb8f'][i%3]:'#283e58')+'" stroke="#9eb5ca"/>'+
        (i<n?'<path d="M8 0l5 21M19 0l8 21M27 0l8 21" stroke="#a86a42" stroke-width="2"/>':'')+'</g>';
    }),
    plane:(n,v)=>'<path d="M14 31H165" stroke="#a3bfd5" stroke-dasharray="4 4"/><rect x="13" y="17" width="18" height="58" rx="4" fill="#e0edff"/>'+
      '<path d="M30 31Q94 31 155 '+(31+v*6)+'" stroke="'+teal+'" stroke-width="7" fill="none"/>'+
      (n?'<g transform="translate(155 '+(31+v*6)+')"><path d="M0 -25V-4M-5 -10l5 6 5 -6" fill="none" stroke="'+amber+'" stroke-width="3"/></g>':''),
    undersea:n=>'<path d="M8 14H174V95H8Z" fill="#19496c"/><path d="M8 14H174" stroke="'+teal+'" stroke-width="3"/>'+
      repeat(11,i=>'<path d="M14 '+(14+i*7)+'h'+(i%5?8:17)+'" stroke="#bed2e9" stroke-width="2"/>')+
      '<path d="M104 14v'+(3.5*n)+'" stroke="#dceeff" stroke-dasharray="4 3"/><g transform="translate(104 '+(14+3.5*n)+')"><rect x="-22" y="-10" width="44" height="20" rx="9" fill="'+amber+'"/><circle cx="12" r="6" fill="#173144" stroke="white" stroke-width="2"/></g>',
    rail:(n,v)=>'<circle cx="90" cy="52" r="38" fill="#233c59" stroke="#b9d7ea" stroke-width="5"/>'+
      '<g>'+repeat(8,i=>'<path d="M90 52V16" transform="rotate('+i*45+' 90 52)" stroke="#7796b0" stroke-width="4"/>')+'</g>'+
      '<circle cx="90" cy="52" r="9" fill="'+teal+'"/><circle cx="90" cy="52" r="45" pathLength="100" stroke="'+amber+'" stroke-width="5" stroke-dasharray="'+(v*50)+' 100" fill="none" transform="rotate(-90 90 52)"/>'
  };
  const captions={
    car:'Airflow above · drag below',space:'Panels supplying power',drill:'One core per run',
    plane:'Wing bend shown enlarged',undersea:'Depth below the surface',rail:'Wheel speed on the outer ring'
  };

  for(const p of modules.projects.projects){
    const key=p.id,id='eng'+p.unitId;
    const {spec,rig}=trialDefinition(key);
    const [title,description,clue]=designs[key];
    const reading=n=>benchReading(key,n);
    const trial=s=>trialReport(key,s);
    const base=reading(rig.start);
    const asset=FIELD_ASSETS['manual-'+key+'-hero'];
    if(asset)art[id]=asset;
    const clean=s=>{
      if(!spec.inputs.includes(s?.input))return {input:spec.inputs[0]};
      return cleanTrial(key,s)||cleanTrial(key,{input:s.input,guess:s.guess})||{input:s.input};
    };
    function measure(r){
      return '<figure><svg aria-hidden="true" viewBox="0 0 180 104">'+diagram[key](r.setting,r.value)+'</svg><figcaption>'+captions[key]+'</figcaption></figure>'+
        '<div class="egp-values"><span>'+rig.control+' · <b>'+r.inputText+'</b></span><span>'+rig.result+'</span><strong>'+r.outputText+'</strong><span>'+r.formula+' = '+r.value+'</span></div>';
    }
    const outcome=s=>{
      const log=trial(s);
      if(!log)return {ok:false,message:'Choose a prediction to run the first test. You can keep going even if the result surprises you.'};
      if(!log.second)return {ok:false,message:'Move the dial to compare a different setting with your first reading.'};
      return {ok:log.met,message:log.message};
    };
    const summary=s=>{
      const log=trial(s);
      if(!log?.second)return title;
      return 'At '+log.first.inputText+' I measured '+log.first.outputText+'. At '+log.second.inputText+' I measured '+log.second.outputText+'.';
    };
    function render(s,frozen){
      const log=trial(s);
      const credits=engCredits(id);
      const stage=Math.min(4,Math.floor(credits/5));
      if(frozen)return '<div class="egp"><p>'+log.goal+'</p><div class="egp-saved">'+[log.first,log.second].map((r,i)=>'<section><h3>'+(i?'My final test':'My first test')+'</h3><div class="egp-meter">'+measure(r)+'</div></section>').join('')+'</div>'+
        '<p>My prediction for the first test was <b>'+log.prediction.outputText+'</b>. '+rig.description+'</p>'+
        '<div class="egp-plate">'+getProjectArt(key,stage)+'</div></div>';
      if(!log)return '<div class="egp"><div class="egp-lead"><img src="'+art[id]+'" alt=""><div><div class="eyebrow">First test</div><h3>'+spec.prompt+'</h3><p>'+rig.description+'</p></div></div>'+
        '<div class="egp-meter">'+measure(base)+'</div>'+
        '<div><p><b>Choose your test setting</b></p><div class="egp-select">'+spec.inputs.map(n=>'<button type="button" class="btn" data-egp-input="'+n+'" aria-pressed="'+(s.input===n)+'">'+reading(n).inputText+'</button>').join('')+'</div></div>'+
        '<div><p>What '+rig.result.toLowerCase()+' do you expect at <b>'+reading(s.input).inputText+'</b>? Pick a prediction to run the test.</p><div class="egp-select">'+predictions(key,s.input).map(r=>'<button type="button" class="btn" data-egp-guess="'+r.setting+'">'+r.outputText+'</button>').join('')+'</div></div></div>';
      const r=log.second||log.first;
      return '<div class="egp"><div id="egp-first" tabindex="-1"><div class="eyebrow">First test · '+log.first.inputText+'</div><p>You predicted <b>'+log.prediction.outputText+'</b>. The model gave <b>'+log.first.outputText+'</b>.</p><p>'+log.first.formula+' = '+log.first.value+'</p></div>'+
        '<div><h3>Find the limit</h3><p>'+log.goal+'</p></div>'+
        '<div><div class="egp-meter" id="egp-current" aria-live="polite" aria-atomic="true">'+measure(r)+'</div>'+
        '<label for="egp-control" class="egp-label">'+rig.control+'</label>'+
        '<div class="egp-dial"><button type="button" class="btn" aria-label="Decrease '+rig.control.toLowerCase()+'" data-egp-step="-1">−</button>'+
        '<input id="egp-control" type="range" min="'+rig.min+'" max="'+rig.max+'" step="'+rig.step+'" aria-valuetext="'+r.inputText+'" value="'+r.setting+'">'+
        '<button type="button" class="btn" aria-label="Increase '+rig.control.toLowerCase()+'" data-egp-step="1">+</button></div></div>'+
        '<details><summary>Review the model and first test</summary><p>'+rig.description+'</p><button type="button" class="textbtn" id="egp-restart">Choose another first test</button></details></div>';
    }
    function setup(root,s,patch){
      // Only update the reading during a drag. Replacing the range input loses
      // the iPad pointer capture and would prevent a continuous measurement.
      const submit=byId('fp-submit');
      if(submit)submit.hidden=!trial(s);
      root.querySelectorAll('[data-egp-input]').forEach(b=>b.onclick=()=>patch({input:Number(b.dataset.egpInput)}));
      root.querySelectorAll('[data-egp-guess]').forEach(b=>b.onclick=()=>{
        patch({guess:Number(b.dataset.egpGuess)});
        reveal(byId('egp-first'));
      });
      const input=root.querySelector('#egp-control');
      if(!input)return;
      const steps=root.querySelectorAll('[data-egp-step]');
      const limits=()=>{
        for(const b of steps)b.setAttribute('aria-disabled',String(Number(input.value)===(b.dataset.egpStep==='1'?rig.max:rig.min)));
      };
      function adjust(n){
        const r=reading(n);
        input.value=String(r.setting);
        input.setAttribute('aria-valuetext',r.inputText);
        root.querySelector('#egp-current').innerHTML=measure(r);
        patch({comparison:r.setting===s.input?undefined:r.setting},false);
        limits();
      }
      limits();
      steps.forEach(b=>b.onclick=()=>adjust(Number(input.value)+Number(b.dataset.egpStep)*rig.step));
      input.oninput=()=>adjust(Number(input.value));
      root.querySelector('#egp-restart').onclick=()=>{
        patch({guess:undefined,comparison:undefined});
        reveal(root.querySelector('[data-egp-input][aria-pressed=true]'));
      };
    }
    addMission(id,{
      title,description,action:'Check my setting',clean,render,setup,
      init(count=0){
        // The integrated profile may contain an experiment from an earlier
        // engineering save. Open it on first use, then alternate fresh trials.
        const earlier=cleanTrial(key,state.engineering?.projects?.trials?.[key]);
        if(!count&&earlier)return earlier;
        const start=earlier?spec.inputs.indexOf(earlier.input):0;
        return {input:spec.inputs[(start+count)%2]};
      },
      hint:'Use the example reading and the model rule for your prediction. '+clue,
      summary,check:outcome
    });
  }
})();
