// Included in the private, domain-separated cloud client closure. Never add the
// pass, authentication metadata or a network response directly to pupil state.
const permitted=location.origin===CLOUD_SITE_ORIGIN && location.protocol==='https:' &&
  prefix==='fieldwork-year7/progress/v1/' && !!globalThis.crypto?.subtle && !!globalThis.fetch;
const client=permitted?createCloudClient(CLOUD_ENDPOINT):null;
const keyFor=k=>'fieldwork.year7.link.v1.'+k;
const passPattern=/^[a-f0-9]{32}$/;
const present=p=>p.match(/.{4}/g).join('-');
const title='Online saving';
let active=null, panelChange=null, writing=false, previousKey=null;
function metaFor(k){
  if(!client||k==='guest')return null;
  try{
    const m=JSON.parse(localStorage.getItem(keyFor(k)));
    if(m?.consent===true && passPattern.test(m.pass) && validRevision(m.revision) &&
       typeof m.base==='string' && typeof m.name==='string' && m.name.length<=22 && m.name.trim())return m;
  }catch{}
  return null;
}
function writeMeta(k,m){
  try{localStorage.setItem(keyFor(k),JSON.stringify(m));}
  catch{throw new Error('Make space on this device and back up your work. Online saving has paused.');}
}
// Run exactly the same validation as the manual transfer route. Canonical key
// order avoids false conflicts after the profile has been loaded on a new device.
function checkedState(name,contents){
  if(utf8.encode(JSON.stringify({name,state:contents})).length>maxPlainBytes)throw cloudError('too-large');
  try{
    const clean=readProgress(JSON.stringify({type:'fieldwork-year7',version:1,nickname:name,progress:contents})).progress;
    const text=JSON.stringify(clean,(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,value[key]])):value);
    if(utf8.encode(text).length>maxPlainBytes)throw cloudError('too-large');
    return text;
  }catch(error){throw cloudError(error.code==='too-large'?'too-large':'invalid');}
}
function infoText(){
  if(!active||active.key!==book.active)return '';
  if(active.phase==='conflict')return 'Two copies differ. Open your profile to choose.';
  if(active.phase==='error')return 'Online save paused. Open your profile for details.';
  if(active.phase==='saved')return 'Saved on this device and online';
  return 'Saving online…';
}
function renderStatus(){
  const s=byId('saved');if(s)s.textContent=statusText();
  const box=byId('hc-status');
  if(!box||!active||active.key!==book.active)return;
  box.textContent=active.message;
  const conflict=active.phase==='conflict';
  byId('hc-compare').hidden=!conflict;
  if(conflict)byId('hc-summary').textContent='This device · '+brief(state)+'   /   Online · '+brief(JSON.parse(active.other));
  byId('hc-refresh').disabled=active.phase==='working';
  byId('hc-delete').disabled=active.phase!=='saved';
}
function brief(data){
  const n=Object.values(data.checks||{}).reduce((s,r)=>s+r.length,0);
  return Object.keys(data.completed||{}).length+' activities, '+n+' checks, '+Object.keys(data.study||{}).length+' topics opened, '+(data.bay?.runs||[]).reduce((n,r)=>n+r.solved.length,0)+' bay stars, '+Object.values(data.studios?.work||{}).filter(s=>s.sets).length+' studio badges';
}
function writeProgress(k,text){
  try{localStorage.setItem(savedKey+'.'+k,text);}
  catch{throw new Error('Make space on this device before downloading another copy.');}
  memorySaves[k]=text;
}
// Both linking to an existing pass and resolving conflicts preserve old work.
// A safety copy is a local pupil only and receives no link credentials.
function addCopy(name,text,meta=null){
  let k='user'+Date.now(),i=1;
  while(book.people[k])k='user'+(Date.now()+i++);
  let label=name.slice(0,22);
  i=1;
  while(Object.values(book.people).some(p=>p.name.toLowerCase()===label.toLowerCase()))
    label=name.slice(0,15)+' ('+(++i)+')';
  writeProgress(k,text);
  try{
    if(meta)writeMeta(k,meta);
    book.people[k]={name:label};
    localStorage.setItem(bookKey,JSON.stringify(book));
  }catch{
    delete book.people[k];delete memorySaves[k];
    localStorage.removeItem(savedKey+'.'+k);localStorage.removeItem(keyFor(k));
    throw new Error('Make space on this device before linking another profile.');
  }
  return k;
}
function begin(k,meta){
  const session={key:k,meta,phase:'pending',message:'Checking your online copy…',other:null,
    last:JSON.stringify(state),sync:null};
  active=session;
  const same=()=>active===session && book.active===k;
  session.sync=createPupilSync({client,pass:meta.pass,name:meta.name,
    read:()=>checkedState(meta.name,JSON.parse(session.last)),
    normalise:value=>session.other=checkedState(meta.name,value),
    metadata:()=>session.meta,
    acknowledge:({revision,base})=>{
      if(!same())return;
      const next={...meta,revision,base};
      writeMeta(k,next);session.meta=next;
    },
    apply:text=>{
      if(!same())throw cloudError('unavailable');
      writeProgress(k,text);
      writing=true;
      try{
        state=restore();
        keepData();session.last=JSON.stringify(state);
        if(modal.open)modal.close();
        appearance();profilePanel();home();
      }finally{writing=false;}
    },
    report:(phase,message)=>{
      if(!same())return;
      session.phase=phase;
      session.message=phase==='error'&&message.includes('too large')
        ?'This profile exceeds the 128 KiB online limit. Your work stays here. Use “Save a copy” to take a backup.':message;
      renderStatus();
    }
  });
  session.sync.refresh();
}
function closeCurrent(){
  const old=active;active=null;
  if(!old)return;
  // Preserve the previous pupil's snapshot when switching while a debounce is
  // pending. Its completion must never update the newly active pupil's state.
  if(old.phase==='pending'||old.phase==='working')old.sync.refresh().finally(()=>old.sync.stop());
  else old.sync.stop();
}
function onSave(){
  if(!client||writing)return;
  const k=book.active;
  if(k!==previousKey){
    closeCurrent();previousKey=k;
    const meta=metaFor(k);
    if(meta&&storageOK)begin(k,meta);
    renderStatus();return;
  }
  if(!active||active.key!==k)return;
  const now=JSON.stringify(state);
  if(now===active.last)return;
  active.last=now;
  if(active.phase==='conflict'){renderStatus();return;}
  active.sync.changed();
}
function showPanel(change){
  if(!client)return;
  panelChange=change;
  const holder=byId('create-pupil');
  if(!holder)return;
  byId('hc-panel')?.remove();
  const k=book.active,linked=active&&active.key===k;
  const advice='<p class="fineprint">Use a nickname on a trusted device with a parent’s or teacher’s permission. Your nickname, settings, typed answers and progress are encrypted here before saving with Cloudflare. This browser remembers your private Year 7 pass. Anyone with this pass or access to this browser can open the profile.</p>';
  const connect='<label class="hc-consent"><input type="checkbox" id="hc-agree">I have permission to save this profile online and keep the pass on this device.</label>';
  const make=k==='guest'?'<p>Add or select a nickname above to start saving online.</p>':
    '<button type="button" id="hc-enable" class="btn primary">Save '+esc(profileInfo().name)+' online</button>';
  const join='<form id="hc-link"><label for="hc-enter">Already have a Year 7 pass?</label>'+
    '<p class="fineprint">Enter the private pass from your other device. Keep your pass private.</p>'+
    '<input type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64" id="hc-enter" class="line-input" required>'+
    '<button class="btn soft">Open my online profile</button></form>';
  const controls='<p id="hc-status" role="status"></p>'+
    '<div id="hc-compare" hidden><p id="hc-summary"></p><p>Choose which progress to keep online. A separate local profile will keep the other copy.</p>'+
    '<div class="button-line"><button type="button" class="btn" id="hc-local">Use this device</button><button type="button" class="btn" id="hc-remote">Use online</button></div></div>'+
    '<div class="button-line"><button type="button" class="btn soft" id="hc-refresh">Check online save</button>'+
    '<button type="button" id="hc-reveal" aria-expanded="false" class="textbtn">Show private Year 7 pass</button></div>'+
    '<div id="hc-secret" hidden><label for="hc-pass">Private Year 7 pass</label><input id="hc-pass" readonly autocomplete="off" class="line-input">'+
    '<p class="fineprint">Keep this pass somewhere private. On another trusted device, choose your profile button, then Online saving and enter your pass. Close this panel afterwards.</p></div>'+
    '<details><summary>Manage this connection</summary><p>Keep your pass before disconnecting. Your online profile and this device’s local work will stay.</p>'+
    '<button class="btn" type="button" id="hc-unlink">Stop online saving here</button>'+
    '<p class="fineprint">Deleting the online copy stops other linked devices from updating it. Existing local work stays on each device. Check the save first.</p>'+
    '<label class="hc-consent"><input id="hc-sure" type="checkbox">I want to permanently delete this online copy.</label>'+
    '<button type="button" class="btn" id="hc-delete" disabled>Delete online copy</button></details>';
  holder.insertAdjacentHTML('afterend','<details id="hc-panel" class="backup-panel"><summary>'+title+
    (linked?' · Connected':' · Use another device')+'</summary>'+
    (linked?controls:advice+connect+make+join)+'<p id="hc-alert" role="alert"></p></details>');
  const panel=byId('hc-panel'),alert=byId('hc-alert');
  const live=()=>modal.open&&panel.isConnected&&book.active===k;
  function forget(){
    for(const id of ['hc-enter','hc-pass'])if(byId(id))byId(id).value='';
    if(byId('hc-secret')){byId('hc-secret').hidden=true;byId('hc-reveal').textContent='Show private Year 7 pass';byId('hc-reveal').setAttribute('aria-expanded','false');}
  }
  panel.ontoggle=()=>{if(!panel.open)forget();};
  modal.addEventListener('close',forget,{once:true});
  function reopen(){
    showPanel(change);byId('hc-panel').open=true;byId('hc-panel').querySelector('summary').focus();
  }
  function ready(){
    if(!storageOK){alert.textContent='Enable storage on this device before connecting.';return false;}
    if(!byId('hc-agree').checked){alert.textContent='Please check the permission box first.';byId('hc-agree').focus();return false;}
    alert.textContent='';return true;
  }
  if(!linked){
    if(byId('hc-enable'))byId('hc-enable').onclick=()=>{
      if(!ready())return;
      const name=profileInfo().name;
      try{
        checkedState(name,state);
        const pass=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
        const meta={consent:true,pass,name,revision:0,base:''};
        writeMeta(k,meta);
        begin(k,meta);reopen();
        byId('hc-alert').textContent='Use “Show private Year 7 pass” and keep it safe so you can reconnect.';
      }catch(e){
        alert.textContent=e.code==='too-large'?'This profile is over the 128 KiB online limit. Save a local backup.':'Could not prepare this profile. Keep a local backup and check browser storage.';
      }
    };
    byId('hc-link').onsubmit=async e=>{
      e.preventDefault();if(!ready())return;
      const input=byId('hc-enter');
      const pass=input.value.toLowerCase().replace(/[\s-]/g,'');
      if(!passPattern.test(pass)){alert.textContent='Check all 32 letters and digits of your private Year 7 pass.';return;}
      const other=Object.keys(book.people).find(id=>metaFor(id)?.pass===pass);
      input.value='';
      if(other){change(other);return;}
      const submit=panel.querySelector('#hc-link button');
      submit.disabled=true;if(byId('hc-enable'))byId('hc-enable').disabled=true;
      alert.textContent='Checking the pass…';
      try{
        const remote=await client.load(pass);
        if(!live()||!panel.open)return;
        if(!remote){alert.textContent='No online profile found. Check the Year 7 pass on your other device.';return;}
        const name=remote.data.name,base=checkedState(name,remote.data.state);
        const id=addCopy(name,base,{name,pass,consent:true,revision:remote.revision,base});
        change(id);
      }catch{if(live())alert.textContent='Could not open this profile. Check the Year 7 pass and connection. Your local work is unchanged.';}
      finally{submit.disabled=false;if(live()&&byId('hc-enable'))byId('hc-enable').disabled=false;}
    };
    return;
  }
  renderStatus();
  const session=active;
  byId('hc-reveal').onclick=e=>{
    const hidden=byId('hc-secret').hidden;
    byId('hc-secret').hidden=!hidden;byId('hc-pass').value=hidden?present(session.meta.pass):'';
    e.currentTarget.textContent=hidden?'Hide private Year 7 pass':'Show private Year 7 pass';
    e.currentTarget.setAttribute('aria-expanded',String(hidden));
    if(hidden)byId('hc-pass').select();
  };
  byId('hc-refresh').onclick=()=>session.sync.refresh();
  function choose(action){
    if(active!==session||session.phase!=='conflict')return;
    try{
      const snapshot=action==='device'?session.other:checkedState(session.meta.name,state);
      addCopy(profileInfo().name.slice(0,13)+' backup',snapshot);
      session.sync.resolve(action);
    }catch{alert.textContent='A safety copy could not be stored. Save a backup and free up some space first.';}
  }
  byId('hc-local').onclick=()=>choose('device');
  byId('hc-remote').onclick=()=>choose('online');
  function unlink(){
    try{localStorage.removeItem(keyFor(k));}
    catch{alert.textContent='Could not remove this link. Check browser storage.';return;}
    session.sync.stop();active=null;renderStatus();reopen();
    byId('hc-alert').textContent='This profile now saves only on this device.';
  }
  byId('hc-unlink').onclick=unlink;
  byId('hc-delete').onclick=async()=>{
    if(!byId('hc-sure').checked){alert.textContent='Confirm deletion in the checkbox first.';return;}
    if(!live()||session.phase!=='saved'||active!==session)return;
    byId('hc-delete').disabled=true;
    try{
      await client.remove(session.meta.pass,session.meta.revision);
      if(active!==session)return;
      if(live())unlink();
      else{session.sync.stop();active=null;localStorage.removeItem(keyFor(k));renderStatus();}
    }catch{if(live()){alert.textContent='Could not delete this copy. Check the latest save and try again.';renderStatus();}}
  };
}
function refreshCurrent(){
  if(active&&active.phase!=='conflict'&&document.visibilityState==='visible')active.sync.refresh();
}
window.addEventListener('online',refreshCurrent);
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden'&&active?.phase==='pending')active.sync.refresh();
  else refreshCurrent();
});
window.addEventListener('pageshow',event=>{if(event.persisted)refreshCurrent();});
window.addEventListener('storage',e=>{
  if(active&&e.key===keyFor(active.key)&&!e.newValue){active.sync.stop();active=null;renderStatus();if(modal.open&&byId('hc-panel'))showPanel(panelChange);}
});
window.hubConnect={save:onSave,panel:showPanel,status:infoText};
