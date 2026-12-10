"""Chromium typography/geometry regression using the real renderer and Canvas metrics."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,base64,re,functools,os
root=Path(__file__).resolve().parents[1]
@functools.lru_cache(None)
def module(path):
 p=Path(path);s=p.read_text();s=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((p.parent/m[2]).resolve()))+m[1],s);return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
fixture=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page();page.set_content('<p>Typography matrix</p>')
 page.evaluate('''async ({url,schedule})=>{window.e=await import(url);window.schedule=schedule;}''',{'url':module(str(root/'src/engine/index.mjs')),'schedule':fixture})
 dims=[(1920,1200,'desktop'),(1920,1080,'desktop'),(3440,1440,'desktop'),(2048,1536,'tablet'),(1080,1080,'custom'),(1080,1920,'phone-lock'),(1080,2340,'phone-lock'),(1080,2400,'phone-lock'),(3840,2160,'desktop'),(1400,1000,'custom'),(480,1600,'custom')]
 rendered=0;capacity=0
 for width,height,mode in dims:
  for style in ['short','full']:
   result=page.evaluate('''async ({width,height,mode,style})=>{try{const s=await e.render({schedule,dimensions:{width,height},deviceMode:mode,preferences:{nameStyle:style}},e.browserMeasure());const rows=s.layout.items.filter(i=>!i.free);const image=await createImageBitmap(await e.pngBlob(s));const r={layout:s.mode,count:s.examIds.length,uniform:rows.every(i=>Math.abs(i.h-s.layout.rowHeight)<.001),w:image.width,h:image.height};image.close();return r;}catch(err){return {error:err.name,message:err.message}}}''',{'width':width,'height':height,'mode':mode,'style':style})
   print(width,height,style,result,flush=True)
   if result.get('error')=='CapacityError' and style=='full':capacity+=1;continue
   assert result=={'layout':result.get('layout'),'count':8,'uniform':True,'w':width,'h':height},result
   rendered+=1
 print(f'{rendered} actual PNGs; {capacity} explicit full-name capacity limits');b.close()
