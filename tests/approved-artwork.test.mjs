import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {approvedEditions} from '../src/engine/themes/approved-manifests.mjs';
import {approvedSpecimens,specimens,specimenPresets,detectApprovedAssets,setApprovedAvailability,setGothamAvailability} from '../src/studio/catalog.mjs';
import {listThemes} from '../src/engine/index.mjs';
import {createScene} from '../src/engine/scene.mjs';
import {placeScene} from '../src/engine/placement.mjs';
import {makeHeavyRain} from '../src/engine/themes/approved/heavy-rain.mjs';
import {makeRedInk} from '../src/engine/themes/approved/red-ink.mjs';
import {makeSketchbook} from '../src/engine/themes/approved/sketchbook.mjs';
import {makeSentinel} from '../src/engine/themes/approved/sentinel.mjs';
const makers=[makeHeavyRain,makeHeavyRain,makeRedInk,makeSketchbook,makeSentinel,makeRedInk,makeSketchbook,makeSentinel];
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url))).exams;
// Synthetic raster is a technical fixture only. Never install it as production artwork.
const hero='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/WZkAAAAASUVORK5CYII=';
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
for(const [idx,e] of approvedEditions.entries())test(e.name+' preserves all exam IDs, whole words, both compositions and fixed rows at all supported presets',()=>{
 const theme=makers[idx](e),s=approvedSpecimens.find(x=>x.id===e.id);
 for(const resolution of specimenPresets(s))for(const composition of ['full','schedule-only'])for(const nameStyle of ['short','full']){
  const [width,height]=resolution.split('x').map(Number),input={schedule,dimensions:{width,height},deviceMode:e.deviceMode,label:'Final exams',subtitle:'BCS 3J',preferences:{composition,nameStyle,layoutStyle:'calendar'}};
  const scene=createScene(input,theme,measure,{hero});
  assert.equal(scene.examIds.length,schedule.length);assert.equal(scene.layout.mode,'calendar');assert.ok(scene.layout.items.every(i=>i.h===scene.layout.rowHeight));assert.equal(scene.svg.includes('>Final exams</text>'),composition==='full');assert.ok(scene.calendarBounds);assert.ok(scene.svg.includes(hero));
  for(const item of scene.layout.items)for(const block of item.blocks)assert.equal(block.lines.join(' '),block.label.replace(/\s+/g,' ').trim());
  const moved=placeScene(scene,{x:scene.editBounds.x,y:scene.editBounds.y,scale:.8});assert.deepEqual(moved.examIds,scene.examIds);assert.equal(moved.svg.split('<image ')[1].split('/>')[0],scene.svg.split('<image ')[1].split('/>')[0]);
  assert.equal(createScene({...input,schedule:[{...schedule[0],kind:'lab'}]},theme,measure,{hero}).svg,createScene({...input,schedule:[{...schedule[0],kind:'theory'}]},theme,measure,{hero}).svg);
 }
});
test('Heavy Rain has two distinct renderers but one approved image',()=>{const [a,b]=approvedEditions;assert.equal(a.asset,b.asset);const input={schedule,dimensions:{width:1920,height:1200},preferences:{layoutStyle:'calendar',composition:'schedule-only',nameStyle:'short'}};const x=createScene(input,makeHeavyRain(a),measure,{hero}),y=createScene(input,makeHeavyRain(b),measure,{hero});assert.notEqual(x.svg,y.svg);assert.ok(y.svg.includes('<path'));assert.ok(!y.svg.includes('examination slots'));});
test('only present approved assets unlock their exact editions, without affecting Gotham availability',async()=>{try{setGothamAvailability(new Set(['knight-signal.jpg']));await detectApprovedAssets(async url=>new Response(null,{status:url.endsWith('heavy-rain.jpg')?200:404,headers:{'content-type':'image/jpeg'}}));assert.deepEqual(specimens.filter(s=>approvedSpecimens.some(a=>a.id===s.id)).map(s=>s.id),['heavy-rain-original','heavy-rain-signature']);assert.ok(specimens.some(s=>s.themeId==='knight-signal'));assert.ok(approvedEditions.every(e=>listThemes().some(t=>t.id===e.id)));await detectApprovedAssets(async()=>new Response(null,{status:200,headers:{'content-type':'text/html'}}));assert.ok(!specimens.some(s=>approvedSpecimens.some(a=>a.id===s.id)));}finally{setApprovedAvailability(new Set());setGothamAvailability(new Set());}});
