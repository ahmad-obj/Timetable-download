"""Actual artwork export and gallery test. Install the local artwork first."""
from pathlib import Path
import json, os, mimetypes, base64
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, unquote
root=Path(__file__).resolve().parents[1]
out=Path(os.getenv('GOTHAM_OUTPUT','/tmp/placement-review'));out.mkdir(exist_ok=True)
fixture=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 # HTTP is blocked in the sandbox; run the identical modules as data URLs, rewriting
 # only the asset base and prototype query flag, with the real JPEG bytes in fetch.
 import functools,re
 @functools.lru_cache(None)
 def module(path):
  path=Path(path);src=path.read_text().replace("new URL('./assets/'+manifest.art,import.meta.url)","'/art/'+manifest.art").replace("new URLSearchParams(location.search).get('prototypes')==='1'","true")
  src=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((path.parent/m[2]).resolve()))+m[1],src)
  return 'data:text/javascript;base64,'+base64.b64encode(src.encode()).decode()
 html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="./src/studio/style.css">','<style>'+(root/'src/studio/style.css').read_text()+'</style>').replace('<script type="module" src="./src/studio/app.mjs"></script>','')
 art={p.name:base64.b64encode(p.read_bytes()).decode() for p in (root/'src/engine/themes/assets').glob('*.jpg')}
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 page.evaluate('''({data,art})=>{window.fetch=async url=>{const u=String(url);if(u.includes('islamabad-fall-2026'))return new Response(data);const b=art[u.split('/').pop()];return b?new Response(Uint8Array.from(atob(b),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/jpeg'}}):new Response(null,{status:404})}}''',{'data':(root/'src/data/islamabad-fall-2026.json').read_text(),'art':art})
 page.evaluate('async url=>{await import(url)}',module(str(root/'src/studio/app.mjs')));page.locator('#schedule-dialog[open]').wait_for();page.locator('#program').select_option('BS(CS)');page.locator('#batch').select_option('2025');page.locator('#section').select_option('J');page.locator('#confirm-schedule').click()
 page.locator('[data-specimen=cobalt-index] svg').wait_for();page.locator('[data-specimen=cobalt-index]').click();page.locator('#artboard [data-calendar-layer]').wait_for();assert page.locator('#placement-panel').is_hidden()
 page.locator('#edit-calendar').click();h=page.locator('[data-drag=se]').bounding_box();x=h['x']+h['width']/2;y=h['y']+h['height']/2;page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-75,y-55,steps=8);page.mouse.up();assert int(page.locator('#placement-size').inner_text().rstrip('%'))<100
 before=page.locator('#artboard [data-calendar-layer]').get_attribute('transform');h=page.locator('[data-drag=move]').bounding_box();x=h['x']+h['width']/2;y=h['y']+h['height']/2;page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+30,y+20,steps=5);page.mouse.up();after=page.locator('#artboard [data-calendar-layer]').get_attribute('transform');assert before!=after
 page.screenshot(path=str(out/'placement-editor.png'));page.locator('#done-calendar').click();assert page.locator('[data-editor-overlay]').count()==0
 with page.expect_download() as dl:page.locator('#svg').click()
 assert after in dl.value.path().read_text() and 'data-editor-overlay' not in dl.value.path().read_text()
 page.locator('#edit-calendar').click();page.locator('#reset-calendar').click();assert page.locator('#artboard [data-calendar-layer]').get_attribute('transform') is None;page.locator('#done-calendar').click();page.locator('#back').click()
 page.evaluate("""async ({engine,catalog,exams})=>{window.engine=await import(engine);window.catalog=await import(catalog);window.exams=exams}""",{'engine':module(str(root/'src/engine/index.mjs')),'catalog':module(str(root/'src/studio/catalog.mjs')),'exams':fixture})
 count=0
 for s in page.evaluate('catalog.graphicSpecimens.map(s=>({...s,sizes:catalog.specimenPresets(s)}))'):
  for composition in ['full','schedule-only']:
   for names in ['short','full']:
    w,h=map(int,s['sizes'][0].split('x'))
    result=page.evaluate("""async ({s,w,h,composition,names})=>{const scene=await engine.render({themeId:s.themeId,dimensions:{width:w,height:h},schedule:exams,deviceMode:s.deviceMode,label:'Final exams',subtitle:'BS(CS) · 2025 · J',preferences:{layoutStyle:'calendar',composition,nameStyle:names}},engine.browserMeasure());const blob=await engine.pngBlob(scene);const bitmap=await createImageBitmap(blob);const out={w:bitmap.width,h:bitmap.height,count:scene.examIds.length};bitmap.close();if(composition==='full'&&names==='short')out.bytes=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob)});return out}""",{'s':s,'w':w,'h':h,'composition':composition,'names':names})
    assert (result['w'],result['h'],result['count'])==(w,h,8);count+=1
    if 'bytes' in result:(out/(s['id']+'.png')).write_bytes(base64.b64decode(result['bytes'].split(',')[1]))
 page.locator('[data-family=phone-lock]').click();page.locator('[data-specimen=solar-archive-phone] svg').wait_for();page.locator('[data-specimen=solar-archive-phone]').click();page.locator('#artboard svg').wait_for();page.set_viewport_size({'width':390,'height':844});page.locator('#edit-calendar').click();page.locator('#calendar-scale').fill('75');assert page.locator('#placement-size').inner_text()=='75%';assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.locator('#done-calendar').click();assert not errors,errors
 print(f'Passed pointer resize, drag, SVG export, reset, phone size control, {count} PNG exports');b.close()
