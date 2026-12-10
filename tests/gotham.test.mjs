import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {editions} from '../src/engine/themes/gotham-manifests.mjs';
import {makeGothamTheme} from '../src/engine/themes/gotham.mjs';
import {createScene} from '../src/engine/scene.mjs';
import {gothamPrototypes,specimens,assertDeviceDimensions,specimenPresets,detectGothamAssets,setGothamAvailability} from '../src/studio/catalog.mjs';
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url))).exams;
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
const hero='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/WZkAAAAASUVORK5CYII=';
test('four desktop and two portrait editions are independently declared, private by default',()=>{assert.equal(gothamPrototypes.length,6);assert.equal(gothamPrototypes.filter(s=>s.deviceMode==='desktop').length,4);assert.deepEqual(gothamPrototypes.filter(s=>s.deviceMode==='phone-lock').map(s=>s.themeId),['gotham-eclipse-phone','crimson-ledge-phone']);assert.ok(!specimens.some(s=>s.prototype));});
for(const e of editions)test(e.id+' preserves all exam IDs, fixed geometry and both heading modes',()=>{const specimen=gothamPrototypes.find(s=>s.themeId===e.id);for(const res of specimenPresets(specimen)){const [width,height]=res.split('x').map(Number);assertDeviceDimensions(specimen,{width,height});for(const composition of ['full','schedule-only']){const scene=createScene({schedule,dimensions:{width,height},deviceMode:e.deviceMode,label:'Final exams',subtitle:'BCS 3J',preferences:{composition,layoutStyle:'calendar',nameStyle:'short'}},makeGothamTheme(e),measure,{hero});assert.equal(scene.examIds.length,8);assert.equal(scene.layout.mode,'calendar');assert.ok(scene.layout.items.every(i=>Math.abs(i.h-scene.layout.rowHeight)<.001));assert.equal(scene.svg.includes('>Final exams</text>'),composition==='full');assert.ok(scene.svg.includes(hero));if(e.deviceMode==='phone-lock')assert.ok(scene.layout.body.y>=.23*height/width*1000);}}});

test('installed artwork automatically appears in the normal gallery, absent assets remain hidden',async()=>{try{await detectGothamAssets(async url=>new Response(null,{status:url.endsWith('gotham-eclipse.jpg')?200:404,headers:{'content-type':'image/jpeg'}}));assert.deepEqual(specimens.filter(s=>s.prototype).map(s=>s.themeId),['gotham-eclipse','gotham-eclipse-phone']);await detectGothamAssets(async()=>new Response(null,{status:200,headers:{'content-type':'image/jpeg'}}));assert.equal(specimens.filter(s=>s.prototype).length,6);await detectGothamAssets(async()=>new Response(null,{status:200,headers:{'content-type':'text/html'}}));assert.equal(specimens.filter(s=>s.prototype).length,0);}finally{setGothamAvailability(new Set());}});

test('dense full-name calendars preserve every exam and disclose any shortened labels at every supported size',()=>{
 for(const e of editions)for(const resolution of specimenPresets(gothamPrototypes.find(s=>s.themeId===e.id)))for(const composition of ['full','schedule-only']){
  const [width,height]=resolution.split('x').map(Number);
  const scene=createScene({schedule,dimensions:{width,height},deviceMode:e.deviceMode,label:'Final exams',subtitle:'BCS 3J',preferences:{composition,layoutStyle:'calendar',nameStyle:'full'}},makeGothamTheme(e),measure,{hero});
  assert.equal(scene.examIds.length,schedule.length);assert.equal(scene.layout.mode,'calendar');assert.ok(scene.layout.items.every(i=>i.h===scene.layout.rowHeight));
  for(const item of scene.layout.items){assert.ok(item.blocks.reduce((sum,b)=>sum+b.h,0)<=item.h-39-scene.layout.cellInset+.001);for(const block of item.blocks){assert.equal(block.lines.join(' '),block.label.replace(/\s+/g,' ').trim());if(block.shortened)assert.ok(scene.adjustedNames.some(e=>e.id===block.exam.id&&e.title===block.exam.title));else assert.equal(block.label,block.exam.title);}}
 }
});
