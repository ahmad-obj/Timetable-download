from playwright.sync_api import sync_playwright
import json,pathlib,base64,re,functools,os
root=pathlib.Path(__file__).resolve().parents[1]
output=pathlib.Path(os.environ.get('RENDER_OUTPUT',str(root/'render-output')));output.mkdir(exist_ok=True)
@functools.lru_cache(None)
def module(path):
 p=pathlib.Path(path);s=p.read_text();s=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((p.parent/m[2]).resolve()))+m[1],s);return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']); page=b.new_page();page.set_content('<p>Engine test</p>');
 raw=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams'];short={'CS3004':'Software Design & Analysis','SS1021':'Quran / Religions · SS1021','SS1022':'Quran / Religions · SS1022','EL1005':'DLD Lab','CL2001':'Data Structures Lab'}
 page.evaluate('''async ({url,raw,schedule})=>{const e=await import(url);window.engine={...e,raw,schedule};}''',{'url':module(str(root/'src/engine/index.mjs')),'raw':raw,'schedule':[dict(e,shortTitle=short.get(e['code'],e['title'])) for e in raw]})
 for width,height,mode in [(1920,1200,'desktop'),(1920,1080,'desktop'),(3440,1440,'desktop'),(2048,1536,'tablet'),(1080,1080,'custom'),(1080,1920,'phone-home'),(1080,2340,'phone-lock'),(1080,2400,'phone-lock'),(3840,2160,'desktop'),(1400,1000,'custom'),(480,1600,'custom')]:
  result=page.evaluate('''async ({width,height,mode})=>{try{const e=window.engine;const s=await e.render({dimensions:{width,height},schedule:e.schedule,deviceMode:mode,label:'Final exams',subtitle:'BCS–3J · Fall 2026'},e.browserMeasure());const blob=await e.pngBlob(s);const image=await createImageBitmap(blob);const reader=new FileReader();const data=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});const result={mode:s.mode,count:s.examIds.length,w:image.width,h:image.height,bytes:blob.size,data};image.close();return result;}catch(e){return {error:e.message}}}''',{'width':width,'height':height,'mode':mode});data=result.pop('data',None);print(width,height,mode,result,flush=True);assert result.get('count')==8 and result.get('w')==width and result.get('h')==height,result
  if data and (width,height) in [(1920,1200),(1080,2340),(3440,1440),(2048,1536),(1080,1080)]:
   (output/f'phase2_{width}x{height}.png').write_bytes(base64.b64decode(data.split(',')[1]))
 b.close()
