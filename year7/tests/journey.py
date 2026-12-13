"""Regression for the common learning path, ordering puzzles and progress isolation."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = os.getenv('HUB_URL') or (Path(__file__).resolve().parents[1] / 'Fieldwork_Year_7_Expanded.html').as_uri()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-dev-shm-usage','--disable-gpu'])
    for width in (320,820):
        p=b.new_page(viewport={'width':width,'height':920},is_mobile=True,has_touch=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto(url)
        p.evaluate("""() => {
          if(innerWidth<400){state.options.large=true;state.options.contrast=true;appearance()}
          localStorage.setItem('fieldwork.hub.v2.guest',JSON.stringify(state));
          localStorage.setItem('fieldwork-maths.progress.v1', JSON.stringify(modules.engine.freshState()));
          save();
        }""")
        orig=p.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('fieldwork.hub')||k.startsWith('fieldwork-maths')).sort()")
        p.locator('[data-subject=arabic]').first.tap()
        p.locator('[data-path=arabic]').first.tap()
        p.locator('[data-sequence=arabic]').tap()
        p.locator('[data-piece="0"]').tap()
        p.reload()
        p.locator('.hub-hero [data-sequence=arabic]').tap()
        assert p.evaluate('state.journey.tiles.arabic.picks.join()==="0"')
        p.locator('[data-piece="0"]').tap()
        p.evaluate("""() => {
          const click=selector=>{const el=main.querySelector(selector);if(!el)throw Error('Missing '+selector);el.click()};
          const fits=()=>{if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Overflow '+state.current+' '+mode)};
          for(const id of ids){
            learningPath(id);fits();
            click('[data-reopen]');fits();
            if(!main.querySelector('#sc-reveal'))throw Error('Missing worked task '+id);
            click('[data-path]');fits();click('[data-sequence]');
            for(let i=0;i<2;i++){
              fits();
              if(!byId('jr-check').disabled)throw Error('Incomplete order allowed');
              for(const n of [1,2,0])click('[data-piece="'+n+'"]');
              click('#jr-check');
              if(!byId('jr-feedback').innerText.includes('Try changing'))throw Error(id);
              click('#jr-clue');fits();
              for(const n of [1,2])click('[data-piece="'+n+'"]');
              for(const n of [1,2])click('[data-piece="'+n+'"]');
              click('#jr-check');fits();click('#jr-next');fits();
            }
            if(!state.journey.practice[id])throw Error('Lost practice '+id);
          }
          if(state.fair.rounds!==ids.length)throw Error('Stars');
          const result=readProgress(JSON.stringify({type:'fieldwork-year7',version:1,nickname:'Guest',progress:state}));
          if(Object.keys(result.progress.journey.practice).length!==ids.length)throw Error('Incomplete backup');
          journal();fits();
        }""")
        p.reload()
        assert p.evaluate('Object.keys(state.journey.practice).length===26 && !state.completed.arabic')
        assert orig==p.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('fieldwork.hub')||k.startsWith('fieldwork-maths')).sort()")
        p.locator('#profile').click()
        p.locator('#ei-panel > summary').click()
        p.select_option('#eh-person','0')
        p.fill('#eh-name','Earlier edition')
        p.locator('#eh-add button.primary').click()
        assert p.evaluate("profileInfo().name==='Earlier edition' && !state.fair.rounds")
        assert not errors,errors
        print(width,'PASS 26 paths, 52 puzzles, 26 linked topics, Arabic resume, legacy isolation and import')
        p.close()
    b.close()
