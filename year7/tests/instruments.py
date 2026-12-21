"""Homework search and instruments used inside studios, in disposable profiles."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-gpu'])
 for width in (320,820,1100):
  p=b.new_page(viewport={'width':width,'height':905},is_mobile=True,has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(6000)
  p.goto(os.getenv('HUB_URL') or (Path(__file__).resolve().parents[2]/'index.html').as_uri(),timeout=40000)
  if width==320:p.evaluate('state.options.large=state.options.contrast=true;appearance();save()')
  def fit(label):
   assert not errors,errors[:2]
   assert p.evaluate('document.documentElement.scrollWidth-innerWidth<=1'),(width,label)
  def tap(selector):p.locator(selector).first.tap();fit(selector)
  for i in range(12):
   assert p.locator('#st-highlight .st-cover svg').count()==1
   tap('[data-preview]')
  for word,lesson in [('like terms','algebra-terms'),('War Horse','english-focus'),('cubism','art-viewfinder'),('excel','ict-formulas'),('MAX','ict-functions'),('IF','ict-if'),('computing','ict-cells'),('excel multiplication','ict-formulas'),('Marco Polo','polo-record'),('substitution','algebra-negative')]:
   p.locator('#st-search').fill(word)
   assert p.locator(f'#st-matches [data-lab="{lesson}"]').count()
   fit(word)
  tap('#st-matches [data-lab="algebra-negative"]')
  tap('#st-open-kit')
  tap('[data-own-form="3"]')
  p.fill('#own-a','3');p.fill('#own-x','-4');p.fill('#own-b','1')
  assert '145' in p.inner_text('#own-result')
  tap('[data-own-form="2"]')
  assert '49' in p.inner_text('#own-result')
  def enter(id):
   tap('[data-studios="index"]')
   tap('[data-lab="'+id+'"]')
   if p.locator('#st-open-kit').count():tap('#st-open-kit')
  enter('harbour-graph')
  for i,num in enumerate([20,100,30,100,40,0]):
   p.locator('#og-book input').nth(i).fill(str(num))
  tap('#og-check')
  assert '200 m' in p.inner_text('#og-result')
  assert '✓' in p.inner_text('#og-check-note')
  enter('ict-functions')
  p.fill('#osheet-b2','10');p.fill('#osheet-formula','=SUM(B2:B5)')
  assert '25' in p.inner_text('#osheet-result')
  p.reload(timeout=40000)
  tap('.st-continue [data-lab]')
  assert '25' in p.inner_text('#osheet-result')
  tap('#profile')
  p.fill('#nickname','Sample')
  tap('#create-pupil button')
  assert not p.locator('.st-continue').count()
  tap('#profile')
  tap('[data-person=guest]')
  tap('.st-continue [data-lab]')
  assert '25' in p.inner_text('#osheet-result')
  enter('harbour-graph')
  assert '200 m' in p.inner_text('#og-result')
  enter('algebra-negative')
  assert '49' in p.inner_text('#own-result')
  fit('restored')
  print(width, 'PASS studio search, daily previews, substitution, return trip, spreadsheet, profile change and reload')
  p.close()
 b.close()
