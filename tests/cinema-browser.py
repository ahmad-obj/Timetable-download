import json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; out=root/'render-output'/'cinema-batch';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':1600,'height':1000})
 import re,posixpath
 imports={}
 for f in root.glob('src/**/*.mjs'):
  rel=f.relative_to(root).as_posix();source=f.read_text();source=re.sub(r"(['\"])(\.{1,2}/[^'\"]+\.mjs)\1",lambda m:m[1]+'module:'+posixpath.normpath(posixpath.join(posixpath.dirname(rel),m[2]))+m[1],source);source=source.replace('import.meta.url',json.dumps('https://wallpaper.test/'+rel));imports['module:'+rel]='data:text/javascript;base64,'+base64.b64encode(source.encode()).decode()
 page.set_content('<script type="importmap">'+json.dumps({'imports':imports})+'</script>')
 assets={f.name:base64.b64encode(f.read_bytes()).decode() for f in root.glob('src/engine/themes/assets/approved/*.jpg')}
 schedule=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams'];page.evaluate("""async ({schedule,assets})=>{window.fetch=async url=>{const name=String(url).split('/').pop();return assets[name]?new Response(Uint8Array.from(atob(assets[name]),c=>c.charCodeAt(0)),{headers:{'content-type':'image/jpeg'}}):new Response(null,{status:404});};window.engine=await import('module:src/engine/index.mjs');window.schedule=schedule;}""",{'schedule':schedule,'assets':assets})
 success=0;shortened=0;errors=[]
 for theme in ['arrakis','event-horizon','orange-dystopia','neon-metropolis','orange-dystopia-phone']:
  phone=theme.endswith('phone'); presets=[(1080,2340),(1080,2400),(1080,1920)] if phone else [(1920,1200),(1920,1080),(2560,1440),(3440,1440),(3840,2160)]
  for ix,(w,h) in enumerate(presets):
   for comp in ['full','schedule-only']:
    for names in ['short','full']:
     try:
      result=page.evaluate('''async ({theme,w,h,comp,names,phone,save})=>{const e=window.engine;const s=await e.render({themeId:theme,schedule:window.schedule,dimensions:{width:w,height:h},deviceMode:phone?'phone-lock':'desktop',label:'Final exams',subtitle:'BCS 3J',preferences:{layoutStyle:['arrakis','orange-dystopia'].includes(theme)?'split-agenda':theme==='event-horizon'?'agenda':'calendar',nameStyle:names,composition:comp}},e.browserMeasure());if(s.examIds.length!==window.schedule.length)throw Error('Missing exam');if(!s.calendarBounds)throw Error('Calendar is not editable');const blob=await e.pngBlob(s);if(!blob.size)throw Error('Empty export');const bitmap=await createImageBitmap(blob);if(bitmap.width!==w||bitmap.height!==h)throw Error('Size mismatch');bitmap.close();return {adjusted:s.adjustedNames.length,png:save?await new Promise(resolve=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result);rd.readAsDataURL(blob);}):null};}''',dict(theme=theme,w=w,h=h,comp=comp,names=names,phone=phone,save=ix==0 and names=='short'))
      success+=1;shortened+=bool(result['adjusted'])
      if result['png']:(out/f'{theme}-{comp}.png').write_bytes(base64.b64decode(result['png'].split(',')[1]))
     except Exception as e:errors.append((theme,w,h,comp,names,str(e)))
  print(theme,success,flush=True)
 print('PASS',success,'SHORTENED',shortened,'FAIL',len(errors),errors,flush=True)
 browser.close()
 assert not errors,errors
