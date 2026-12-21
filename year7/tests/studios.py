"""UI regression for the studio lessons in an isolated browser profile.

Run after the web build. Set CHROME for an existing Chromium executable.
HUB_URL can point to a different build. Nothing is uploaded by the test.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.environ.get('HUB_URL') or (Path(__file__).resolve().parents[2] / 'index.html').as_uri()

# Exercise the actual click handlers. Generate the expected key from the reserved
# question number, independently of where that option appears after shuffling.
CHECK_LESSONS = r"""() => {
 const get = sel => main.querySelector(sel);
 let label = 'studio list', changes = 0, questions = 0, worked = 0;
 const check = (condition,what) => { if(!condition) throw Error(label+' / '+what); };
 const click = sel => {
   const el=get(sel); check(el && !el.disabled && !el.closest('[hidden]'),sel); el.click();
 };
 const fit = part => {
   const extra=document.documentElement.scrollWidth-innerWidth;
   check(extra<=1,part+' overflows by '+extra);
 };
 fit('index');
 check(new Set(studioPacks.map(s=>s.id)).size===studioPacks.length,'duplicate IDs');
 check(new Set(studioPacks.map(s=>s.subject)).size===11,'subjects');
 check(main.querySelectorAll('.st-row').length===studioPacks.length,'lesson count');
 for(const s of studioPacks){
   label=s.id;
   click('.st-row[data-lab="'+s.id+'"]');
   fit('experiment');
   const r=state.studios.work[s.id];
   if(ownSheet.has(s.id)){
     const fields=main.querySelectorAll('.fx-value');
     check(fields.length>=4,'editable cells');
     for (const btn of main.querySelectorAll('[data-fx-row]')){
       btn.click();check(btn.getAttribute('aria-pressed')==='true' && get('#osheet-result').textContent,'formula bar');
       fit('row '+btn.dataset.fxRow);changes++;
     }
     click('#fx-display');fit('formula view');click('#fx-display');
   }else for(const [i,c] of s.controls.entries()){
     for(let k=1;k<c.choices.length;k++){
       const sel='[data-lab-change="'+i+'-'+k+'"]';
       click(sel);
       check(get(sel).getAttribute('aria-pressed')==='true' && r.val[i]===k,'selection');
       check(get('#st-visual').textContent.trim(),'empty model');
       fit('setting '+i+' / '+k); changes++;
     }
   }
   click('[data-part="1"]');
   for(let k=0;k<s.steps.length;k++){
     if(k) click('#st-more');
     check(main.querySelectorAll('.st-method li').length===k+1,'worked steps');
     fit('example '+k); worked++;
   }
   check(r.read && r.changed, 'exploration progress');
   click('#st-restart'); click('#st-all');
   click('[data-part="2"]');
   for(let j=0;j<3;j++){
     const q=s.make(r.set.items[j].n);
     fit('question '+j);
     const choose=answer=>{
       if(q.formula){
         const input=get('#st-formula');
         input.value=answer===q.answer?q.formula:'=1';
         input.dispatchEvent(new Event('input'));
       }else if(q.options){
         check(q.options.length===new Set(q.options).size,'duplicate options');
         click('[data-opt-index="'+answer+'"]');
       } else {
         const input=get('#st-number');
         input.value=String(Math.abs(answer));input.dispatchEvent(new Event('input'));
         if(answer<0) click('#st-minus');
       }
       click('#st-form [type=submit]');
     };
     if(!j){
       choose(q.options?(q.answer+1)%q.options.length:q.answer+1);
       check(!get('#st-next') && get('#st-response').textContent.trim(),'incorrect');
       click('#st-hint'); click('#st-explain');
       check(!get('#st-tip').hidden && !get('#st-why').hidden,'help');fit('help');
     }
     choose(q.answer);
     check(get('.st-correct') && r.set.won,'correct '+j);
     fit('explanation '+j);
     click('#st-next');questions++;
   }
   check(get('.st-done') && r.sets===1 && r.points===3 && r.solo===2,'round counts');
   fit('results'); click('#st-again');
   check(r.set.items[0].n===3 && r.sets===1,'new questions, same badge');
   click('[data-part="3"]'); fit('create');
   click('#st-publish');
   check(!r.made && get('#st-check').textContent.trim(),'empty creation');
   click('[data-studios=index]');
 }
 return [studioPacks.length,changes,worked,questions];
}"""


def check(browser, width):
    p = browser.new_page(viewport={'width': width, 'height': 910}, is_mobile=True,
                         has_touch=True, offline=URL.startswith('file:'), reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(10000)
    p.goto(URL, timeout=30000)
    p.evaluate('document.fonts.ready')
    if width == 320:
        p.evaluate('state.options.large=state.options.contrast=true;appearance();save()')
    def tap(selector):
        element = p.locator(selector).first
        if width == 320:
            element.press('Enter')
        else:
            element.tap()
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), selector
    tap('[data-studios=index]')
    counts = p.evaluate(CHECK_LESSONS)
    print(width, 'lessons, model changes, worked steps, questions', counts, flush=True)
    tap('.st-row[data-lab="art-viewfinder"]')
    pad = p.locator('#st-pad')
    pad.scroll_into_view_if_needed()
    box = pad.bounding_box()
    p.mouse.move(box['x']+15, box['y']+15)
    p.mouse.down()
    p.mouse.move(box['x']+box['width']*.6, box['y']+box['height']*.7, steps=10)
    p.mouse.up()
    assert p.locator('#st-strokes path').count() == 1
    p.fill('#st-draft', 'An ellipse above a square')
    tap('#st-first')
    p.fill('#st-draft', 'An ellipse above a striped square')
    p.reload(timeout=30000)
    tap('.st-continue [data-lab]')
    assert p.locator('#st-strokes path').count() == 1
    assert p.locator('#st-draft').input_value() == 'An ellipse above a striped square'
    p.evaluate("()=>{window.print=()=>window.printText=document.querySelector('.st-print-copy').textContent}")
    tap('#st-print')
    assert p.evaluate('window.printText') == p.locator('#st-draft').input_value()
    for criterion in p.locator('[data-st-criterion]').all():
        criterion.check()
    tap('#st-publish')
    assert p.locator('.st-log [data-lab="art-viewfinder"]').count()
    assert p.evaluate("""()=>{
      const imported=readProgress(JSON.stringify({type:'fieldwork-year7',version:1,
          nickname:'Test',progress:state})).progress.studios;
      const r=imported.work['art-viewfinder'];
      return r.lines.length===1 && r.first==='An ellipse above a square' && r.made
          && studioPacks.every(s=>imported.work[s.id].sets===1);
    }""")
    tap('nav [data-go=today]')
    tap('[data-studio-mix=all]')
    tap('#st-hint')
    question = p.locator('.st-q').inner_text()
    p.reload(timeout=30000)
    tap('[data-studios=mixed]')
    assert p.locator('.st-q').inner_text() == question and p.locator('#st-tip').is_visible()
    assert not errors, errors[:2]
    print(width, 'PASS drawing, redraft, print hook, backup, mixed resume', flush=True)
    p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None,
                                 args=['--disable-dev-shm-usage', '--disable-gpu'])
    for w in (320, 820):
        check(browser, w)
    browser.close()
