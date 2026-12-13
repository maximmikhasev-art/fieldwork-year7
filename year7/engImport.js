// These optional transfers only read earlier editions. Old links and passes
// are never included in a new profile, even when both sites share an origin.
function engImportPanel(){
  const {CLOUD_SITE_ORIGIN}=modules['cloud-config'];
  const online=location.origin===CLOUD_SITE_ORIGIN&&location.protocol==='https:'&&globalThis.crypto?.subtle&&globalThis.fetch;
  const passForm=(prefix,name)=>online?
    '<details><summary>Use my old '+name+' pass</summary><p>Use your own private pass. We check the earlier save and forget the pass.</p>'+
    '<form id="'+prefix+'-cloud" autocomplete="off"><label for="'+prefix+'-pass">Earlier '+name+' pass</label>'+
    '<input id="'+prefix+'-pass" class="line-input" type="password" maxlength="64" autocomplete="off" required autocapitalize="none" spellcheck="false">'+
    '<button type="submit" class="btn">Check pass</button></form></details>':'';
  return '<details class="backup-panel" id="ei-panel"><summary>Bring work from an earlier edition</summary>'+
    '<div id="ei-sources"><section><strong>Year 7 hub</strong>'+
    '<p>Copy your earlier schoolwork to a new nickname here. The original stays separate.</p>'+
    '<div id="eh-local"></div>'+passForm('eh','hub')+
    '<p class="fineprint">For a Year 7 backup file, use “Open a copy” in the backup menu.</p></section>'+
    (state.engCopied===true?'':'<section><strong>Maths projects and practice</strong>'+
      (book.active==='guest'?'<p>Choose or add your nickname first. Then open this menu again to add your earlier maths work.</p>':
      '<p>Copy your maths work into <strong><bdi>'+esc(profileInfo().name)+'</bdi></strong> once.</p>'+
      '<div id="ei-local"></div>'+passForm('ei','maths')+
      '<button type="button" class="btn" id="ei-browse">Choose maths backup file</button>'+
      '<input type="file" id="ei-file" accept=".json,application/json" hidden>')+'</section>')+
    '</div><p id="ei-message" role="status"></p><div id="ei-preview" hidden></div></details>';
}

// Two records may describe the same work. Take the stronger evidence for
// each kind of response, never award the same achievement twice.
function combineEngProgress(current,older,units){
  const {freshState,importProgress}=modules.engine;
  const result=current?importProgress(JSON.stringify(current),units):freshState();
  const strongest=(a,b)=>({
    independent:Math.max(a?.independent||0,b?.independent||0),
    assisted:Math.max(a?.assisted||0,b?.assisted||0)
  });
  for(const [unit,from] of Object.entries(older.units)){
    const to=result.units[unit];
    result.units[unit]=to?{
      explored:from.explored||to.explored,
      challenge:strongest(from.challenge,to.challenge),
      skills:Array.from({length:Math.max(to.skills.length,from.skills.length)},(_,i)=>strongest(from.skills[i],to.skills[i]))
    }:from;
  }
  for(const [id,n] of Object.entries(older.projects.credits))
    result.projects.credits[id]=Math.max(result.projects.credits[id]||0,n);
  result.projects.choices={...older.projects.choices,...result.projects.choices};
  if(older.projects.trials)result.projects.trials={...older.projects.trials,...result.projects.trials};
  result.models={...older.models,...result.models};
  if(!result.session || (result.session.done && older.session && !older.session.done))result.session=older.session;
  return importProgress(JSON.stringify(result),units);
}

