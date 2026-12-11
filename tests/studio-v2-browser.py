"""Actual JS modules loaded in Chromium, via import map if local HTTP is unavailable."""
import json,re,posixpath,base64,tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
imports={}
for f in root.glob('src/**/*.mjs'):
 rel=f.relative_to(root).as_posix();source=f.read_text();source=re.sub(r"(['\"])(\.{1,2}/[^'\"]+\.mjs)\1",lambda m:m[1]+'module:'+posixpath.normpath(posixpath.join(posixpath.dirname(rel),m[2]))+m[1],source);source=source.replace('import.meta.url',json.dumps('https://studio.test/'+rel));imports['module:'+rel]='data:text/javascript;base64,'+base64.b64encode(source.encode()).decode()
html=(root/'studio/index.html').read_text();html=re.sub(r'<script type="importmap">.*?</script>','',html,flags=re.S);html=re.sub(r'<script type="module" src="[^"]+"></script>','',html);html=html.replace('</head>','<style>'+(root/'src/studio/studio-v2.css').read_text()+'</style><script type="importmap">'+json.dumps({'imports':imports})+'</script></head>')
data=json.loads((root/'src/data/islamabad-fall-2026.json').read_text());ids=[e['id'] for e in data['exams'] if any(c['program']=='BS(CS)' and c['batch']==2025 and c['section']=='J' for c in e['cohorts'])];manifest=data['manifest'];version=json.dumps([manifest.get('id',''),manifest.get('sourceSha256',''),manifest['campus'],manifest['term'],len(data['exams'])],separators=(',',':'));setup={'source':'campus','version':version,'student':{'program':'BS(CS)','batch':2025,'section':'J'},'ids':ids,'manual':[],'repeatChoice':'no','label':'BCS–3J · Fall 2026'}
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
 tmp=Path(tmp);im=tmp/'mountains.jpg';other=tmp/'other.jpg';Image.new('RGB',(1920,1080),(42,71,92)).save(im);Image.new('RGB',(1536,960),(93,51,32)).save(other)
 # Optional uploaded real artwork for visual inspection; test fixture remains portable.
 import os
 if os.getenv('STUDIO_REVIEW_IMAGE'):im=Path(os.environ['STUDIO_REVIEW_IMAGE'])
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.evaluate('({data,setup})=>{window.fetch=async()=>new Response(JSON.stringify(data));Object.defineProperty(window,"localStorage",{value:{getItem:k=>k==="finals-confirmed-setup-v2"?JSON.stringify(setup):null,setItem(){}}});}',{'data':data,'setup':setup});page.set_content(html);page.evaluate("async()=>{await import('module:src/studio/studio-v2.mjs')}");page.locator('#first-upload').wait_for();assert page.locator('dialog').count()==0
 page.locator('#image-file').set_input_files(str(im));page.locator('#board > svg').wait_for();page.wait_for_function("document.querySelectorAll('[data-editor-overlay] .handle').length===8");page.wait_for_function("!document.querySelector('#export').disabled")
 assert page.locator('#replace-label').inner_text()=='Replace image';assert page.locator('[data-style]').count()==49
 page.locator('[data-tool=adjust]').click();w=page.locator('[data-prop="frame.w"]');h=page.locator('[data-prop="frame.h"]');oldw=float(w.input_value());oldh=float(h.input_value());w.fill(str(round(oldw*.78)));page.wait_for_function("!document.querySelector('#export').disabled");assert float(h.input_value())==oldh
 # Test actual resize through a handle (not only inspector slider).
 handle=page.locator('#board [data-drag=e]');bb=handle.bounding_box();page.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2);page.mouse.down();page.mouse.move(bb['x']+bb['width']/2+40,bb['y']+bb['height']/2,steps=5);page.mouse.up();page.wait_for_function("!document.querySelector('#export').disabled");assert float(page.locator('[data-prop="frame.w"]').input_value())>oldw*.78
 page.locator('[data-backing=glass]').click();page.wait_for_function("!document.querySelector('#export').disabled");assert page.locator('#studio-glass-clip').count()==1
 page.locator('#image-file').set_input_files(str(other));page.wait_for_function("document.querySelector('#board image') && !document.querySelector('#export').disabled");page.wait_for_timeout(250);assert page.locator('#studio-glass-clip').count()==1
 page.locator('#device').select_option('phone-lock');page.wait_for_function("document.querySelector('#board > svg').getAttribute('width')==='1080' && !document.querySelector('#export').disabled");assert page.locator('#crop').get_attribute('aria-pressed')=='true';before=page.locator('#wallpaper-image').get_attribute('transform');bb=page.locator('#board > svg').bounding_box();page.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2);page.mouse.down();page.mouse.move(bb['x']+bb['width']/2+50,bb['y']+bb['height']/2,steps=5);page.mouse.up();page.wait_for_function("!document.querySelector('#export').disabled");assert page.locator('#wallpaper-image').get_attribute('transform')!=before
 page.locator('#crop').click();page.wait_for_function("document.querySelectorAll('[data-editor-overlay] .handle').length===8");page.locator('#preview').click();assert page.locator('[data-editor-overlay]').count()==0;page.locator('#preview').click()
 page.locator('[data-tool=templates]').click();page.locator('#search').fill('Pixel Brooklyn');page.locator('[data-style="pixel-brooklyn:default"]').click();page.wait_for_function("document.querySelector('#canvas-title').textContent.includes('Pixel Brooklyn') && !document.querySelector('#export').disabled");page.locator('#export').click();assert page.locator('#png').is_enabled(), 'confirmed schedule export disabled'
 with page.expect_download() as dl:page.locator('#png').click()
 assert Image.open(dl.value.path()).size==(1080,2340)
 page.locator('#export').click();
 with page.expect_download() as dl:page.locator('#svg').click()
 svg=Path(dl.value.path()).read_text();assert 'data-editor-overlay' not in svg and 'studio-glass-clip' in svg
 page.locator('#device').select_option('desktop');page.wait_for_function("document.querySelector('#board > svg').getAttribute('width')==='1920' && !document.querySelector('#export').disabled");page.locator('#crop').click();page.locator('[data-tool=templates]').click();page.locator('#search').fill('');
 if os.getenv('STUDIO_REVIEW_IMAGE'):
  page.locator('#image-file').set_input_files(str(im));page.wait_for_timeout(450);page.locator('[data-tool=templates]').click();page.locator('#search').fill('Swiss Modernist');page.locator('[data-style="swiss-modernist:default"]').click();page.wait_for_function("document.querySelector('#canvas-title').textContent==='Swiss Modernist' && !document.querySelector('#export').disabled");page.locator('#search').fill('');page.locator('[data-tool=adjust]').click();page.locator('[data-backing=transparent]').click();page.wait_for_function("!document.querySelector('#export').disabled");page.locator('[data-tool=templates]').click()
 page.wait_for_timeout(300);page.screenshot(path='/tmp/studio-v2-desktop.png');page.set_viewport_size({'width':390,'height':844});page.locator('[data-tool=adjust]').click();page.wait_for_timeout(200);page.screenshot(path='/tmp/studio-v2-mobile.png');assert page.locator('#studio-root').evaluate('(e)=>e.scrollWidth<=e.clientWidth+2');assert page.locator('#board > svg').is_visible();page.locator('#panel-close').click();assert not page.locator('.tool-panel').is_visible();assert not errors,errors
 browser.close();print('PASS: dedicated page, upload, 49 styles, independent dimensions, handle drag, glass, replacement, crop drag, selection, PNG/SVG and mobile layout')
