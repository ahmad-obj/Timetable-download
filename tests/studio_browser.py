from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, re, base64, functools
root=Path(__file__).resolve().parents[1]
output=Path(os.getenv('STUDIO_OUTPUT','/tmp/studio-review'));output.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 @functools.lru_cache(None)
 def module(path):
  path=Path(path);source=path.read_text();source=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((path.parent/m[2]).resolve()))+m[1],source);return 'data:text/javascript;base64,'+base64.b64encode(source.encode()).decode()
 html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="./src/studio/style.css">','<style>'+(root/'src/studio/style.css').read_text()+'</style>').replace('<script type="module" src="./src/studio/app.mjs"></script>','')
 page.set_content(html);page.evaluate("data=>{const original=window.fetch;window.fetch=(url,...args)=>url==='./tests/bcs-3j.fixture.json'?Promise.resolve(new Response(JSON.stringify(data))):original(url,...args)}",json.loads((root/'tests/bcs-3j.fixture.json').read_text()));page.evaluate('async url=>{await import(url)}',module(str(root/'src/studio/app.mjs')));page.locator('.specimen-art svg').last.wait_for();page.screenshot(path=str(output/'gallery-desktop.png'),full_page=True)
 page.get_by_role('button',name='Choose your schedule').click();page.locator('#exam-review input').first.wait_for();assert page.locator('#exam-review input:checked').count()==6
 page.locator('#exam-review input[data-exam="fsc-b37"]').check();page.locator('#exam-review input[data-exam="fsc-d37"]').check();page.get_by_role('button',name='Confirm schedule').click();assert '8 selected' in page.locator('#schedule-description').inner_text()
 page.get_by_role('button',name='Daylight').click();page.locator('#artboard svg').wait_for();page.screenshot(path=str(output/'editor-desktop.png'),full_page=True)
 with page.expect_download() as dl:page.locator('#png').click()
 assert dl.value.suggested_filename=='finals-1920x1200.png';path=dl.value.path();assert path.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n';assert int.from_bytes(path.read_bytes()[16:20],'big')==1920
 page.locator('#device').select_option('phone-lock');page.wait_for_function("document.querySelector('#artboard svg')?.getAttribute('height')==='2340'");assert not page.locator('#png').is_disabled()
 with page.expect_download() as dl:page.locator('#svg').click()
 assert dl.value.suggested_filename=='finals-1080x2340.svg';assert 'width="1080" height="2340"' in dl.value.path().read_text()
 page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(output/'editor-mobile.png'),full_page=True);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('#resolution').select_option('custom');page.locator('#width').fill('1');page.wait_for_function("document.querySelector('#preview-status').textContent.includes('Unsupported')");assert page.locator('#png').is_disabled()
 page.locator('#back').click();page.locator('#gallery').wait_for();page.screenshot(path=str(output/'gallery-mobile.png'),full_page=True);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('#schedule-open').click();page.locator('#use-manual').click();page.locator('summary').click();page.locator('[name=title]').fill('Test exam');page.locator('[name=date]').fill('2026-12-20');page.locator('[name=start]').fill('09:00');page.locator('[name=end]').fill('10:00');page.get_by_role('button',name='Add exam',exact=True).click();assert '1 selected' in page.locator('#selection-count').inner_text();page.locator('#confirm-schedule').click();assert '1 selected' in page.locator('#schedule-description').inner_text()
 page.locator('#schedule-open').click();page.locator('#use-example').click();page.locator('#close-dialog').click();assert '1 selected' in page.locator('#schedule-description').inner_text()
 # Verify a real normalized dataset import when the local review-pending file exists.
 full=root/'src/data/islamabad-fall-2026.json'
 if full.exists():
  page.locator('#schedule-open').click();page.locator('#dataset-file').set_input_files(str(full));page.wait_for_function("document.querySelector('#dialog-status').textContent.includes('Schedule loaded')");page.locator('#program').select_option('BS(CS)');page.locator('#batch').select_option('2025');page.locator('#section').select_option('J');assert page.locator('#exam-review input:checked').count()==6;page.locator('#exam-review input[data-exam="fsc-b37"]').check();page.locator('#exam-review input[data-exam="fsc-d37"]').check();page.locator('#confirm-schedule').click();assert '8 selected' in page.locator('#schedule-description').inner_text();print('Full local dataset import and BCS-3J selection passed')
 assert not errors,errors
 print('Studio: gallery, subject review, PNG/SVG download, portrait, invalid size, mobile overflow, manual schedule and cancel passed')
 b.close()
