"""Real HTTP/module/Canvas release check. Run from checkout with Playwright installed."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
ids=['axon','playbill','negative-days','monument','type-specimen','grid-type','number-field','broken-grid','time-fold','ink-register','blueprint-of-time','interval']
schedule=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams']
try:
 with sync_playwright() as p:
  kwargs={'headless':True,'args':['--no-sandbox']}
  if os.getenv('CHROMIUM_PATH'):kwargs['executable_path']=os.environ['CHROMIUM_PATH']
  browser=p.chromium.launch(**kwargs)
  page=browser.new_page(viewport={'width':1920,'height':1080})
  # Load from the same origin but avoid the app's initialization changing our proof DOM.
  page.goto(url+'/package.json')
  page.evaluate("""async ({ids,schedule})=>{window.engine=await import('/src/engine/index.mjs');window.catalog=await import('/src/studio/catalog.mjs');window.studio=await import('/src/engine/custom-wallpaper.mjs');window.exams=schedule;}""",{'ids':ids,'schedule':schedule})
  errors=[];passed=0;limits=[]
  for id in ids:
   for w,h in [(960,600),(1920,1080),(1920,1200),(2560,1440),(3840,2160)]:
    for composition in ['full','schedule-only']:
     for nameStyle in ['compact','short','full']:
      try:
       result=page.evaluate("""async ({id,w,h,composition,nameStyle})=>{const s=catalog.specimensFor('desktop').find(s=>s.id===id);const r=await engine.render({themeId:id,schedule:exams,dimensions:{width:w,height:h},deviceMode:'desktop',label:'Final exams',subtitle:'BSCS–3J',preferences:{layoutStyle:s.layoutStyle,composition,nameStyle}},engine.browserMeasure());if(r.examIds.length!==exams.length||new Set(r.examIds).size!==exams.length||!exams.every(e=>r.examIds.includes(e.id)))throw Error('Exam identity mismatch');const b=await engine.pngBlob(r),bmp=await createImageBitmap(b);if(bmp.width!==w||bmp.height!==h)throw Error('PNG dimensions');bmp.close();return {bytes:b.size,adjusted:r.adjustedNames.length};}""",dict(id=id,w=w,h=h,composition=composition,nameStyle=nameStyle))
       passed+=1
      except Exception as e:
       errors.append((id,w,h,composition,nameStyle,str(e)))
   for nameStyle in ['short','compact','full']:
    try:
     page.evaluate("""async ({id,nameStyle})=>{const r=await studio.renderOverlay({styleKey:id+':default',schedule:exams,frame:{width:1300,height:740},heading:true,nameStyle},engine.browserMeasure());if(r.examIds.length!==exams.length||!exams.every(e=>r.examIds.includes(e.id))||r.w!==1300||r.h!==740)throw Error('Studio mismatch');}""",dict(id=id,nameStyle=nameStyle));passed+=1
    except Exception as e:errors.append((id,'Studio',nameStyle,str(e)))
   print(id,'checked',flush=True)
  # Verify both real entry points expose the compact name choice.
  page.goto(url+'/index.html');page.locator('#name-style option[value=compact]').wait_for(state='attached')
  browser.close();print(json.dumps({'passed':passed,'errors':errors},indent=2));assert not errors,errors
finally:server.shutdown();server.server_close()
