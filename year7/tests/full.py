"""Offline behavioural regression test for the assembled Fieldwork Year 7 Hub.

Install Python Playwright and its Chromium browser, or point CHROME to an existing executable.
Run from the source directory with 'python tests/full.py'. Optional widths e.g. 320 390.
If the tests directory is beside build.py, run python tests/full.py after the build.
Environment: FULL_TOPICS='history history2' tests only these. Set LARGE=1 for
high contrast and larger type. The script uses fresh contexts, no pupil data,
and never changes the distributed artifact. Only openTopic() is called
directly to decouple these tests from the order of the subject tiles.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys, traceback, time, json
from concurrent.futures import ThreadPoolExecutor
from collections import Counter

HUB=Path(__file__).resolve().parent.parent
FILE=Path(os.environ.get('HUB_FILE',HUB/'Fieldwork_Year_7_Expanded.html')).resolve()
CHROME=os.getenv('CHROME') or None
OUT=Path(__file__).parent / 'runs'
OUT.mkdir(exist_ok=True)
topics='science maths english computing geography rhythm race safety history history2 arabic arabic2 english2 geography2 physics2 ict2 chemistry chemistry2 biology biology2'.split()
engineering=json.loads((HUB/'tests'/'engExamples.json').read_text(encoding='utf-8'))
assert set(engineering)=={'eng'+str(i) for i in range(1,7)}
topics.extend(engineering)
TOPICS=os.getenv('FULL_TOPICS',' '.join(topics)).split()
SIZES={320:670,390:844,768:1024,1024:768,1280:860}
NARRATIVE='A lantern winked once, then vanished.'
def keys(prefix,ids):return [prefix+str(i) for i in ids]
def opts(name,i):return f'[data-key={name}][data-choice="{i}"]'
def bio(name,items):return [f'[data-by={name}][data-i="{i}"]' for i in items]
def ar(**kwargs):
    return [opts(k,v) if k in ('reason','plan') else f'[data-ar-key={k}][data-ar-index="{v}"]' for k,v in kwargs.items()]
def sel(selector,value):return ('select',selector,str(value))
def field(selector,value):return ('fill',selector,str(value))
def key(selector,s):return ('press',selector,s)
def chart(keyname,n):return [key(keyname,'Home')]+[key(keyname,'ArrowRight')]*n
def hab(name):return f'[data-hab-key="{name}"][data-hab-by="1"]'
def geo(k,n):return f'[data-geo={k}][data-value="{n}"]'
def reef(moves):return [f'[data-reef-move={m}]' for m in moves]
def step(name,n):return f'[data-xstep="{name}"][data-dir="{n}"]'
STEPS={
 'science':[chart('#ml-slide',8),['[data-moon-path="1"]',opts('cause',1)],['[data-moon-phase="2"]',opts('kind',0)]],
 'maths':[[hab('fenceWidth')]*4,['[data-hab-view="2"]',field('[data-hab-loss]','4')],[hab('plotWidth'),hab('plotLength')]],
 'english':[['#eng-boat-0','#eng-rope-1'],['#eng-clue-1',opts('effect',2)],[field('#eng-draft',NARRATIVE),sel('#eng-tone','tense'),sel('#eng-kept','vanished')]],
 'computing':[reef('RRUUR'),['[data-reef-slot="2"]']+reef('U'),reef('RRU')+['[data-reef-times="2"]']],
 'geography':[[geo('path',1)],[geo('run',400)],[geo('summit',2)]],
 'rhythm':[['#ry-slot-1','#ry-pitch-2','#ry-slot-3','.ry-step'],['#ry-slot-6','#ry-slot-7','#ry-pitch-1','#ry-slot-2','#ry-slot-3'],keys('#ry-slot-',[0,2,3,4,5,7])+['#ry-pitch-2','#ry-slot-2']],
 'race':[chart('[data-race=gap]',9),['[data-dig="3"]',field('#mt-value','0.01')],chart('[data-race=penalty]',10)+[opts('headline',1)]],
 'safety':[[f'[data-hide="{i}"]' for i in [1,2,4]],[opts('claim',1)],['[data-care="0"]','[data-care="2"]']],
 'history':[keys('#hs-tray-',[0,2]),keys('#hs-routes-',[0,2]),['#hs-star-0','#hs-connection-1','#hs-unknown-0']],
 'history2':[keys('#hs-order-',range(4)),keys('#hs-month-',[1,2,3])+['#hs-gap-1'],[sel('#hs-warning',1),sel('#hs-cause',2),sel('#hs-fact',0)]],
 'arabic':[ar(plot=1),ar(back=0,reason=1),ar(place=1,side=0,reference=0)],
 'arabic2':[ar(quote=2,plan=2),ar(dem0=1,end0=1),ar(dem1=1,end1=0,dem2=0,end2=1)],
 'english2':[['#fw-line-1','#fw-line-3'],[sel('#fw-kind-'+str(i),v) for i,v in enumerate([1,0,2])],['#fw-end-0','#fw-proof-1',opts('claim',0)]],
 'geography2':[[sel('#fw-hot',5),field('#fw-rain','1')],chart('#fw-mm',10)+[opts('average',1)],[sel('#fw-trip',9),opts('advice',0)]],
 'physics2':[[step('sail',-1)]*3,['[data-xground=track][data-r="50"]',opts('motion',1)],['[data-xground=surface][data-r="60"]',step('drive',-1)]],
 'ict2':[['[data-xcell=B3]'],['[data-xcell=B2]','[data-xcell=B4]'],['[data-xcell=C2]','[data-xcell=C4]']+[step('yiti',1)]*4+['[data-xday="1"]']],
 'chemistry':[['#ch-warm','#ch-step'],['#ch-numbers',opts('spread',2)],['#ch-melt','#ch-pour','#ch-set']],
 'chemistry2':[['#ch-select-0','#ch-select-3'],['#ch-replace',opts('pure',1)],['#ch-add-2','#ch-add-2','#ch-add-0']],
 'biology':[bio('shared',[0,2,4]),bio('lamp',[1])+[opts('absorber',1)],bio('sample',[0])+[opts('evidence',2)]],
 'biology2':[bio('route',[0,1,2]),bio('direct',[1,3]),bio('missing',[1])+[opts('owlMeal',0)]]
}
STEPS.update(engineering)
assert len(topics)==26 and set(STEPS)==set(topics)
METRICS="""() => {
  const nodes=[...document.querySelectorAll('main button, main textarea, main input, main select, dialog button, main svg[role="img"]')];
  const off=nodes.filter(n=>{
    const rect=n.getBoundingClientRect();
    return rect.width && (rect.left < -2 || rect.right > innerWidth+2);
  }).map(n=>[n.id||n.className||n.tagName, Math.round(n.getBoundingClientRect().width)]);
  return [document.documentElement.scrollWidth - innerWidth,off];
}"""
def run(width):
    t=time.monotonic(); height=SIZES[width]
    log=OUT/(os.getenv('LOGNAME_PREFIX','')+f'{width}.txt')
    counts=Counter()
    issues=[]
    def report(*values):
        line=f'{width} ' + ' '.join(str(v) for v in values)
        print(line,flush=True)
        with log.open('a') as f:f.write(line+'\n')
    log.write_text('')
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
        pg=br.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,reduced_motion='reduce',locale='en-GB',offline=True)
        pg.set_default_timeout(2300)
        pg.on("pageerror",lambda e:issues.append(('pageerror',str(e))))
        pg.on('request',lambda r:issues.append(('network',r.url)) if r.url.startswith(('http://','https://')) else None)
        pg.goto(FILE.as_uri(),timeout=30000)
        L=pg.locator
        def fit(name):
            overflow,off=pg.evaluate(METRICS)
            if overflow>1 or off:
                issues.append((subject,stage,name,overflow,off))
                if len(issues)<5:pg.screenshot(path=OUT/f'{width}-{subject}-{stage}-{name}.png',full_page=True)
            counts['layouts']+=1
        def act(*actions):
            for a in actions:
                if isinstance(a,str):
                    target=L(a).first
                    if os.getenv('TAP'):target.tap()
                    else:target.click()
                else:
                    what,selector,value=a
                    target=L(selector).first
                    if what=='select':target.select_option(value)
                    elif what=='fill':target.fill(value)
                    else:target.press(value)
        def topic(name):
            pg.evaluate('(id)=>openTopic(id)',name)
        def reload(name):
            pg.reload(wait_until='load')
            topic(name)
            counts['reopens']+=1
        subject='home';stage=0
        try:
            assert set(pg.evaluate('Object.keys(lessons)'))>=set(TOPICS)
            if os.getenv('LARGE'):
                act('#settings')
                for setting in ('contrast','large','focus'):L('#opt-'+setting).check()
                act('#apply')
            fit('home')
            # Every subject must offer all three learning routes in this app.
            groups=['mathematics','physics','chemistry','biology','english','geography','history','ict','arabic']
            listed=[]
            assert not L('a[href*="maths.html"], .fp-engine, iframe').count()
            for group in groups:
                act(f'main [data-subject="{group}"]')
                fit(group)
                assert not L('a[href*="maths.html"], .fp-engine, iframe').count()
                names=pg.evaluate('g=>bySubject(g).items',group)
                assert L('main [data-path]').evaluate_all('els=>els.map(el=>el.dataset.path)')==names
                assert L('main [data-topic]:visible').count()==pg.evaluate('g=>cardsIn(g).length',group)
                assert not L('main details,main select').count()
                assert len(names)>=2,names
                listed.extend(names)
                act(f'[data-prep="{group}"]')
                assert L('#prep-subject').input_value()==group
                assert L('.revise-list [data-quiz]').count()==len(names)
                fit('review-'+group)
                act('nav [data-go=today]')
                counts['subjects']+=1
            assert set(listed)==set(topics)
            for subject in TOPICS:
                try:
                    topic(subject)
                    for stage,actions in enumerate(STEPS[subject],1):
                        assert L('#check').is_visible() and not L('#next').count()
                        fit('question')
                        if stage==1:
                            act('#teach')
                            fit('model')
                            act('#modal [data-choice="0"]')
                            assert L('#example-note').inner_text().strip()
                            act('#return-activity')
                            counts['models']+=1
                            act('#pause','#resume')
                            act('#hint','#example')
                            assert len(L('#support').inner_text())>15
                            fit('hint')
                        act('#check')
                        assert not L('#next').count(), 'empty answer accepted'
                        assert len(L('#response').inner_text())>10, 'missing feedback'
                        counts['rejections']+=1
                        fit('feedback')
                        if subject=='race' and stage==2:
                            act('[data-dig="3"]',field('#mt-value','1'),'#check')
                            assert 'one hundredth' in L('#response').inner_text()
                            reload(subject)
                            assert L('#mt-value').input_value()=='1'
                        act(*actions)
                        fit('selection')
                        act('#check')
                        assert L('#next').is_visible(),L('#response').inner_text()
                        assert not L('#check').count()
                        assert len(L('#response').inner_text())>10
                        if stage!=3:assert 'finish' not in L('#next').inner_text().lower()
                        assert not L('.activity-body :is(button,input,select,textarea):enabled').count()
                        fit('solved')
                        before=[L(k).inner_text() for k in ('h1','#next','#response')]
                        reload(subject)
                        assert L('#next').is_visible(), 'lost completed state'
                        assert [L(k).inner_text() for k in ('h1','#next','#response')]==before
                        act('#next')
                        counts['stages']+=1
                    stage='entry'
                    assert L(f'[data-scene="{subject}"]').is_visible(), 'missing journal entry'
                    fit('saved')
                    if subject=='english':act(field('#reflection','Try an echo in the harbour.'))
                    if not os.environ.get('SKIP_REVIEWS'):
                        stage='review'
                        answers=pg.evaluate('(id)=>checkBank(id).map(q=>q.correct)',subject)
                        assert len(answers)==6
                        act(f'[data-quiz="{subject}"]')
                        prompts=[]
                        for i,choice in enumerate(answers):
                            stage=f'review{i+1}'
                            prompts.append(L('h1').inner_text())
                            fit('quiz')
                            if i==0:
                                act('#submit-review')
                                assert len(L('#answer-note').inner_text())>8
                            miss=(subject=='maths' and i==0)
                            pos=pg.evaluate('(a)=>state.quiz.order.indexOf(a)',choice)
                            if miss:pos=(pos+1)%3
                            act(f'main [data-choice="{pos}"]','#submit-review')
                            assert L('#answer-note .good').is_visible()==(not miss), 'incorrect result'
                            assert len(L('#answer-note').inner_text())>12
                            assert not L('main .choice:enabled').count()
                            counts['reviews']+=1
                            fit('result')
                            if i<5:act('#another')
                        assert len(set(prompts))==6, 'review repeated a prompt'
                        act('#another')
                        assert L('h1').inner_text()==prompts[0]
                        pos=pg.evaluate('(a)=>state.quiz.order.indexOf(a)',answers[0])
                        act(f'main [data-choice="{pos}"]','#submit-review')
                        assert L('#answer-note .good').is_visible()
                        assert pg.evaluate('(id)=>state.checks[id].slice(0,3).filter(x=>x.ok).length',subject)==(2 if subject=='maths' else 3)
                        counts['repeat']+=1
                    act('header nav [data-go=today]')
                    report(subject,'PASS',round(time.monotonic()-t,1),issues[-2:])
                except Exception as exc:
                    report('FAIL',subject,stage,repr(exc),L('main').inner_text()[-430:])
                    issues.append((subject,stage,repr(exc)))
                    pg.screenshot(path=OUT/f'{width}-{subject}-{stage}-failed.png',full_page=True)
                    pg.reload()
            subject='journal'
            pg.reload()
            act('nav [data-go=journal]')
            fit('journal')
            record=L('main').inner_text()
            assert set(pg.evaluate('Object.keys(state.completed)'))>=set(TOPICS)
            if 'english' in TOPICS:assert NARRATIVE in record and 'Try an echo' in record
            act('nav [data-go=revise]')
            fit('revision')
            if L('#plan').count():
                if not L('#which').is_visible():act('.plan summary')
                if L('#which option[value=maths]').count():L('#which').select_option('maths')
                testid=L('#which').input_value()
                td=L('#when').get_attribute('min')
                L('#when').fill(td)
                act('#plan button[type=submit]')
                pg.reload()
                act('nav [data-go=revise]')
                assert pg.evaluate('(id)=>state.tests[id]',testid)==td
                fit('plan')
                act(f'[data-remove="{testid}"]')
                assert not pg.evaluate('(id)=>state.tests[id]',testid)
                counts['plans']+=1
            if L('#profile').count():
                act('#profile',field('#nickname','Test profile 02'),'#create-pupil button')
                assert 'Test profile 02' in L('#profile').get_attribute('aria-label')
                pg.reload()
                act('nav [data-go=journal]')
                assert not L('.journal-row').count()
                assert not pg.evaluate('Object.keys(state.checks).length')
                fit('new-profile')
                act('#profile','[data-person=guest]','nav [data-go=journal]')
                assert L('.journal-row').count()==len(TOPICS)
                counts['profiles']+=1
                if set(TOPICS)==set(topics):
                    assert L('.seal').count()==9
                    act('#profile','#backup-panel > summary')
                    with pg.expect_download() as download:
                        act('#backup-save')
                    filename=OUT/f'progress-{width}.json'
                    download.value.save_as(filename)
                    pg.evaluate('s=>readProgress(s)',filename.read_text())
                    L('#backup-file').set_input_files(str(filename))
                    L('#modal').wait_for(state='hidden')
                    assert 'Guest (2)' in L('#profile').get_attribute('aria-label')
                    pg.reload()
                    act('nav [data-go=journal]')
                    assert L('.journal-row').count()==len(topics)
                    assert L('.seal').count()==9
                    assert 'Try an echo' in L('main').inner_text()
                    counts['transfers']+=1
            report('TOTAL',dict(counts),'issues',issues[:25])
            assert not issues,issues[:4]
            assert counts['stages']==len(TOPICS)*3
            if not os.getenv('SKIP_REVIEWS'):assert counts['reviews']==len(TOPICS)*6
        finally:br.close()
if __name__=='__main__':
    assert FILE.exists(),f'Missing {FILE}'
    widths=[int(s) for s in sys.argv[1:]] or [390,768,1024]
    with ThreadPoolExecutor(max_workers=3) as th:
        runs=[th.submit(run,w) for w in widths]
        failed=False
        for f in runs:
            try:f.result()
            except Exception:
                traceback.print_exc();failed=True
    if failed:raise SystemExit(1)
