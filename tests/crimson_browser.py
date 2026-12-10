"""Browser PNG/SVG raster-layer check using an artificial test pixel, not artwork."""
from pathlib import Path
import base64, functools, json, os, re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
@functools.lru_cache(None)
def module(path):
 p=Path(path);s=p.read_text();s=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((p.parent/m[2]).resolve()))+m[1],s)
 return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
fixture=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams']
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=browser.new_page();page.set_content('<p>Raster asset test</p>')
 page.evaluate('''async ({scene,engine,theme,exams})=>{window.test={...await import(scene),...await import(engine),...await import(theme),exams}}''',{'scene':module(str(root/'src/engine/scene.mjs')),'engine':module(str(root/'src/engine/index.mjs')),'theme':module(str(root/'src/engine/themes/crimson.mjs')),'exams':fixture})
 for w,h in [(1920,1200),(1920,1080),(3440,1440),(3840,2160),(2560,1440)]:
  for composition in ['full','schedule-only']:
   result=page.evaluate('''async ({w,h,composition})=>{const tile=document.createElement('canvas');tile.width=tile.height=32;const tx=tile.getContext('2d');tx.fillStyle='#ff0000';tx.fillRect(0,0,32,32);const hero=tile.toDataURL('image/jpeg');const s=test.createScene({schedule:test.exams,dimensions:{width:w,height:h},deviceMode:'desktop',label:'Final exams',subtitle:'BCS 3J',preferences:{composition,layoutStyle:'calendar',nameStyle:'short'}},test.theme,test.browserMeasure(),{hero});const image=await createImageBitmap(await test.pngBlob(s));const check=document.createElement('canvas');check.width=check.height=1;const ctx=check.getContext('2d');ctx.drawImage(image,w-5,Math.floor(h/2),1,1,0,0,1,1);const pixel=[...ctx.getImageData(0,0,1,1).data];const result={w:image.width,h:image.height,count:s.examIds.length,red:pixel[0]>230&&pixel[1]<20&&pixel[2]<20,header:s.svg.includes('>Final exams</text>')};image.close();return result}''',dict(w=w,h=h,composition=composition))
   print(w,h,composition,result,flush=True);assert result==dict(w=w,h=h,count=8,red=True,header=composition=='full'),result
 browser.close()
