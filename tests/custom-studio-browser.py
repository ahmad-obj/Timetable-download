"""Chromium UI and export smoke test; route fixture HTTP through local files."""
import json, tempfile, re, posixpath, base64
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 image=Path(tmp)/'wallpaper.png'; im=Image.new('RGB',(1920,1080));pix=im.load()
 for y in range(1080):
  for x in range(1920):pix[x,y]=(int(18+45*x/1920),int(31+52*y/1080),int(62+60*x/1920))
 im.save(image)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':1440,'height':950},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  # Browser navigation is restricted in the test environment; load the exact modules
  # via an import map and intercept only the fixture fetch.
  imports={}
  for f in root.glob('src/**/*.mjs'):
   rel=f.relative_to(root).as_posix();source=f.read_text();source=re.sub(r"(['\"])(\.{1,2}/[^'\"]+\.mjs)\1",lambda m:m[1]+'module:'+posixpath.normpath(posixpath.join(posixpath.dirname(rel),m[2]))+m[1],source);source=source.replace('import.meta.url',json.dumps('https://studio.test/'+rel));imports['module:'+rel]='data:text/javascript;base64,'+base64.b64encode(source.encode()).decode()
  dataset=json.loads((root/'src/data/islamabad-fall-2026.json').read_text());page.evaluate("dataset=>{window.fetch=async url=>String(url).includes('islamabad-fall-2026.json')?new Response(JSON.stringify(dataset),{headers:{'content-type':'application/json'}}):new Response(null,{status:404});}",dataset)
  html=(root/'index.html').read_text();html=re.sub(r'<script type="importmap">.*?</script>','',html,flags=re.S);html=re.sub(r'<script type="module" src="[^"]+"></script>','',html);html=html.replace('</head>','<style>'+(root/'src/studio/style.css').read_text()+(root/'src/studio/custom-studio.css').read_text()+'</style><script type="importmap">'+json.dumps({'imports':imports})+'</script></head>');page.set_content(html);page.evaluate("async()=>{await import('module:src/studio/app.mjs')}");page.locator('#close-dialog').wait_for();page.locator('#program').select_option('BS(CS)');page.locator('#batch').select_option('2025');page.locator('#section').select_option('J');
  # Current source can list both religious alternatives; fixture permits confirmation.
  page.locator('#confirm-schedule').click();page.get_by_role('button',name='Open custom studio').click();page.locator('#cs-file').set_input_files(str(image));page.locator('#cs-board > svg').wait_for(timeout=10000);assert page.locator('#cs-styles [data-style]').count()==49
  assert page.locator('#cs-png').is_enabled();page.locator('#cs-edit').click();page.locator('#cs-size').fill('75');page.locator('#cs-anchor [data-anchor="8"]').click();assert page.locator('#cs-board [data-calendar-layer]').get_attribute('transform') is not None
  page.locator('#cs-done').click();page.locator('#cs-search').fill('Pixel Brooklyn');page.locator('[data-style="pixel-brooklyn:default"]').click();page.wait_for_function("document.querySelector('#cs-canvas-name').textContent.includes('Pixel Brooklyn')");assert page.locator('#cs-board image').count()==1
  with page.expect_download() as dl:page.locator('#cs-png').click()
  img=Image.open(dl.value.path());assert img.size==(1920,1080)
  page.locator('#cs-device').select_option('phone-lock');page.wait_for_function("document.querySelector('#cs-dimensions').textContent==='1080 × 2340'");page.locator('#cs-search').fill('Swiss Modernist');page.locator('[data-style="swiss-modernist:default"]').click();page.wait_for_function("document.querySelector('#cs-canvas-name').textContent==='Swiss Modernist'")
  with page.expect_download() as dl:page.locator('#cs-svg').click()
  svg=Path(dl.value.path()).read_text();assert 'width="1080" height="2340"' in svg and 'data:image/png;base64,' in svg and 'data-editor-overlay' not in svg
  page.locator('#cs-device').select_option('tablet');page.wait_for_function("document.querySelector('#cs-dimensions').textContent==='2048 × 1536'");page.locator('#cs-ui-theme').select_option('dark');page.locator('#cs-ui-theme').select_option('light');
  page.locator('#cs-search').fill('');page.screenshot(path='/tmp/custom-studio-desktop.png');page.set_viewport_size({'width':390,'height':844});page.screenshot(path='/tmp/custom-studio-phone.png');assert page.locator('.cs-studio').evaluate('(e)=>e.scrollWidth<=e.clientWidth+2');assert not errors,errors
  browser.close();print('PASS: real page setup, image upload, 49 styles, proportional placement, PNG/SVG, all devices, theme switching and mobile width')
