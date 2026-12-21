"""Revision scope, focus view, links, replay and workbook checks on disposable profiles."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parents[2]
url = os.environ.get('HUB_URL') or (base/'index.html').as_uri()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--disable-gpu'])
    for w in (375,820):
        p = b.new_page(viewport={'width':w,'height':900},is_mobile=True,has_touch=True)
        p.set_default_timeout(10000)
        errors = []
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'#subject/ict',timeout=40000)
        p.evaluate('document.fonts.ready')
        assert 'Computing' in p.locator('h1').first.inner_text()
        assert p.locator('.st-row').evaluate_all('els=>els.map(e=>e.dataset.lab)')[:6] == [
            'ict-cells','ict-formulas','ict-functions','ict-charts','ict-if','ict-lookup']
        assert p.locator('.map-head [data-lab]').get_attribute('data-lab')=='ict-cells'
        with p.expect_download() as download:
            p.locator('.term-file').tap()
        assert download.value.path().read_bytes()==(base/'public/Year7-Spreadsheets.xlsx').read_bytes()
        p.locator('[data-studio-mix=term-ict]').tap()
        assert p.evaluate("state.studios.mix.items.every(q=>['ict-cells','ict-formulas','ict-functions','ict-charts'].includes(q.id))")
        # A mixed round reserves questions, including possibly the first multiplication.
        # Start an independent profile for the fixed three-question sequence.
        assert not errors,errors
        p.close()
        p=b.new_page(viewport={'width':w,'height':900},is_mobile=True,has_touch=True)
        p.set_default_timeout(10000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'#studio/ict-formulas',timeout=40000)
        p.locator('#osheet-b6').wait_for()
        p.locator('.st-tabs [data-part="1"]').tap()
        p.locator('#st-all').tap()
        assert '✓' in p.locator('.st-tabs [data-part="1"]').inner_text()
        p.locator('.st-tabs [data-part="2"]').tap()
        for formula in ['=C6*B6','=B2+C2','=B4-C4']:
            p.fill('#st-formula',formula)
            p.locator('#st-form [type=submit]').tap()
            assert formula in p.locator('.st-correct').inner_text()
            p.locator('#st-next').tap()
        p.locator('.st-tabs [data-part="1"]').tap()
        p.locator('#st-new-set').tap()
        assert p.locator('#st-formula').is_visible()
        p.locator('.mainnav [data-go=today]').tap()
        p.evaluate('state.options.focus=true;appearance()')
        assert not p.locator('#mix').is_visible()
        assert p.locator('#st-search').bounding_box()['y']<340
        for word,match in [('IF','ict-if'),('SUM','ict-functions'),('Excel multiplication','ict-formulas')]:
            p.fill('#st-search',word)
            assert p.locator('#st-matches .st-row').first.get_attribute('data-lab')==match
        p.fill('#st-search','graphs')
        assert 'paragraph' not in p.locator('#st-matches').inner_text().lower()
        p.fill('#st-search','')
        p.locator('[data-subject="mathematics"]').first.tap()
        row=p.locator('.st-row[data-lab=algebra-compare]')
        row.scroll_into_view_if_needed()
        y=p.evaluate('scrollY')
        row.tap()
        p.locator('[data-studio-sub=mathematics]').first.tap()
        assert abs(p.evaluate('scrollY')-y)<4
        p.locator('[data-prep=mathematics]').tap()
        assert p.locator('.term-revision button').count()==11
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not errors,errors
        print(w,'PASS direct links, trial workbook, class check, replay, search, return and focus')
        p.close()
    b.close()
