"""All subjects show open paths and topic rows. Check keyboard jumps and return."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-gpu'])
 for w in [320,768,1200]:
  p=b.new_page(viewport={'width':w,'height':910},has_touch=True,is_mobile=True)
  p.set_default_timeout(3500)
  p.goto((Path(__file__).resolve().parents[2]/'index.html').as_uri())
  p.evaluate("document.fonts.ready")
  if w==320:p.evaluate("state.options.focus=state.options.large=state.options.contrast=true;appearance()")
  count=p.evaluate("""()=>{
   let n=0;
   for(const g of catalogue){
    subjectPage(g.id);
    const get=s=>main.querySelector(s);
    const rows=[...main.querySelectorAll('[data-topic]')];
    if(rows.length!==cardsIn(g.id).length||rows.some(b=>b.offsetHeight<44)||get('select,details'))throw Error(g.id);
    if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+g.id);
    if(getComputedStyle(get('.map-columns')).display!=='grid')throw Error('missing layout');
    if(main.querySelectorAll('[data-path]').length!==g.items.length)throw Error(g.id);
    n+=rows.length;
   }
   return n;
  }""")
  assert count==378
  p.evaluate("subjectPage('mathematics')")
  p.locator('[data-jump^=area]').last.press('Enter')
  assert p.evaluate("document.activeElement.id.startsWith('area-')")
  row=p.locator('[data-topic]').last
  row.scroll_into_view_if_needed()
  y=p.evaluate('scrollY')
  row.tap()
  p.locator('#sc-back').tap()
  assert p.evaluate("document.activeElement===main.querySelectorAll('[data-topic]')[71] && Math.abs(scrollY-"+str(y)+")<4")
  p.evaluate("subjectPage('history')")
  p.locator('#map-start').tap()
  assert p.locator('#check').is_visible()
  print(w,count,'topics, jumps, return and start passed')
  p.close()
 b.close()
