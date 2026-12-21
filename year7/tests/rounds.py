"""Offline checks for selection, accessible first steps, resumable revision and fair stars.

Build first, then run with Python Playwright. CHROME and HUB_FILE may override
the browser executable and the compiled HTML path. No pupil accounts are used.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parent.parent
target = os.getenv('HUB_FILE')
if not target:
    pages = list(root.glob('Fieldwork_Year_7_*.html'))
    assert len(pages) == 1, 'Build one page or set HUB_FILE'
    target = pages[0]

with sync_playwright() as pw, TemporaryDirectory() as td:
    br = pw.chromium.launch(executable_path=os.getenv('CHROME') or None,
                            args=['--disable-gpu','--disable-dev-shm-usage'])
    for width, height in [(768, 1024),(320,720)]:
        pg = br.new_page(offline=True,viewport={'width':width,'height':height},
                         is_mobile=True,has_touch=True,locale='en-GB')
        errors = []
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.set_default_timeout(4000)
        pg.goto(Path(target).resolve().as_uri())
        ev = pg.evaluate
        ev('document.fonts.ready')
        if width==320:
            ev('state.options.large=true;state.options.contrast=true;appearance()')
        l = pg.locator
        def tap(selector):
            l(selector).first.tap()
        def fit():
            assert ev('document.documentElement.scrollWidth<=window.innerWidth+1')
            assert not errors,errors
        tap('[data-scope="all"]')
        tap('#sc-run')
        first = ev('state.practice.active.queue')
        assert len({k.split('-')[0] for k in first})==3
        for i in range(3):
            assert l('.sc-activity .eyebrow').inner_text().endswith(f'{i+1} OF 3')
            fit()
            tap('#sc-reveal')
            tap('#sc-retry')
            tap('#sc-next')
        assert l('.sc-review').count()==3
        assert ev('state.fair.rounds')==1
        fit()
        tap('#sc-return')
        tap('#sc-run')
        nxt = ev('state.practice.active.queue')
        assert len(set(first)&set(nxt))==1
        assert l('#sc-first').get_attribute('open') is not None
        tap('[data-sc-first="2"]')
        assert 'look' in l('#sc-tip').inner_text()
        tap('[data-sc-first="1"]')
        assert l('#sc-tip.good').count()==1
        assert not l('#sc-model').is_visible()
        fit()
        tap('#sc-reveal')
        tap('#sc-got')
        tap('#sc-next')
        text='Question 2 · Arabic العربية <example> & text'
        l('#sc-notes').fill(text)
        tap('#sc-pause')
        pg.reload()
        tap('[data-round=resume]')
        assert l('#sc-notes').input_value()==text
        assert l('.sc-activity .eyebrow').inner_text().endswith('2 OF 3')
        assert ev('state.practice.active.queue')==nxt
        tap('#sc-reveal')
        tap('#sc-retry')
        tap('#profile')
        tap('#backup-panel > summary')
        with pg.expect_download() as event:
            tap('#backup-save')
        copy=Path(td)/'demo.json'
        event.value.save_as(copy)
        l('#backup-file').set_input_files(str(copy))
        l('#modal').wait_for(state='hidden')
        pg.reload()
        tap('[data-round=resume]')
        assert l('#sc-notes').input_value()==text
        assert l('#sc-model').is_visible()
        assert l('#sc-retry').get_attribute('aria-pressed')=='true'
        assert ev('state.fair.rounds')==1
        tap('#sc-next')
        assert l('.sc-activity .eyebrow').inner_text().endswith('3 OF 3')
        tap('#sc-reveal')
        tap('#sc-got')
        assert 'Finish' in l('#sc-next').inner_text()
        pg.reload()
        tap('[data-round=resume]')
        tap('#sc-next')
        assert ev('!state.practice.active && state.fair.rounds===2')
        assert l('.sc-review').count()==3
        expected_project=ev('id=>pathForCard.get(id)||null',nxt[1])
        assert l('.sc-play').count()==int(bool(expected_project))
        if expected_project:
            assert l('.sc-play [data-play]').get_attribute('data-play')==expected_project
        fit()
        tap('#sc-return')
        # Preserve the original filter even if an imported round was interrupted.
        l('#sc-sub').select_option('geography')
        l('#sc-search').fill('map scale')
        tap('#sc-run')
        assert '50,000' in l('.sc-task').inner_text()
        pg.reload()
        tap('[data-round=resume]')
        tap('#sc-back')
        assert l('#sc-sub').input_value()=='geography'
        assert l('#sc-search').input_value()=='map scale'
        # Past dates stay out of automatic selections. Old topics are still retrievable.
        res=ev("""()=>{
          state.study={};state.practice=practiceState(null);
          const old=cardsIn('mathematics').slice(0,3),now=cardsIn('physics').slice(0,3);
          for(const t of old)state.study[t.id]={pin:true,due:schoolDay(-1)};
          for(const t of now)state.study[t.id]={pin:true,due:schoolDay(),status:'secure'};
          const oldIds=old.map(t=>t.id);
          topicBrowse('all','picked');
          byId('sc-run').click();
          return {today:state.practice.active.queue,past:planRound(old,true).map(t=>t.id),
             expected:oldIds,teacher:planRound(allCards.filter(t=>t.guided)).length,
             valid:allCards.every(t=>relatedProject(t)===(pathForCard.get(t.id)||'')) &&
                   ids.every(id=>relatedProject(workedTopic.get(id))===id) &&
                   allCards.every(t=>!topicLinks.studio(t)||studioPacks.some(s=>s.id===topicLinks.studio(t)))};
        }""")
        assert len(res['today'])==3 and all(k.startswith('physics-') for k in res['today'])
        assert set(res['past'])==set(res['expected'])
        assert res['teacher']==0 and res['valid']
        # A word in common is insufficient evidence that a method or project fits.
        for title in ('Brownian motion','Binary numbers and addition','Procedures and functions',
                      'River processes and meanders','Make a manageable plan'):
            ev('title=>topicCard(allCards.find(t=>t.title===title).id)',title)
            assert not l('.st-link').count()
            tap('#sc-reveal')
            tap('#sc-got')
            assert not l('.sc-match').count()
        # Open an authored project and a worked method from the same card.
        ev("topicCard(workedTopic.get('ict2').id)")
        tap('#sc-reveal')
        tap('#sc-got')
        tap('.sc-match [data-play="ict2"]')
        assert ev("state.fair.last==='ict2'")
        ev("topicCard(workedTopic.get('ict2').id)")
        tap('[data-lab="ict-formulas"]')
        assert ev("state.studios.last==='ict-formulas' && state.studios.work['ict-formulas'].phase===1")
        fit()
        # Reject unknown topic IDs and arbitrary state from portable backups.
        assert ev("""practiceState({active:{queue:['<bad>'],index:0}}).active===null""")
        assert ev("""practiceState({active:{queue:[allCards.find(t=>t.guided).id],index:0}}).active===null""")
        assert ev("""allCards.find(t=>t.title==='Introducing someone').task.includes('yourself')""")
        # Exercise every first step, including Arabic and enlarged text.
        count=ev("""async()=>{
            let n=0;
            for(const t of allCards.filter(t=>t.move&&!t.guided)){
                state.study[t.id]={status:'retry'};
                topicCard(t.id);await Promise.resolve();
                if(!byId('sc-first').open)throw Error(t.title);
                for(const k of ['2','1']){
                   main.querySelector('[data-sc-first="'+k+'"]').click();await Promise.resolve();
                   if(!byId('sc-tip').textContent || document.documentElement.scrollWidth>innerWidth+1)
                       throw Error(t.title);
                }
                n++;
            }
            return n;
        }""")
        assert count==ev("allCards.filter(t=>!t.guided).length")==405
        assert ev("allCards.filter(t=>t.level==='start').every(t=>t.move)")
        assert ev("""()=>{
          const due=cardsIn('biology').slice(0,3),later=cardsIn('english').slice(0,3);
          state.practice.last=due.map(t=>t.id);
          for(const t of due)state.study[t.id]={pin:true,due:schoolDay(),date:schoolDay(),status:'secure'};
          for(const t of later)state.study[t.id]={pin:true,due:schoolDay(2)};
          return planRound(due.concat(later)).every(t=>t.subject==='english') &&
            planRound(due).some((t,i)=>t.id!==due[i].id);
        }""")
        fit()
        print(width,'PASS',count,'first steps, queues, pause, restore, transfer, dates, filters, awards')
        pg.close()
    br.close()
