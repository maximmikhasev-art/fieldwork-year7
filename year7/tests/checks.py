"""Check every review in the built page and validate legacy/resumed quiz state.

After building, run python tests/checks.py with Python Playwright installed.
CHROME may point at a Chromium executable. HUB_FILE may override the built page.
All activity uses synthetic data in a fresh, offline browser profile.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

source = Path(__file__).resolve().parent.parent
pages = list(source.glob("Fieldwork_Year_7_*.html"))
target = os.environ.get("HUB_FILE")
if not target:
    assert len(pages) == 1, "Build one page or set HUB_FILE"
    target = pages[0]
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,
                           args=["--disable-dev-shm-usage", "--disable-gpu"])
    for width, height in [(768, 1024), (320, 730)]:
        page = br.new_page(viewport={"width":width, "height":height}, offline=True,
                           is_mobile=True, has_touch=True, locale="en-GB")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(4000)
        page.goto(Path(target).resolve().as_uri())
        page.evaluate("document.fonts.ready")
        if width == 320:
            page.evaluate("state.options.large=true;state.options.contrast=true;appearance()")
        ev = page.evaluate
        loc = page.locator
        def press(selector):
            loc(selector).first.tap()
        # Legacy interrupted check 2 was saved in authored order.
        ev("state.quiz={id:'race',index:1,answer:2};save()")
        page.reload()
        ev("quiz('race')")
        assert ev("state.quiz.order.join('')==='012' && state.quiz.answer===2")
        assert loc('[aria-pressed=true].choice').first.get_attribute('data-choice')=='2'
        # Pausing mid-transfer, including any answer selection and order.
        ev("delete state.quiz;state.checks.race=[0,1,2].map(index=>({index,date:'2024-01-03',ok:false}));quiz('race')")
        assert ev("state.quiz.index===3")
        press('#submit-review')
        assert loc('#answer-note .notice').count() == 1
        press('.review button[data-choice="1"]')
        selected=ev("state.quiz")
        page.reload()
        ev("quiz('race')")
        assert ev("state.quiz") == selected
        assert loc('.review [aria-pressed=true]').first.get_attribute('data-choice')=='1'
        assert ev("""()=>{
            const file={type:'fieldwork-year7',version:1,nickname:'Test',progress:state};
            const again=readProgress(JSON.stringify(file)).progress.quiz;
            return again.index===3 && again.answer===1 && again.order.join('')===state.quiz.order.join('');
        }""")
        # Input validation and distinct display order are independent of correctness.
        assert ev("""()=> {
            const q={id:'race',index:5,answer:2};
            const bad=[{index:6},{index:-1},{answer:3},{order:[0,0,1]},{order:[1,0]},{order:[2,1,4]}];
            return validCheckQuiz({...q,order:[2,0,1]}) && bad.every(v=>!validCheckQuiz({...q,...v}));
        }""")
        # The first day had three wrong answers. The next two days corrected
        # the same questions in a legacy save. None of those repeats is new.
        ev("""()=>{
            delete state.quiz;
            const day=n=>[0,1,2].map(index=>({index,date:'2024-01-0'+n,ok:n>1}));
            state.checks.race=[...day(1),...day(2),...day(3)];
        }""")
        assert 'corrected 3' in ev("reviewStatus('race')")
        assert ev("checkEvidence('race').later===0")
        ev("quiz('race')")
        assert ev("state.quiz.index===3")
        answer=ev("state.quiz.order.indexOf(checkBank('race')[3].correct)")
        press(f'button[data-choice="{answer}"]')
        press('#submit-review')
        assert ev("checkEvidence('race').later===1")
        assert 'later day' in loc('#answer-note').inner_text()
        press('.check-record summary')
        assert '0 of 3' in loc('.check-record').inner_text()
        # A deliberate retry is clearly labelled and cannot inflate first tries.
        press('#another')
        answer=ev("state.quiz.order.indexOf(checkBank('race')[4].correct)")
        press(f'button[data-choice="{(answer+1)%3}"]')
        press('#submit-review')
        press('#retry-check')
        assert ev("state.quiz.index===4")
        assert 'practice repeat' in loc('.review .eyebrow').inner_text().lower()
        answer=ev("state.quiz.order.indexOf(checkBank('race')[4].correct)")
        press(f'button[data-choice="{answer}"]')
        press('#submit-review')
        assert ev("checkEvidence('race').later===1")
        assert ev("checkEvidence('race').extra.length===2")
        press('#another')
        assert ev("state.quiz.index===5")
        # Validate all authored answer mappings through the actual UI. Vary the
        # wrong choice and require a distinct set of six questions per lesson.
        report = ev("""async ()=>{
            delete state.quiz;state.checks={};
            const problems=[],headers=new Set(),positions=new Set();
            const obj = (t)=>document.querySelector(t);
            for(const id of ids){
                quiz(id);
                const seen=new Set();
                for(let i=0;i<6;i++){
                    const q=state.quiz,task=checkBank(id)[i];
                    seen.add(task.question);headers.add(task.question);
                    if(q.index!==i)problems.push([id,i,'wrong question']);
                    const index=q.order.indexOf(task.correct);
                    positions.add(index);
                    await Promise.resolve();
                    if(document.documentElement.scrollWidth>innerWidth+1)problems.push([id,i,'width']);
                    if(id.startsWith('arabic')&&!obj('main [lang=ar]'))problems.push([id,i,'language']);
                    const ok=i%2===0,pressed=ok?index:(index+1)%3;
                    obj('main button[data-choice="'+pressed+'"]').click();
                    obj('#submit-review').click();
                    await Promise.resolve();
                    obj('.check-record details').open=true;
                    if(document.documentElement.scrollWidth>innerWidth+1)problems.push([id,i,'feedback width']);
                    if(!!obj('#answer-note .good')!==ok||historyOf(id).at(-1).ok!==ok)problems.push([id,i,'answer']);
                    if(obj('#answer-note').textContent.indexOf(task.why)<0)problems.push([id,i,'why']);
                    obj('#another').click();
                }
                if(seen.size!==6||state.quiz.index!==0||!obj('.review .eyebrow').textContent.includes('Practice repeat'))problems.push([id,'repeat']);
            }
            const raw=JSON.stringify({type:'fieldwork-year7',version:1,nickname:'Test',progress:state});
            const imported=readProgress(raw).progress;
            return [problems,headers.size,positions.size,Object.values(imported.checks).flat().length];
        }""")
        assert report == [[],156,3,156], report
        assert not errors, errors
        print(f"{width}px PASS. All 156 items, selection order, legacy imports, correction, delayed examples and saved progress.")
        page.close()
    br.close()
