from pathlib import Path
import json
from playwright.sync_api import sync_playwright
root=Path(__file__).parent
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 final=[]
 for w in [1440,768,390]:
  page=browser.new_page(viewport={'width':w,'height':900 if w==1440 else 844},reduced_motion='reduce')
  page.goto('http://127.0.0.1:3000/',wait_until='networkidle')
  page.locator('img').evaluate_all('(els)=>els.forEach(e=>e.loading="eager")')
  page.evaluate('Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))])')
  assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
  page.screenshot(path=str(root/f'final-{w}.png'))
  page.screenshot(path=str(root/f'final-{w}-full.png'),full_page=True)
  final.append({'width':w,'no_horizontal_overflow':True,'sections':page.evaluate('''()=>[...document.querySelectorAll('main>section')].map(e=>({name:e.className,height:e.offsetHeight}))''')})
  print('Final capture',w,flush=True)
  page.close()
 browser.close()
(root/'final-layout.json').write_text(json.dumps(final,indent=2))
