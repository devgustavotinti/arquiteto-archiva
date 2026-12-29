import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).parent
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for width in [1440,768,390]:
  page=browser.new_page(viewport={'width':width,'height':900 if width==1440 else 844},reduced_motion='reduce')
  errors=[];failed=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:failed.append([r.status,r.url]) if r.status>=400 else None)
  page.goto('http://127.0.0.1:3000/',wait_until='networkidle');page.evaluate('document.fonts.ready');page.locator('img').evaluate_all('(els)=>els.forEach(e=>e.loading="eager")');page.evaluate('Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))');page.screenshot(path=str(root/f'home-{width}-top.png'))
  for y in range(0,int(page.locator('body').bounding_box()['height']),700):page.evaluate('(y)=>scrollTo(0,y)',y);page.wait_for_timeout(25)
  page.evaluate('Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))');page.screenshot(path=str(root/f'home-{width}-full.png'),full_page=True)
  metrics=page.evaluate('''()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,sections:[...document.querySelectorAll('main>section')].map(e=>({name:e.className,y:e.offsetTop,h:e.offsetHeight})),headings:[...document.querySelectorAll('h1,h2')].map(e=>({text:e.textContent,w:e.offsetWidth,h:e.offsetHeight,y:e.getBoundingClientRect().top+scrollY})),images:[...document.images].filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.src)})''')
  assert metrics['scrollWidth']==width,metrics
  assert not metrics['images'],metrics['images']
  # Navigation opens/closes and is keyboard accessible.
  page.evaluate('scrollTo(0,0)')
  page.locator('.all-pages' if width==1440 else '.menu-toggle').click()
  assert page.locator('#pages-menu').is_visible()
  page.keyboard.press('Escape');assert not page.locator('#pages-menu').is_visible()
  page.locator('.step button').nth(1).click();assert page.locator('.step-answer').nth(1).is_visible();assert not page.locator('.step-answer').nth(0).is_visible()
  controls=page.locator('[aria-label="Next testimonial"]');controls.click();assert '100%' in page.locator('.testimonial-track').get_attribute('style')
  page.locator('.play-video').click();page.wait_for_timeout(250);assert not page.locator('video').evaluate('(e)=>e.paused');page.locator('.play-video').click();assert page.locator('video').evaluate('(e)=>e.paused')
  results.append({'viewport':width,'errors':errors,'failed':failed,'metrics':metrics})
  (root/f'metrics-{width}.json').write_text(json.dumps(metrics,indent=2))
  print(width,metrics['sections'],errors,failed,flush=True)
  page.close()
 # Check every generated route and asset/link integrity without making external requests.
 from lxml import html
 from urllib.parse import urljoin,urlparse,unquote
 project=root.parent
 checked=[]
 for file in project.rglob('index.html'):
  if 'research' in file.parts:continue
  path='/'+str(file.relative_to(project).parent)
  page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
  page.goto('http://127.0.0.1:3000'+path+'/',wait_until='networkidle')
  assert page.locator('h1').count()==1,str(file)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
  page.locator('img').evaluate_all('(els)=>els.forEach(e=>e.loading="eager")');page.evaluate('Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))')
  broken=page.locator('img').evaluate_all('(els)=>els.filter(e=>!e.complete||!e.naturalWidth).map(e=>e.src)')
  assert not broken,(path,broken)
  doc=html.fromstring(file.read_text());base=doc.xpath('//base/@href')[0]
  for href in doc.xpath('//a/@href|//img/@src|//link[@rel="stylesheet"]/@href|//script/@src'):
   if href.startswith(('http:','https:','tel:','mailto:','#')):continue
   resolved=(file.parent/base/unquote(urlparse(href).path)).resolve()
   assert resolved.exists(),(str(file),href,str(resolved))
  checked.append(path)
  if path=='/contact-us':
   page.locator('[name=firstName]').fill('Local');page.locator('[name=lastName]').fill('Test');page.locator('[name=email]').fill('local@example.test');page.locator('select').select_option(label='Residência contemporânea');page.locator('textarea').fill('Local validation only');page.locator('button[type=submit]').click();assert 'Nenhuma mensagem foi enviada' in page.locator('.form-status').inner_text()
  page.close()
 browser.close()
(root/'results.json').write_text(json.dumps({'viewports':results,'routes':checked,'passed':True},indent=2))
print('PASS',len(checked),'routes')
