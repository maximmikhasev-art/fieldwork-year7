"""Run the full Computing workflow in isolated guest profiles after the web build.

Set CHROME to an installed Chromium binary. HUB_URL may point to a published
build. Local runs are offline and exercise only the bundled application.
"""
from pathlib import Path
import os

from playwright.sync_api import sync_playwright


URL = os.environ.get('HUB_URL') or (Path(__file__).resolve().parents[2] / 'index.html').as_uri()


def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 960},
                            has_touch=True, is_mobile=True, reduced_motion='reduce',
                            offline=URL.startswith('file:'))
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(URL, timeout=40000)
    page.evaluate('document.fonts.ready')
    if width == 320:
        page.evaluate('state.options.large=state.options.contrast=true; appearance(); save()')

    def fit(label):
        assert not errors, (label, errors)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), (width, label)

    def tap(sel):
        target = page.locator(sel).first
        if width == 320:
            target.press('Enter')
        else:
            target.tap()
        fit(sel)

    def fill(sel, value):
        page.fill(sel, str(value))
        fit(sel)

    def phase(number):
        tap(f'.st-tabs [data-part="{number}"]')

    def studio(name, part=0):
        tap('[data-studios="index"]')
        tap(f'.st-row[data-lab="ict-{name}"]')
        phase(part)

    def resume():
        page.reload(timeout=40000)
        tap('.st-continue [data-lab]')

    def row(n):
        return f'[data-fx-row="{n}"]'

    def fx(n, formula, result):
        tap(row(n))
        fill('#osheet-formula', formula)
        page.press('#osheet-formula', 'Enter')
        assert str(result) == page.inner_text(row(n)), (formula, page.inner_text(row(n)))
        assert str(result) in page.inner_text('#osheet-result'), formula
        fit(formula)

    def submit(formula, expected=''):
        fill('#st-formula', formula)
        tap('#st-form [type="submit"]')
        if expected:
            assert not page.locator('#st-next').count(), formula
            note = page.inner_text('#st-response')
            assert expected in note, (formula, note)
        else:
            assert page.locator('.st-correct').count(), formula

    def project_valid():
        return page.evaluate("() => !sheetProjects.valid(state.studios.last, state.studios.work[state.studios.last])")

    def journal(draft):
        fill('#st-draft', draft)
        for box in page.locator('[data-st-criterion]').all():
            box.check()
        last = page.evaluate('state.studios.last')
        tap('#st-publish')
        assert page.evaluate('(id) => state.studios.work[id].made', last), last
        fit('journal '+last)

    # One worksheet and consistent addresses throughout the lesson.
    studio('formulas')
    fx(2, '=B6*C6', 36)
    tap('#fx-test')
    assert page.input_value('#osheet-b6') == '229'
    assert page.input_value('#osheet-c6') == '7'
    assert '1603' in page.inner_text('#osheet-result')
    assert [page.inner_text(row(i)) for i in range(5)] == ['200', '510', '1603', '18.82', '32']
    tap('#fx-display')
    assert page.inner_text(row(2)) == '=B6*C6'
    tap('#fx-display')
    tap('#fx-duplicate')
    fill('#fx-name', 'Trial')
    fill('#osheet-c6', 2)
    assert page.inner_text(row(2)) == '458'
    tap('#fx-duplicate')
    assert page.inner_text(row(2)) == '1603'
    resume()
    assert page.inner_text(row(2)) == '1603'
    tap('#fx-duplicate')
    assert page.inner_text(row(2)) == '458' and page.input_value('#fx-name') == 'Trial'
    tap('#fx-duplicate')
    phase(2)
    submit('36', '=')
    submit('=36', 'refer')
    submit('=B6×C6', '*')
    submit('=B6*C6')
    tap('#st-next')
    # Check that the accessible cell and operator keys build a real formula.
    for key in ('B2', '+', 'C2'):
        tap(f'[data-fx-insert="{key}"]')
    assert page.input_value('#st-formula') == '=B2+C2'
    tap('#st-form [type="submit"]')
    tap('#st-next')
    submit('=B4-C4')
    tap('#st-next')
    assert page.locator('.st-done').count()
    phase(3)
    for i, (formula, result) in enumerate(zip(('=B2+C2', '=B4-C4', '=B6*C6', '=B8/C8'), (15, 9, 36, 4))):
        fx(i, formula, result)
    fill('#osheet-b6', '15')
    journal('Increasing B6 by three increased D6 by nine.')

    studio('functions')
    for i, (fn, result) in enumerate(zip(('SUM', 'MAX', 'MIN', 'AVERAGE'), (18, 9, 0, 4.5))):
        fx(i, f'={fn}(B2:B5)', result)
    fill('#osheet-b5', 12)
    assert [page.inner_text(row(i)) for i in range(4)] == ['30', '12', '3', '7.5']
    phase(3)
    for i, (fn, result) in enumerate(zip(('SUM', 'MAX', 'MIN', 'AVERAGE'), (18, 9, 0, 4.5))):
        fx(i, f'={fn}(B2:B5)', result)
    journal('Thursday counts as a day even though there were zero books.')

    studio('cells', 3)
    fill('#sp-B2', '4')
    page.press('#sp-B2', 'Enter')
    assert page.evaluate("document.activeElement.id==='sp-C2'")
    for key, value in [('C2', 5), ('B3', 7), ('C3', 8)]:
        fill('#sp-'+key, value)
    page.locator('.sp-choices input').first.press('Space')
    page.locator('.sp-choices input').first.press('ArrowRight')
    assert 'C2' in page.inner_text('#sp-feedback') and project_valid()
    fill('#sp-A2', 'Pool')
    assert not project_valid()
    fill('#sp-A2', 'Pier')
    journal('Find the pier on Tuesday. C2 holds five.')

    studio('charts', 3)
    fill('#sp-title', 'Books borrowed by day')
    for i, value in enumerate([3, 9, 6, 0]):
        fill('#sp-B'+str(i+2), value)
    assert project_valid()
    fill('#sp-B5', '')
    assert not project_valid()
    fill('#sp-B5', '999')
    page.locator('.sp-choices input').first.press('ArrowRight')
    assert page.locator('#sp-trace').get_attribute('d')
    assert page.text_content('#sp-top') == '1000'
    fill('#sp-B5', 0)
    resume()
    assert page.locator('#sp-trace').get_attribute('d') and project_valid()
    assert page.input_value('#sp-title') == 'Books borrowed by day'
    journal('Tuesday had three more books than Wednesday.')

    studio('if', 2)
    submit('=IF(B2>=10,"Yes","No")')
    phase(3)
    for rule in ['=IF(9>=10,"Yes","No")', '=IF(B2>10,"Yes","No")']:
        fill('#sp-C2', rule)
        assert not project_valid()
    fill('#sp-C2', '=IF(B2>=10,"Yes","No")')
    for score, result in [(9, 'No'), (10, 'Yes'), (11, 'Yes')]:
        fill('#sp-B2', score)
        assert page.inner_text('#sp-result') == result
        assert project_valid() == (score == 11)
    resume()
    assert project_valid()
    journal('The equals sign includes the score of 10.')

    studio('lookup', 2)
    submit('=VLOOKUP(D2,A2:B5,2,FALSE)')
    phase(3)
    for rule in ['=VLOOKUP("P2",A2:B5,2,FALSE)', '=VLOOKUP(D2,A2:B4,2,FALSE)']:
        fill('#sp-E2', rule)
        assert not project_valid()
    fill('#sp-E2', '=VLOOKUP(D2,A2:B5,2,FALSE)')
    assert page.inner_text('#sp-result') == '9' and not project_valid()
    fill('#sp-D2', 'P4')
    assert page.inner_text('#sp-result') == '4' and project_valid()
    fill('#sp-D2', 'P5')
    assert page.inner_text('#sp-result') == '#N/A' and not project_valid()
    fill('#sp-D2', 'P2')
    resume()
    assert project_valid()
    journal('P2 costs 9 in row 3 and P4 costs 4 in row 5.')
    print(width, 'PASS formulas, copy, functions, cell labels, charts, IF, VLOOKUP, six creations and restore')
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME') or None,
                                 args=['--disable-gpu'])
    for width in (320, 820):
        check(browser, width)
    browser.close()
