"""Render actual browser PNGs for explicit layout/composition pairs; no HTTP needed."""
from pathlib import Path
import json, base64, re, functools, os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
@functools.lru_cache(None)
def module(path):
    p=Path(path);s=p.read_text();s=re.sub(r"(['\"])(\.[^'\"]+\.mjs)\1",lambda m:m[1]+module(str((p.parent/m[2]).resolve()))+m[1],s)
    return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
fixture=json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams']
cases=[(1920,1200,'desktop','auto'),(1920,1080,'desktop','calendar'),(3440,1440,'desktop','calendar'),(2048,1536,'tablet','auto'),(1080,1920,'phone-lock','calendar'),(1080,2340,'phone-lock','calendar'),(1080,2400,'phone-lock','calendar'),(1170,2532,'phone-lock','calendar'),(1080,2340,'phone-lock','agenda')]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=browser.new_page();page.set_content('<p>Capability matrix</p>')
    page.evaluate('async ({url,exams})=>{window.engine=await import(url);window.exams=exams}',{'url':module(str(root/'src/engine/index.mjs')),'exams':fixture})
    count=0; limits=0
    for width,height,device,layout in cases:
        for composition in ['full','schedule-only']:
            for names in ['short','full']:
                result=page.evaluate('''async ({width,height,device,layout,composition,names})=>{try{const s=await engine.render({dimensions:{width,height},schedule:exams,deviceMode:device,preferences:{layoutStyle:layout,composition,nameStyle:names},label:'Visible heading',subtitle:'Visible subtitle'},engine.browserMeasure());const doc=new DOMParser().parseFromString(s.svg,'image/svg+xml');const visible=[...doc.querySelectorAll('text')].map(t=>t.textContent);const image=await createImageBitmap(await engine.pngBlob(s));const r={width:image.width,height:image.height,mode:s.mode,count:s.examIds.length,header:visible.includes('Visible heading'),subtitle:visible.includes('Visible subtitle'),uniform:s.layout.items.filter(x=>!x.free).every(x=>Math.abs(x.h-s.layout.rowHeight)<.001),safe:device!=='phone-lock'||s.layout.body.y>=.23*height/Math.min(width,height)*1000};image.close();return r;}catch(e){return {error:e.name,message:e.message}}}''',dict(width=width,height=height,device=device,layout=layout,composition=composition,names=names))
                print(width,height,layout,composition,names,result,flush=True)
                if result.get('error')=='CapacityError' and names=='full':limits+=1;continue
                assert not result.get('error'),result
                assert result['width']==width and result['height']==height and result['count']==8 and result['uniform'] and result['safe'],result
                assert result['header']==(composition=='full') and result['subtitle']==(composition=='full'),result
                assert layout=='auto' or result['mode']==layout,result
                count+=1
    print(f'{count} PNG exports; {limits} explicit full-name capacity limits');browser.close()
