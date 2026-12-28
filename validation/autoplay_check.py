"""Autoplay continues across manual actions, pointer release and motion settings."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent


def active(page):
    return int(page.locator('.gallery').get_attribute('data-active-index'))


def settled(page):
    page.wait_for_function("document.querySelector('.gallery').dataset.moving === 'false'")


def next_automatic(page):
    previous = active(page)
    page.wait_for_function("previous => document.querySelector('.gallery').dataset.activeIndex !== String(previous)",
                           arg=previous, timeout=6500)
    settled(page)
    assert active(page) == (previous + 1) % 5
    return active(page)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='no-preference')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://127.0.0.1:3000/', wait_until='domcontentloaded')
    gallery = page.locator('.gallery')
    assert 'autoplay-2' in page.locator('script[src^="gallery.js"]').get_attribute('src')
    gallery.scroll_into_view_if_needed()
    cycles = [next_automatic(page) for _ in range(3)]
    assert cycles == [1, 2, 3], cycles

    gallery.press('ArrowLeft')
    settled(page)
    assert active(page) == 2
    assert next_automatic(page) == 3

    # Regression: mouse released outside the gallery before a horizontal drag.
    rect = gallery.bounding_box()
    x, y = rect['x'] + rect['width'] / 2, rect['y'] + 30
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 1, rect['y'] - 30, steps=4)
    page.mouse.up()
    settled(page)
    assert next_automatic(page) == 4

    viewports = []
    for width in [768, 390]:
        page.set_viewport_size({'width': width, 'height': 844})
        gallery.scroll_into_view_if_needed()
        settled(page)
        next_automatic(page)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        viewports.append(width)

    page.emulate_media(reduced_motion='reduce')
    settled(page)
    next_automatic(page)
    assert gallery.get_attribute('data-moving') == 'false'
    assert page.locator('.gallery-card-surface').evaluate_all("elements => elements.every(e => e.style.transform.includes('rotateZ(0deg)'))")
    assert not errors, errors
    result = {'passed': True, 'automatic_cycles': cycles,
              'resumes_after_keyboard': True, 'resumes_after_outside_pointer_release': True,
              'tablet_and_mobile_autoplay': viewports,
              'reduced_motion_uses_instant_automatic_changes': True, 'javascript_errors': errors}
    (ROOT / 'autoplay-results.json').write_text(json.dumps(result, indent=2))
    print(json.dumps(result, indent=2))
    browser.close()
