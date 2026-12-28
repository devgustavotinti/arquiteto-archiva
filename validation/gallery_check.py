"""Exercise real card movement, looping, dragging and reduced-motion behavior."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent
URL = 'http://127.0.0.1:3000/'


def settled(page):
    page.wait_for_function("document.querySelector('.gallery').dataset.moving === 'false'")


def index(page):
    return int(page.locator('.gallery').get_attribute('data-active-index'))


def geometry(page):
    return page.locator('.gallery').evaluate('''gallery => ({
      root: gallery.getBoundingClientRect().toJSON(),
      active: gallery.dataset.activeIndex,
      cards: [...gallery.children].map(card => ({
        world: card.dataset.world,
        source: card.querySelector('img').getAttribute('src'),
        opacity: +card.style.opacity,
        ...card.getBoundingClientRect().toJSON()
      }))
    })''')


def check_center(page):
    state = geometry(page)
    cards = [card for card in state['cards'] if card['opacity'] > .99]
    big = max(cards, key=lambda card: card['width'])
    small = min(cards, key=lambda card: card['width'])
    assert big['width'] / small['width'] > 2.45
    assert abs(big['x'] + big['width'] / 2 - state['root']['x'] - state['root']['width'] / 2) < 2
    return state


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='domcontentloaded')
    gallery = page.locator('.gallery')
    gallery.scroll_into_view_if_needed()
    page.evaluate("Promise.all([...document.querySelectorAll('.gallery img')].map(i=>i.decode().catch(()=>{})))")
    check_center(page)
    page.wait_for_function("document.querySelector('.gallery').dataset.moving === 'true'", timeout=7000)
    frames = page.evaluate('''async () => {
      const frames = [], start = performance.now();
      while (performance.now() - start < 1000) {
        frames.push([...document.querySelectorAll('.gallery-item')].map(card => ({
          world: card.dataset.world,
          source: card.querySelector('img').getAttribute('src'),
          x: card.getBoundingClientRect().x,
          width: card.getBoundingClientRect().width
        })));
        await new Promise(requestAnimationFrame);
      }
      return frames;
    }''')
    by_world = {}
    for frame in frames:
        for card in frame:
            by_world.setdefault(card['world'], []).append(card)
    animated = [cards for cards in by_world.values()
                if max(c['width'] for c in cards) - min(c['width'] for c in cards) > 20
                and max(c['x'] for c in cards) - min(c['x'] for c in cards) > 20]
    assert len(animated) >= 2, 'Outgoing and incoming cards must both move and resize'
    assert all(len({card['source'] for card in cards}) == 1 for cards in by_world.values()), 'Photos must travel with their cards'
    settled(page)
    assert index(page) == 1
    check_center(page)
    gallery.press('ArrowRight')
    settled(page)
    assert index(page) == 2
    gallery.press('ArrowLeft')
    settled(page)
    assert index(page) == 1
    page.locator('.gallery-item[data-world="2"]').click()
    settled(page)
    assert index(page) == 2
    # Drag the card, then let momentum and the spring choose and center a card.
    state = geometry(page)
    x = state['root']['x'] + state['root']['width'] / 2
    y = state['root']['y'] + 80
    page.mouse.move(x + 70, y)
    page.mouse.down()
    page.mouse.move(x - 200, y + 3, steps=12)
    page.mouse.up()
    settled(page)
    assert index(page) != 2
    check_center(page)
    # Stress the infinite wrap while respecting the reduced-motion setting.
    page.emulate_media(reduced_motion='reduce')
    for _ in range(13):
        gallery.press('ArrowRight')
        settled(page)
        check_center(page)
    still = index(page)
    page.wait_for_function("initial => document.querySelector('.gallery').dataset.activeIndex !== String(initial)", arg=still, timeout=5000)
    assert index(page) == (still + 1) % 5, 'Reduced motion keeps automatic changes without interpolation'
    settled(page)
    dimensions = []
    for width in [1440, 768, 390]:
        page.set_viewport_size({'width': width, 'height': 900 if width == 1440 else 844})
        gallery.scroll_into_view_if_needed()
        page.wait_for_timeout(100)
        state = check_center(page)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        gallery.screenshot(path=str(ROOT / f'gallery-{width}.png'))
        dimensions.append({'width': width, 'centered': True, 'overflow': False,
                           'active_card_width': max(card['width'] for card in state['cards'])})
    # Mobile input still works when animations are suppressed.
    touch = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True,
                                reduced_motion='reduce')
    mobile = touch.new_page()
    mobile.goto(URL, wait_until='domcontentloaded')
    mobile.locator('.gallery').scroll_into_view_if_needed()
    mobile.locator('.gallery-item[data-world="1"]').tap()
    assert index(mobile) == 1
    check_center(mobile)
    assert not errors, errors
    result = {'passed': True, 'checks': ['autoplay', 'continuous movement and expansion',
              'stable photo identity during movement', 'keyboard', 'side-card click',
              'mouse drag and momentum', 'infinite loop', 'reduced motion', 'mobile tap'],
              'viewports': dimensions, 'javascript_errors': errors}
    (ROOT / 'gallery-results.json').write_text(json.dumps(result, indent=2))
    print(json.dumps(result, indent=2))
    browser.close()
