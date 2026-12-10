"""Actual artwork export and gallery test. Install the local artwork first."""
from pathlib import Path
import json, os, mimetypes, base64
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, unquote
root=Path(__file__).resolve().parents[1]
out=Path(os.getenv('GOTHAM_OUTPUT','/tmp/gotham-review'));out.mkdir(exist_ok=True)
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
 page.locator('[data-specimen=knight-signal-edition] svg').wait_for();page.locator('[data-specimen=silent-descent-edition] svg').wait_for();page.screenshot(path=str(out/'desktop-gallery.png'),full_page=True)
 page.locator('[data-specimen=crimson-ledge-edition]').click();page.locator('#artboard svg image').wait_for();page.locator('#composition').select_option('schedule-only');page.wait_for_function("!!document.querySelector('#artboard svg image') && ![...document.querySelectorAll('#artboard svg text')].some(t=>t.textContent==='Final exams')")
 with page.expect_download() as dl:page.locator('#png').click()
 assert dl.value.path().read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
 page.locator('#back').click();page.locator('[data-family=phone-lock]').click();page.locator('[data-specimen=gotham-eclipse-phone-edition] svg').wait_for();page.locator('[data-specimen=crimson-ledge-phone-edition] svg').wait_for();page.locator('[data-specimen=gotham-eclipse-phone-edition]').click();page.locator('#artboard svg image').wait_for()
 with page.expect_download() as dl:page.locator('#svg').click()
 assert b'data:image/jpeg;base64,' in dl.value.path().read_bytes();page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.screenshot(path=str(out/'phone-editor.png'),full_page=True)
 page.evaluate('''async ({engine,catalog,exams})=>{window.engine=await import(engine);window.catalog=await import(catalog);window.exams=exams}''',{'engine':module(str(root/'src/engine/index.mjs')),'catalog':module(str(root/'src/studio/catalog.mjs')),'exams':fixture})
 count=0;limits=[];regular_full=0
 for s in page.evaluate('catalog.gothamPrototypes.map(s=>({...s,sizes:catalog.specimenPresets(s)}))'):
  for res in s['sizes']:
   w,h=map(int,res.split('x'))
   for composition in ['full','schedule-only']:
    for names in ['short','full']:
     result=page.evaluate('''async ({s,w,h,composition,names,save})=>{try{const scene=await engine.render({themeId:s.themeId,dimensions:{width:w,height:h},schedule:exams,deviceMode:s.deviceMode,label:'Final exams',subtitle:'BS(CS) · 2025 · J',preferences:{layoutStyle:'calendar',composition,nameStyle:names}},engine.browserMeasure());const xml=new DOMParser().parseFromString(scene.svg,'image/svg+xml');const texts=[...xml.querySelectorAll('text')].map(x=>x.textContent);const blob=await engine.pngBlob(scene);const image=await createImageBitmap(blob);const result={w:image.width,h:image.height,count:scene.examIds.length,header:texts.includes('Final exams'),uniform:scene.layout.items.every(i=>Math.abs(i.h-scene.layout.rowHeight)<.001),safe:s.deviceMode!=='phone-lock'||scene.layout.body.y>=.23*h/Math.min(w,h)*1000};image.close();if(save){const data=new Uint8Array(await blob.arrayBuffer());let text='';for(let i=0;i<data.length;i+=8192)text+=String.fromCharCode(...data.subarray(i,i+8192));result.png=btoa(text);}return result;}catch(e){return {error:e.name,message:e.message}}}''',dict(s=s,w=w,h=h,composition=composition,names=names,save=res==s['sizes'][0] and names=='short'))
     if result.get('error')=='CapacityError' and names=='full':limits.append((s['id'],res,composition));continue
     assert 'error' not in result,(s['id'],res,composition,names,result)
     assert result['w']==w and result['h']==h and result['count']==8 and result['header']==(composition=='full') and result['uniform'] and result['safe'],result
     if 'png' in result:(out/f'{s["id"]}-{composition}.png').write_bytes(base64.b64decode(result.pop('png')))
     count+=1
 # Ordinary six-paper cohort must also work in full-name mode at the default size.
 for s in page.evaluate('catalog.gothamPrototypes.map(s=>({...s,sizes:catalog.specimenPresets(s)}))'):
  w,h=map(int,s['sizes'][0].split('x'))
  result=page.evaluate('''async ({s,w,h})=>{const schedule=exams.filter(e=>!e.flags.includes('registration_confirmation'));try{const scene=await engine.render({themeId:s.themeId,dimensions:{width:w,height:h},schedule,deviceMode:s.deviceMode,preferences:{layoutStyle:'calendar',composition:'full',nameStyle:'full'}},engine.browserMeasure());const image=await createImageBitmap(await engine.pngBlob(scene));image.close();return {count:scene.examIds.length}}catch(e){return {error:e.name,message:e.message}}}''',dict(s=s,w=w,h=h))
  assert result.get('count')==6,(s['id'],result)
  regular_full+=1
 print(f'{regular_full} regular-schedule full-name PNG exports passed',flush=True)
 print(f'{count} real artwork PNG exports; {len(limits)} explicit full-name capacity limits; gallery and both download types passed',flush=True);print(limits,flush=True);assert not errors,errors;b.close()