function bindEngImport(change){
  if(!byId('ei-panel'))modal.querySelector('.modal-body')?.insertAdjacentHTML('beforeend',engImportPanel());
  const panel=byId('ei-panel'),source=byId('ei-sources');
  if(!panel||!source)return;
  const key=book.active, pupil=profileInfo().name, target=state;
  const units=[...modules['units-a'].unitsA,...modules['units-b'].unitsB];
  const {createPupilStore,normalisePupilCode}=modules.profiles;
  const store=createPupilStore(), message=byId('ei-message'), preview=byId('ei-preview');
  const hubPass=byId('eh-pass'),pass=byId('ei-pass'),file=byId('ei-file');
  let ticket=0;
  const active=n=>n===ticket&&book.active===key&&state===target&&modal.open&&panel.open&&panel.isConnected;
  function reset(note=''){
    ++ticket;
    source.hidden=false;preview.hidden=true;preview.replaceChildren();
    message.textContent=note;
    if(pass)pass.value='';
    if(hubPass)hubPass.value='';
    if(file)file.value='';
  }
  panel.addEventListener('toggle',()=>{if(!panel.open)reset();});
  modal.addEventListener('close',()=>reset(),{once:true});


  function offerHub(n,name,raw){
    if(!active(n))return;
    const file=readProgress(JSON.stringify({type:'fieldwork-year7',version:1,nickname:name,progress:raw}));
    const data=file.progress;
    const nameTaken=value=>Object.values(book.people).some(p=>p.name.toLowerCase()===value.toLowerCase());
    const base=file.nickname.trim().toLowerCase()==='guest'?'My earlier work':file.nickname.trim();
    let candidate=base,number=1;
    while(nameTaken(candidate))candidate=base.slice(0,15)+' ('+(++number)+')';
    message.textContent='';
    source.hidden=true;preview.hidden=false;
    preview.innerHTML='<strong>Check your Year 7 work</strong><p><bdi>'+esc(file.nickname)+'</bdi> · '+
      Object.keys(data.completed).length+' activities completed · '+Object.keys(data.study).length+' topics opened</p>'+
      '<form id="eh-add"><label for="eh-name">New nickname on this device</label>'+
      '<input required maxlength="22" autocomplete="off" class="line-input" id="eh-name">'+
      '<p>Anyone using this browser can open the copy. To use another device, turn on online saving for the new nickname afterwards.</p>'+
      '<p role="alert" id="eh-error"></p><div class="button-line"><button class="btn primary">Make a local copy</button>'+
      '<button class="btn" type="button" id="eh-cancel">Cancel</button></div></form>';
    const input=byId('eh-name'),error=byId('eh-error');
    input.value=candidate;
    byId('eh-cancel').onclick=()=>{reset();panel.querySelector('summary').focus();};
    byId('eh-add').onsubmit=e=>{
      e.preventDefault();
      if(!active(n))return;
      const name=input.value.trim();
      if(!name||nameTaken(name)){error.textContent='Choose a different nickname for this copy.';input.focus();return;}
      // Reserve a new local record. Never attach progress to a profile with
      // a matching name, or copy the old device's sync metadata.
      const text=JSON.stringify(data);
      let now=Date.now(),id='user'+now;
      try{
        while(book.people[id]||localStorage.getItem(savedKey+'.'+id)!==null)id='user'+(++now);
        localStorage.setItem(savedKey+'.'+id,text);
        try{
          localStorage.setItem(bookKey,JSON.stringify({...book,people:{...book.people,[id]:{name}}}));
        }catch(err){
          localStorage.removeItem(savedKey+'.'+id);throw err;
        }
      }catch{error.textContent='Make space on this device and check that saving is allowed.';return;}
      book.people[id]={name};memorySaves[id]=text;
      ++ticket;change(id);
    };
    input.focus();
  }

  function listEarlierHub(){
    const box=byId('eh-local');box.replaceChildren();
    const people=JSON.parse(localStorage.getItem('fieldwork.hub.people.v2'))?.people||{};
    const entries=Object.entries(people).filter(([id,p])=>/^user[0-9]+$/.test(id)&&typeof p?.name==='string'&&p.name.trim().length&&p.name.length<=22);
    if(localStorage.getItem('fieldwork.hub.v2.guest'))entries.push(['guest',{name:'Guest'}]);
    if(!entries.length)return;
    box.innerHTML='<label for="eh-person">Earlier hub save on this device</label><select class="line-input" id="eh-person">'+
      '<option value="">Choose your earlier save</option>'+
      entries.map(([,p],i)=>'<option value="'+i+'">'+esc(p.name)+'</option>').join('')+'</select>';
    byId('eh-person').onchange=e=>{
      if(!e.target.value)return;
      const [id,user]=entries[Number(e.target.value)];
      e.target.value='';reset();
      try{offerHub(ticket,user.name,JSON.parse(localStorage.getItem('fieldwork.hub.v2.'+id)));}
      catch{reset('That hub save could not be opened. Try a Year 7 backup file.');}
    };
  }

  function bindPass(field,prefix,kind,clientModule,show){
    if(!field)return;
    const detail=field.closest('details');
    detail.addEventListener('toggle',()=>{if(!detail.open)field.value='';});
    byId(prefix+'-cloud').onsubmit=async e=>{
      e.preventDefault();
      let code;
      try{code=normalisePupilCode(field.value);}
      catch{reset('Check the 32 letters and digits in your earlier '+kind+' pass.');return;}
      reset('Checking your earlier '+kind+' save…');const n=ticket;
      try{
        const client=modules[clientModule].createCloudClient(modules['cloud-config'].CLOUD_ENDPOINT);
        const remote=await client.load(code);
        if(!active(n))return;
        if(!remote){reset('No '+kind+' save found. Check that you used your earlier '+kind+' pass.');return;}
        show(n,remote.data.name,remote.data.state);
      }catch{if(active(n))reset('Could not read this save. Check the '+kind+' pass and your connection, or try a backup file.');}
    };
  }

  bindPass(hubPass,'eh','hub','legacy-hub',offerHub);
  // The profile chooser operates independently of prior editions. Only read
  // the earlier names when a pupil explicitly opens the migration section.
  panel.addEventListener('toggle',()=>{
    if(!panel.open)return;
    try{listEarlierHub();}catch{ /* Only online or backup transfers are available. */ }
    if(file)listEarlierMaths();
  });
  if(!file)return;
  function offer(n,label,data,note=''){
    if(!active(n))return;
    const unitsCount=Object.keys(data.units).length;
    const tasks=Object.values(data.projects.credits).reduce((a,b)=>a+b,0);
    if(!tasks&&!unitsCount&&!data.session&&!Object.keys(data.models).length&&!Object.keys(data.projects.trials||{}).length){
      reset('This save has no maths work yet. You can choose a different one.');return;
    }
    const pause=data.session&&!data.session.done;
    const already=target.engineering?.session&&!target.engineering.session.done;
    message.textContent='';
    source.hidden=true;preview.hidden=false;
    preview.innerHTML='<strong>Check your work</strong><p><bdi>'+esc(label)+'</bdi> · '+unitsCount+' of 6 units started · '+tasks+' project '+(tasks===1?'task':'tasks')+'</p>'+
      (note?'<p>'+esc(note)+'</p>':'')+
      (pause?'<p>'+(already?'You already have a paused question here. Your earlier question will stay in the old save.':'Your paused question will come too.')+'</p>':'')+
      '<p>Matching scores use the higher count. Any models or experiments already here stay as they are. This copy will follow your Year 7 saving settings.</p>'+
      '<div class="button-line"><button class="btn primary" type="button" id="ei-apply">Copy to <bdi>'+esc(pupil)+'</bdi></button>'+
      '<button class="btn" type="button" id="ei-cancel">Cancel</button></div>';
    byId('ei-cancel').onclick=()=>{reset();panel.querySelector('summary').focus();};
    byId('ei-apply').onclick=()=>{
      if(!active(n)||target.engCopied)return;
      try{
        const engineering=combineEngProgress(target.engineering,data,units);
        const next={...target,engineering,engCopied:true};
        const text=JSON.stringify(next);
        // Do not commit in memory or enqueue an upload until this browser
        // has accepted the new save, including the one-time marker.
        localStorage.setItem(pupilKey(),text);
        target.engineering=engineering;target.engCopied=true;
      }catch{
        reset('Could not save a copy. Check that this browser can store progress and try again.');return;
      }
      ++ticket;
      save();modal.close();subjectPage('mathematics');
      const where=main.querySelector('.subject-heading')||main.querySelector('h1');
      if(where)where.insertAdjacentHTML('afterend','<p role="status" class="ei-saved">Earlier maths work copied to <bdi>'+esc(pupil)+'</bdi>.</p>');
    };
    byId('ei-apply').focus();
  }

  // Only ask for the named record after a pupil has chosen it. Even a
  // single local name must be selected and confirmed before copying.
  function listEarlierMaths(){
    byId('ei-local').replaceChildren();
    try{
      const choices=store.list();
      if(store.hasLegacy())choices.push({id:null,name:'Earlier unnamed save'});
      if(choices.length){
        const box=byId('ei-local');
        box.innerHTML='<label for="ei-person">Maths save on this device</label><select class="line-input" id="ei-person">'+
          '<option value="">Choose your earlier save</option>'+
          choices.map((p,i)=>'<option value="'+i+'">'+esc(p.name)+'</option>').join('')+'</select>';
        byId('ei-person').onchange=e=>{
          if(!e.target.value)return;
          const chosen=choices[Number(e.target.value)];
          e.target.value='';reset();
          try{
            if(!chosen.id&&!store.hasLegacy())throw Error();
            const storage=chosen.id?store.storageFor(chosen.id):localStorage;
            const result=modules.engine.loadProgress(storage,units);
            offer(ticket,chosen.name,result.state,result.warning);
          }catch{reset('That save could not be opened. Try your maths backup file.');}
        };
      }
    }catch{ /* Profiles may be unavailable in this browser. File import still works. */ }
  }

  byId('ei-browse').onclick=()=>file.click();
  file.onchange=async()=>{
    const f=file.files?.[0];if(!f)return;
    reset('Reading your file…');const n=ticket;
    try{
      if(f.size>500000)throw Error();
      const data=modules.engine.importProgress(await f.text(),units);
      offer(n,f.name,data);
    }catch{if(active(n))reset('Choose a progress file saved by the earlier maths site. Your work here is unchanged.');}
  };
  bindPass(pass,'ei','maths','cloud',(n,name,raw)=>
    offer(n,name,modules.engine.importProgress(JSON.stringify(raw),units)));
}
