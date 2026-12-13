"""Exercise the six engineering strands through the unified hub, including saves.

Run after python year7/build.py. Each viewport gets a fresh local pupil.
CHROME and HUB_URL may override the browser binary and the build under test.
"""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

edition = Path(__file__).resolve().parent.parent / 'Fieldwork_Year_7_Expanded.html'
url = os.getenv('HUB_URL') or edition.as_uri()

# Use answers from the subject bank only to drive the UI. All progress must
# come from the form itself and survive the real backup validator and reloads.
exercise = """() => {
    const units=[...modules['units-a'].unitsA,...modules['units-b'].unitsB];
    const ensure=(condition, message)=>{if(!condition) throw Error(message)};
    const click=selector=>{
        const el=main.querySelector(selector);
        ensure(el,'Missing '+selector+' in '+main.innerText.slice(0,100));
        el.click();
    };
    const layout=()=>ensure(document.documentElement.scrollWidth<=innerWidth+1,
        'Horizontal overflow at '+main.innerText.slice(0,75));
    const E=state.engineering;
    const copy=()=>readProgress(JSON.stringify({type:'fieldwork-year7',version:1,
                     nickname:'Regression',progress:state})).progress.engineering;
    const answer=u=>{
        const q=modules.engine.currentQuestion(E,u);
        ensure(q,'Missing question in '+u.id);
        const input=byId('ep-answer');
        input.value=String(q.answer);
        input.dispatchEvent(new Event('input',{bubbles:true}));
        byId('ep-form').requestSubmit();
        ensure(E.session.solved && E.session.outcome==='answered','Rejected '+q.prompt);
        ensure(byId('ep-next'),'Missing next button');
        layout();
    };
    let stages=0,questions=0;
    for(const unit of units){
        const id='eng'+unit.id;
        const project=modules.projects.projects.find(p=>p.unitId===unit.id);
        const credit=()=>modules.engine.projectCredits(E,project.id);
        for(let stage=1;stage<=4;stage++){
            // The first task is already open after the touch and reload test.
            if(unit.id!==1||stage!==1){
                learningPath(id);
                click('[data-eng-start="'+id+'"][data-eng-mode="mission"]');
            }
            ensure(E.session.unitId===unit.id && E.session.items.length===5,'Wrong mission');
            for(let i=1;i<=5;i++){
                ensure(E.session.index===i-1,'Skipped a question');
                layout();
                answer(unit);
                questions++;
                ensure(credit()===(stage-1)*5+i,'Incorrect task credit');
                ensure(E.session.unlockedStage===(i===5?stage:0),'Incorrect unlock');
                if(i===1&&stage===1&&unit.id===1){
                    ensure(E.units[1].skills[0].assisted===1,'Hint counted as independent');
                    ensure(E.session.items[1].retry===true,'Missing adaptive retry');
                }
                click('#ep-next');
            }
            ensure(E.session.done,'Stage did not end');
            ensure(main.querySelector('[data-path="'+id+'"]'),'Missing gallery return for '+id);
            ensure(copy().projects.credits[project.id]===stage*5,'Lost milestone in backup');
            layout();
            stages++;
        }
        learningPath(id);
        click('[data-eng-start="'+id+'"][data-eng-mode="challenge"]');
        for(let i=0;i<3;i++){
            ensure(E.session.mode==='challenge' && E.session.index===i,'Wrong challenge step');
            answer(unit);
            click('#ep-next');
        }
        ensure(E.units[unit.id].challenge.independent===1,'Lost challenge');
        click('#ep-more');
        const before=credit();
        click('#ep-reveal');
        ensure(credit()===before,'Worked solution awarded credit');
        click('#ep-next');
        click('#ep-back');
        click('[data-eng-start="'+id+'"][data-eng-skill="1"]');
        ensure(modal.open,'Switched without checking draft');
        byId('ep-switch').click();
        for(let i=0;i<3;i++){
            ensure(E.session.focusSkill===1 && E.session.items[i].skill===1,'Wrong skill');
            answer(unit);
            click('#ep-next');
        }
        ensure(credit()===26,'Post-project practice was lost');
        ensure(copy().units[unit.id].challenge.independent===1,'Backup lost challenge');
    }
    return [stages,questions];
}"""


def check(browser, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height},
                            has_touch=True, is_mobile=True, offline=url.startswith('file:'))
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)[:180]))
    page.goto(url)
    page.evaluate('document.fonts.ready')

    def tap(selector):
        page.locator(selector).first.tap()

    if width == 320:
        for selector in ['#settings', '#opt-large', '#opt-contrast', '#apply']:
            tap(selector)
    tap('[data-subject=mathematics]')
    tap('[data-path=eng1]')
    tap('[data-eng-start=eng1][data-eng-mode=mission]')
    assert page.locator('.ep-place th.ep-chosen').count() == 1
    answer = page.locator('#ep-answer')
    answer.fill('!')
    tap('#ep-form button[type=submit]')
    assert page.evaluate('state.engineering.session.attempts') == 0
    digit = page.locator('.ep-place td.ep-chosen').inner_text()
    answer.fill(digit)
    tap('#ep-form button[type=submit]')
    assert 'Check answer' in page.locator('#ep-reply').inner_text()
    assert page.locator('.ep-place figcaption').count() == 1
    tap('#ep-hint')
    assert page.locator('#ep-reply .clue').count() == 1
    answer.fill('0.')
    tap('#ep-pause')
    tap('#ep-home')
    page.reload()
    if not page.locator('[data-eng-resume]').count():
        tap('[data-subject=mathematics]')
        tap('[data-path=eng1]')
    tap('[data-eng-resume]')
    assert answer.input_value() == '0.'
    assert page.evaluate('state.engineering.session.assisted')
    assert page.evaluate(exercise) == [24, 120]
    page.reload()
    assert page.evaluate('Object.values(state.engineering.projects.credits)') == [26] * 6
    assert not errors, errors
    page.close()
    print(width, 'PASS 24 milestones, 120 build tasks, six challenges, targeted skills and restore')


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=os.getenv('CHROME') or None,
                                      args=['--disable-dev-shm-usage', '--disable-gpu'])
        for viewport in ((820, 1180), (320, 720)):
            check(chromium, *viewport)
        chromium.close()
