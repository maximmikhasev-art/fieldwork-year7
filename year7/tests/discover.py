"""Use all opening investigations and follow the project links in a fresh profile."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-gpu'])
 for w in [320,820,1200]:
  p=b.new_page(viewport={'width':w,'height':900},is_mobile=True,has_touch=True,reduced_motion='reduce' if w==320 else 'no-preference')
  p.goto((Path(__file__).resolve().parents[2]/'index.html').as_uri())
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.evaluate("state.options.motion=true")
  if w==320:p.evaluate("state.options.large=state.options.contrast=true;appearance()")
  for name in p.evaluate('catalogue.map(g=>g.id)'):
   p.evaluate('name=>subjectPage(name)',name)
   for idx in range(3):
    choice=p.locator('.find-row button').nth(idx)
    choice.press('Enter')
    assert choice.get_attribute('aria-pressed')=='true'
    assert p.locator('#discover [role=status]').inner_text()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(name,w)
    if w==320:assert p.evaluate("!document.querySelector('#discover').getAnimations({subtree:true}).length")
   if name=='physics' and w==820:p.screenshot(path='/tmp/check-fw.png')
   p.locator('#discover .textbtn').tap()
   assert p.locator('#fp-submit').is_visible(),name
  assert not errors,errors
  print(w,'PASS')
  p.close()
 b.close()
