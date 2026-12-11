"""Native calendar overlay browser-render and export matrix (no artwork files required)."""
import base64,json,re,posixpath
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
imports={}
for f in root.glob('src/**/*.mjs'):
 rel=f.relative_to(root).as_posix();s=f.read_text();s=re.sub(r"(['\"])(\.{1,2}/[^'\"]+\.mjs)\1",lambda m:m[1]+'module:'+posixpath.normpath(posixpath.join(posixpath.dirname(rel),m[2]))+m[1],s);s=s.replace('import.meta.url',json.dumps('https://studio.test/'+rel));imports['module:'+rel]='data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=browser.new_page();page.set_content('<script type="importmap">'+json.dumps({'imports':imports})+'</script>')
 result=page.evaluate('''async schedule=>{const s=await import('module:src/engine/custom-wallpaper.mjs'),e=await import('module:src/engine/index.mjs');const c=document.createElement('canvas');c.width=960;c.height=600;const ctx=c.getContext('2d');ctx.fillStyle='#567487';ctx.fillRect(0,0,960,600);const image={uri:c.toDataURL('image/png'),width:960,height:600};const errors=[];let passed=0;for(const style of s.studioStyles()){try{const o=await s.renderOverlay({styleKey:style.key,schedule,heading:true,nameStyle:'full'},e.browserMeasure());for(const [device,width,height] of [['desktop',960,600],['tablet',960,720],['phone-lock',540,1170]]){const scene=s.composeWallpaper({overlay:o,image,device,dimensions:{width,height},backdrop:.25});if(scene.examIds.length!==schedule.length)throw Error('Exam missing');const bitmap=await createImageBitmap(await e.pngBlob(scene));if(bitmap.width!==width||bitmap.height!==height)throw Error('Wrong export size');bitmap.close();passed++;}}catch(err){errors.push([style.key,err.message]);}}return {passed,errors};}''',json.loads((root/'tests/bcs-3j.fixture.json').read_text())['exams']);print(result);browser.close();assert not result['errors'],result
