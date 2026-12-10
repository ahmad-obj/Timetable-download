from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, re, base64, functools
root=Path(__file__).resolve().parents[1]
output=Path(os.getenv('STUDIO_OUTPUT','/tmp/studio-review-v2'));output.mkdir(exist_ok=True)
@functools.lru_cache(None)
def module(path):
 path=Path(path);source=path.read_text();source=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((path.parent/m[2]).resolve()))+m[1],source);return 'data:text/javascript;base64,'+base64.b64encode(source.encode()).decode()
html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="./src/studio/style.css">','<style>'+(root/'src/studio/style.css').read_text()+'</style>').replace('<script type="module" src="./src/studio/app.mjs"></script>','')
full=json.loads((root/'src/data/islamabad-fall-2026.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def setup(page):
  page.set_content(html);page.evaluate('data=>{window.fetch=async url=>url.includes("islamabad-fall-2026")?new Response(JSON.stringify(data)):new Response(null,{status:404});window.print=()=>{window.printRequested=true}}',full);page.evaluate('async url=>{await import(url)}',module(str(root/'src/studio/app.mjs')));page.locator('#schedule-dialog[open]').wait_for()
 setup(page);assert page.locator('#main').is_hidden();assert page.locator('#program').input_value()=='';assert page.locator('[name=repeat-choice][value=no]').is_checked();assert not page.locator('#manual-details').get_attribute('open');assert page.locator('input[type=file]').count()==0;assert page.locator('#program option').count()>20;assert page.locator('#device').count()==0
 page.screenshot(path=str(output/'setup-desktop.png'),full_page=True)
 # An unspecified graduate batch remains explicit; don't invent batch numbers.
 page.locator('#program').select_option('MS(CS)');page.locator('#batch').select_option('__unknown__');page.locator('#section').select_option('A');assert page.locator('#exam-review input').count()>0;assert page.locator('#exam-review input:checked').count()==0
 page.locator('#program').select_option('BS(CS)');page.locator('#batch').select_option('2025');page.locator('#section').select_option('J');assert page.locator('#exam-review input:checked').count()==6;assert not page.locator('#confirm-schedule').is_disabled();page.locator('[name=repeat-choice][value=yes]').check()
 for query,ids in [('OOP',['fsc-d55','fse-d27','fsc-d114']),('discrete',['fsc-d105','fse-d41']),('discreet',['fsc-d105']),('CS 1005',['fsc-d105'])]:
  page.locator('#exam-search').fill(query)
  for id in ids:assert page.locator(f'#search-results input[data-exam="{id}"]').count()==1,(query,id)
  if query=='discreet':assert 'Did you mean' in page.locator('#search-results').inner_text()
 page.locator('#exam-search').fill('DM');page.locator('#search-results input[data-exam="fsc-d105"]').check();assert '7 selected' in page.locator('#selection-count').inner_text();page.locator('#exam-review input[data-exam="fsc-b37"]').check();page.locator('#exam-review input[data-exam="fsc-d37"]').check();page.locator('#confirm-schedule').click();assert '9 selected' in page.locator('#schedule-description').inner_text();page.locator('.specimen-art svg').last.wait_for();page.screenshot(path=str(output/'gallery-desktop.png'),full_page=True)
 page.locator('#print-gallery').click();assert page.evaluate('window.printRequested');assert page.locator('#print-sheet tbody tr').count()==9;page.pdf(path=str(output/'printable.pdf'),prefer_css_page_size=True);print('Print document: 9 selected exam rows')
 page.get_by_role('button',name='Daylight').click();page.locator('#artboard svg').wait_for();assert page.locator('#name-style').input_value()=='short';assert 'DS' in page.locator('#artboard svg').text_content();page.screenshot(path=str(output/'editor-desktop.png'),full_page=True)
 page.locator('#name-style').select_option('full');page.wait_for_function("document.querySelector('#preview-status')?.textContent.startsWith('Live preview')");assert 'Data Structures' in page.locator('#artboard svg').text_content();page.screenshot(path=str(output/'editor-full.png'),full_page=True)
 page.locator('#name-style').select_option('short');page.wait_for_function("document.querySelector('#preview-status')?.textContent.startsWith('Live preview')")
 with page.expect_download() as dl:page.locator('#png').click()
 assert dl.value.suggested_filename=='finals-1920x1200.png';assert dl.value.path().read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
 page.locator('#back').click();page.locator('button[data-family=phone-lock]').click();assert page.locator('[data-specimen=daylight]').count()==0;page.locator('[data-specimen=phone-lock-daylight]').click();assert page.locator('#device').count()==0;page.wait_for_function("document.querySelector('#editor-device')?.textContent==='Phone lock screen' && document.querySelector('#artboard svg')?.getAttribute('height')==='2340'");assert page.locator('#resolution option[value="1920x1200"]').count()==0
 page.locator('#resolution').select_option('custom');page.locator('#width').fill('1920');page.locator('#height').fill('1080');page.wait_for_function("document.querySelector('#preview-status')?.textContent.includes('do not suit')");assert page.locator('#png').is_disabled();page.locator('#resolution').select_option('1080x2340');page.wait_for_function("document.querySelector('#artboard svg')?.getAttribute('height')==='2340'")
 with page.expect_download() as dl:page.locator('#svg').click()
 assert dl.value.suggested_filename=='finals-1080x2340.svg'
 page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(output/'editor-mobile.png'),full_page=True);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('#back').click();page.locator('#gallery').wait_for();assert page.locator('button[data-family=phone-lock]').get_attribute('aria-pressed')=='true';page.locator('[data-specimen=phone-lock-daylight] svg').wait_for();page.screenshot(path=str(output/'gallery-mobile.png'),full_page=True)
 page.locator('#schedule-open').click();assert not page.locator('#manual-details').get_attribute('open');page.locator('#manual-details summary').click();page.locator('[name=title]').fill('Extra exam');page.locator('[name=date]').fill('2026-12-20');page.locator('[name=start]').fill('09:00');page.locator('[name=end]').fill('10:00');page.get_by_role('button',name='Add exam',exact=True).click();assert '10 selected' in page.locator('#selection-count').inner_text();page.locator('#confirm-schedule').click();assert '10 selected' in page.locator('#schedule-description').inner_text()
 fresh=b.new_page(viewport={'width':390,'height':844});setup(fresh);fresh.screenshot(path=str(output/'setup-mobile.png'),full_page=True);assert fresh.evaluate('document.documentElement.scrollWidth<=innerWidth');fresh.close();assert not errors,errors;print('Passed: built-in source, degree options, default regular, graduate review, alias/code/typo search, repeat selection, print PDF, PNG, lock-screen SVG, collapsed manual entry, desktop/mobile');b.close()
