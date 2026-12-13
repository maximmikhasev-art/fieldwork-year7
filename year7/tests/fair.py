"""Integration tests for project lifecycle, both saved editions, shared race and fair."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
examples=json.loads((here/'examples.json').read_text())
examples.update(json.loads((here/'engProjects.json').read_text()))
assert len(examples)==25 and all(len(items)==2 for items in examples.values())
out=here/'reports';out.mkdir(exist_ok=True)
url=os.getenv('HUB_URL') or (here.parent/'Fieldwork_Year_7_Expanded.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-dev-shm-usage','--disable-gpu'])
 for w,h in [(768,1024),(320,720),(1280,900)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,offline=url.startswith('file:'))
  l=p.locator;E=p.evaluate
  p.set_default_timeout(4500);errors=[]
  p.on('pageerror',lambda ex: errors.append(str(ex)[:130]))
  p.goto(url);E('document.fonts.ready')
  def tap(s):l(s).first.tap()
  def snap(name):
   assert not errors,errors
   assert E('document.documentElement.scrollWidth<=innerWidth+1'),(name,w)
   p.screenshot(path=out/f'fair{w}-{name}.png',full_page=True)
  if w==320:
   tap('#settings');tap('#opt-large');tap('#opt-contrast');tap('#apply')
  snap('home')
  tap('main [data-subject=mathematics]');tap('[data-path=race]');tap('main [data-play=race]');snap('race')
  tap('#penalty button:nth-child(2)');tap('#guess button:first-child');tap('#judge')
  assert 'tie' in l('#win').inner_text().lower()
  tap('#toDecision');l('#tie').fill('.09')
  p.reload();tap('main [data-play=race]')
  assert l('#tie').input_value()=='.09'
  tap('#limit button:nth-child(3)');tap('#publish')
  assert l('#photo svg').count()==1
  tap('#next');l('#official').fill('8.03');tap('#second button');tap('#confirm')
  snap('signed');tap('#create');tap('#cover');l('#mytime').fill('6.04');tap('#verdict button:nth-child(3)');tap('#compare')
  assert 'confirmed' in l('#peer').inner_text()
  tap('#fromDesigner');tap('#seeFair');snap('fair')
  assert E('made("race").data.rematch')
  tap('[data-fair-group=physics]');tap('[data-play=physics2]');tap('#fp-submit')
  assert l('#fp-reply').inner_text()
  tap('#fp-clue');tap('#fp-stop');p.reload();tap('main [data-play=physics2]')
  assert l('#fp-help').inner_text()
  failures=E("""(examples)=>{
   const errors=[];
   for(const [id,data] of Object.entries(examples)){
    try{
     const m=missions[id];
     for(const s of data){
      openProject(id,true);
      const d=fairData().drafts[id];d.data=m.clean(s);
      openProject(id);
      if(document.documentElement.scrollWidth>innerWidth+1)errors.push(id+' overflows');
      byId('fp-submit').click();
      if(!made(id)||!byId('fp-print'))errors.push(id+' rejected');
      if(document.documentElement.scrollWidth>innerWidth+1)errors.push(id+' shelf overflows');
     }
     byId('fp-compare').click();
     if(!main.innerText.includes('View latest version'))errors.push(id+' not restored');
    }catch(e){errors.push(id+' '+e.message);}
   }
   return errors;
  }""",examples)
  assert not failures,failures
  E('fairView()');snap('complete')
  assert 'All nine' in l('.fp-skytext').inner_text()
  tap('#showcase');snap('exhibition')
  assert l('.fp-piece').count()==9
  E('openProject("science")');snap('science')
  p.reload();tap('nav [data-go=journal]');assert l('.fp-record').count()==26
  assert E("""()=>{let f=readProgress(JSON.stringify({type:'fieldwork-year7',version:1,nickname:'Example',progress:state}));return Object.values(f.progress.fair.shelf).flat().length===51}""")
  assert not errors,errors
  print('Passed',w,'26 projects, 51 versions, race and exhibition')
  p.close()
 b.close()
