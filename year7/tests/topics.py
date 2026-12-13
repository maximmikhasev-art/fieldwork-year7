"""Regression checks for the compiled topic library, with no external requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, tempfile
path=Path(__file__).resolve().parent.parent
url=(path/'Fieldwork_Year_7_Expanded.html').as_uri()
out=path/'tests'/'reports'
out.mkdir(exist_ok=True)
chrome=os.environ.get('CHROME') or None
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width,height in [(768,1024),(390,844),(320,720),(1280,890)]:
  page=b.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,offline=True)
  page.set_default_timeout(3800)
  faults=[]
  page.on('pageerror',lambda e:faults.append(str(e)))
  page.on('request',lambda r:faults.append(r.url) if r.url.startswith('http') else None)
  page.goto(url);page.evaluate('document.fonts.ready')
  l=page.locator
  def tap(s):l(s).first.tap()
  def change(k,v):l(k).select_option(v)
  def snap(n):
    assert not faults,faults
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),n
    page.screenshot(path=out/f'{width}-{n}.png')
  try:
    if width==320:
      tap('#settings');tap('#opt-large');tap('#opt-contrast');tap('#opt-focus');tap('#apply')
    snap('home')
    tap('[data-scope=all]');snap('all')
    counts=page.evaluate('Object.fromEntries(scopeSections.map(([s])=>[s,cardsIn(s).length]))')
    assert sum(counts.values())==406,counts
    assert l('[data-card]').count()==406
    for k,v in counts.items():
      change('#sc-sub',k)
      assert l('[data-card]').count()==v
    change('#sc-sub','combined')
    assert l('[data-card]').count()==111
    change('#sc-sub','all');change('#sc-kind','start')
    assert l('[data-card]').count()==197
    change('#sc-kind','any')
    l('#sc-search').fill('Mendeleev')
    assert l('[data-card]').count()>=1
    l('#sc-search').fill('')
    change('#sc-sub','mathematics')
    tap('.sc-group summary')
    snap('maths')
    tap('.sc-group[open] [data-pin]');l('.sc-group[open] [data-pin]').nth(1).tap();l('.sc-group[open] [data-pin]').nth(2).tap()
    assert l('#picked').inner_text().endswith('(3)')
    tap('#picked')
    td=l('#sc-when').get_attribute('min')
    l('#sc-when').fill(td);tap('#sc-date [type=submit]')
    assert l('[data-card]').count()==3
    snap('test')
    tap('#sc-run')
    for i in range(3):
      assert not l('#sc-model').is_visible()
      l('#sc-notes').fill('My answer '+str(i)+' <text> & words')
      tap('#sc-reveal')
      assert l('#sc-model').is_visible()
      tap('#sc-retry' if i==0 else '#sc-got')
      assert ('Finish' in l('#sc-next').inner_text())==(i==2)
      tap('#sc-next')
    assert l('.sc-review').count()==3
    tap('#sc-return')
    assert l('[data-card]').count()==3
    page.reload()
    tap('nav [data-go=journal]');tap('[data-filter=retry]')
    assert l('[data-card]').count()==1
    tap('[data-card]')
    assert 'My answer' in l('#sc-notes').input_value()
    tap('#profile');tap('#backup-panel > summary')
    with page.expect_download() as task:tap('#backup-save')
    dest=out/f'{width}.json'
    task.value.save_as(dest)
    l('#backup-file').set_input_files(str(dest))
    l('#modal').wait_for(state='hidden')
    assert page.evaluate('testTopics().length===3 && testTopics().every(t=>topicState(t).due===schoolDay())')
    tap('[data-subject=arabic]');snap('subject')
    tap('[data-scope=arabic]');tap('.sc-group summary');tap('.sc-group[open] [data-card]')
    tap('#sc-reveal');snap('arabic')
    assert l('main [lang=ar]').count()>0
    tap('nav [data-go=revise]')
    snap('revision')
    if width in [320,768]:
     errors=page.evaluate('''async ()=>{
       const errors=[];
       for(let t of allCards){
         topicCard(t.id);
         await Promise.resolve();
         let learn=document.querySelector('#sc-learn');
         let c=document.querySelector('.sc-citations');c.open=true;
         document.querySelector('#sc-reveal').click();
         await Promise.resolve();
         const a=c.querySelectorAll('li a');
         if(document.documentElement.scrollWidth>window.innerWidth+1 || !document.querySelector('#sc-model').offsetHeight || a.length!==t.refs.length || !learn.textContent.trim() || !document.querySelector('.sc-task').textContent.trim() || !document.querySelector('#sc-feedback').textContent.trim())errors.push([t.id,t.title,document.documentElement.scrollWidth]);
       }
       return errors;
     }''')
     assert not errors,errors
    assert not faults,faults
    print(width,'PASS. UI, 406 records, combined science, 3-topic session, transfer and RTL.',flush=True)
  except Exception as e:
    print('FAIL',width, str(e)[:740],faults, l('main').inner_text()[:350],flush=True)
    page.screenshot(path=out/f'{width}-failure.png')
    raise
  finally:page.close()
 b.close()
