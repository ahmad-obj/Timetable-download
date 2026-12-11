import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {render} from '../src/engine/index.mjs';
import {essentialEditions} from '../src/engine/themes/essential-editions.mjs';
import {essentialSpecimens,specimenPresets,assertDeviceDimensions} from '../src/studio/catalog.mjs';
import {assertUniformRows,resolve} from '../src/engine/layout.mjs';
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url),'utf8')).exams;
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
test('five families with three native editions each',()=>{assert.equal(essentialEditions.length,15);assert.equal(new Set(essentialEditions.map(e=>e.base)).size,5);assert.equal(new Set(essentialSpecimens.map(e=>e.id)).size,15);});
for(const s of essentialSpecimens)test('essentials render matrix: '+s.id,async()=>{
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
test('empty and single exam schedules',async()=>{for(const s of essentialSpecimens)for(const subset of [[],schedule.slice(0,1)]){const [width,height]=specimenPresets(s)[0].split('x').map(Number);const scene=await render({themeId:s.themeId,deviceMode:s.deviceMode,dimensions:{width,height},schedule:subset,preferences:{layoutStyle:s.layoutStyle,composition:'schedule-only',showTimes:false,showEmptyDays:false}},measure);assert.equal(scene.examIds.length,subset.length);assert.equal(scene.layout.header,0);}});

test('desktop full designs have independent poster geometries',async()=>{const results=await Promise.all(essentialSpecimens.filter(s=>s.deviceMode==='desktop').map(s=>render({themeId:s.themeId,deviceMode:s.deviceMode,dimensions:{width:1920,height:1200},schedule,label:'Final exams',subtitle:'BCS–3J',preferences:{layoutStyle:'auto',composition:'full',nameStyle:'short'}},measure)));assert.deepEqual(results.map(s=>s.mode),['calendar','split-agenda','calendar','split-agenda','calendar']);assert.deepEqual(results.map(s=>Boolean(s.layout.poster)),[false,true,true,true,false]);assert.ok(results[1].layout.poster.left);assert.equal(results[3].layout.poster.left,false);});
