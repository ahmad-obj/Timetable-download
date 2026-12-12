import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {render} from '../src/engine/index.mjs';
import {generativeEditions} from '../src/engine/themes/generative-editions.mjs';
import {generativeSpecimens,specimenPresets,assertDeviceDimensions} from '../src/studio/catalog.mjs';
import {assertUniformRows,resolve} from '../src/engine/layout.mjs';
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url),'utf8')).exams;
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
test('five original families, fifteen unique native editions',()=>{assert.equal(generativeEditions.length,15);assert.equal(new Set(generativeEditions.map(e=>e.base)).size,5);assert.equal(new Set(generativeSpecimens.map(s=>s.id)).size,15);assert.ok(generativeSpecimens.every(s=>s.collectionIds[0]==='abstract'));});
for(const s of generativeSpecimens)test('generative matrix: '+s.id,async()=>{
 for(const preset of specimenPresets(s)){
  const [width,height]=preset.split('x').map(Number);const dimensions={width,height};assertDeviceDimensions(s,dimensions);
  for(const composition of ['full','schedule-only'])for(const nameStyle of ['short','full']){
   const input={dimensions,schedule,themeId:s.themeId,deviceMode:s.deviceMode,label:'Final exams',subtitle:'BCS–3J',preferences:{composition,nameStyle,layoutStyle:s.layoutStyle}};
   const scene=await render(input,measure);assert.deepEqual(new Set(scene.examIds),new Set(schedule.map(e=>e.id)));assertUniformRows(scene.layout);
   assert.equal(scene.width,width);assert.equal(scene.height,height);assert.equal(scene.svg.includes('>Final exams</text>'),composition==='full');assert.equal(scene.svg.includes('<image'),false);assert.ok(scene.calendarBounds);
   if(s.deviceMode==='phone-lock')assert.ok(scene.layout.body.y>=resolve(input).area.y);
  }
 }
});
test('deterministic artwork and true schedule-only geometry',async()=>{for(const s of generativeSpecimens){const [width,height]=specimenPresets(s)[0].split('x').map(Number);const input={themeId:s.themeId,deviceMode:s.deviceMode,dimensions:{width,height},schedule,preferences:{layoutStyle:s.layoutStyle,composition:'full'}};const a=await render(input,measure),b=await render(input,measure);assert.equal(a.svg,b.svg);assert.ok(a.svg.includes('<path'));const only=await render({...input,preferences:{...input.preferences,composition:'schedule-only'}},measure);assert.equal(only.layout.header,0);assert.equal(only.layout.body.y,resolve(input).area.y);}});
