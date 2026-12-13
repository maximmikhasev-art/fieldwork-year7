"""Turtle Bay regression using fresh, isolated profiles and no pupil credentials.

Run python year7/tests/expedition.py after building the web edition. Set CHROME
for a local Chromium executable or HUB_URL to test a different build.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.getenv('HUB_URL') or (Path(__file__).resolve().parents[2] / 'index.html').as_uri()
SOLUTIONS = [
    [[1, 1], [1, 2], [1, 1]],
    [[1, 1], [1, 1], [2, 1]],
    [[2, 1], [0, 2], [1, 2]],
]
MAP = '[data-bay="map"]'


def check(browser, width):
    errors = []
    p = browser.new_page(viewport={'width': width, 'height': 900}, has_touch=True,
                         is_mobile=width < 1000, offline=URL.startswith('file:'),
                         reduced_motion='reduce' if width == 320 else 'no-preference')
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(8000)
    p.goto(URL, timeout=30000)
    p.evaluate("""() => {
      state.options.motion = true;
      if (innerWidth === 320) state.options.large = state.options.contrast = true;
      appearance(); save();
    }""")
    p.evaluate('document.fonts.ready')

    def fits(step):
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width, step)
        assert not errors, (step, errors)

    def use(selector):
        button = p.locator(selector).first
        if width == 320:
            button.press('Enter')
        elif width == 820:
            button.tap()
        else:
            button.click()
        fits(selector)

    use(MAP)
    for i, stages in enumerate(SOLUTIONS):
        chapter = f'[data-bay-chapter="{i}"]'
        run = f'state.bay.runs[{i}]'
        use(chapter)
        for j, solution in enumerate(stages):
            use('#bay-test')
            assert p.evaluate(run + '.solved.length') == j, (width, i, j)
            assert not p.locator('#bay-next').is_visible()
            use('#bay-clue')
            for k, value in enumerate(solution):
                use(f'[data-bay-pick="{k}-{value}"]')
                if j == 0 and k == 0:
                    p.reload(timeout=30000)
                    use(MAP)
                    use(chapter)
                    assert p.evaluate(run + '.draft[0]') == value
            use('#bay-test')
            assert p.evaluate(run + '.solved.length') == j + 1, (width, i, j)
            use('#bay-next')
        assert p.locator('.coast-art').first.is_visible()
        if width == 320:
            assert not p.locator('#bay-play').is_visible()
            assert p.evaluate("!document.querySelector('.coast-art').getAnimations({subtree:true}).length")
        else:
            use('#bay-play')
            assert p.locator('.coast-art.coast-playing').is_visible()
        use(MAP)

    # Transfer through the actual browser download and restore controls.
    use('#profile')
    use('#backup-panel > summary')
    with p.expect_download() as download:
        use('#backup-save')
    p.locator('#backup-file').set_input_files(download.value.path())
    p.wait_for_function("book.active !== 'guest'")
    p.reload(timeout=30000)
    assert p.evaluate('state.bay.runs.map(r => r.solved)') == SOLUTIONS
    use(MAP)
    use('[data-bay-film="3"]')
    assert p.locator('.bay-crest').is_visible()
    assert p.locator('.cv-turtle').is_visible()
    use('#bay-compare')
    assert not p.locator('.cv-turtle').count()
    use('#bay-compare')
    assert p.locator('.cv-turtle').is_visible()
    if width != 320:
        use('#bay-play')
        assert p.locator('.coast-playing').is_visible()
        use('#bay-play')
        assert not p.locator('.coast-playing').count()
    use('[data-bay-film="2"]')
    use('#bay-revisit')
    # The second valid English narrative changes the Arabic destination.
    for j, v in enumerate([[2, 1], [1, 1], [2, 1]]):
        for k, choice in enumerate(v):
            use(f'[data-bay-pick="{k}-{choice}"]')
        use('#bay-test')
        assert p.evaluate('expedition.total()') == 9
        use('#bay-next')
    p.reload(timeout=30000)
    assert p.evaluate('state.bay.runs[2].solved[2]') == [2, 1]
    use(MAP)
    use('.bay-flags [data-subject="history"]')
    use('[data-topic]')
    use('#sc-reveal')
    use('#sc-retry')
    use('nav [data-go="today"]')
    use(MAP)
    assert p.locator('.bay-flags button svg').count() == 1
    assert p.locator('.coast-art svg').first.get_attribute('aria-label').find('1 subject flag') >= 0
    assert not errors, errors
    p.close()
    print(width, 'PASS 9 stages, clues, drafts, films, backup and reload')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None,
                                 args=['--disable-dev-shm-usage', '--disable-gpu'])
    for size in (320, 820, 1200):
        check(browser, size)
    browser.close()
