import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inkEditions} from '../src/engine/themes/approved/ink-manifests.mjs';
import {makeShrine} from '../src/engine/themes/approved/malevolent-shrine.mjs';
import {makeDeparture} from '../src/engine/themes/approved/crimson-departure.mjs';
import {makeBlade} from '../src/engine/themes/approved/blade-outline.mjs';
import {createScene} from '../src/engine/scene.mjs';
import {placeScene} from '../src/engine/placement.mjs';
import {approvedSpecimens,specimens,specimenPresets,setApprovedAvailability} from '../src/studio/catalog.mjs';
import {listThemes} from '../src/engine/index.mjs';
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url))).exams;
const hero='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/WZkAAAAASUVORK5CYII=';
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
const makers={'malevolent-shrine':makeShrine,'crimson-departure':makeDeparture,'crow-cut':makeDeparture,'ritual-grid':makeDeparture,'blade-outline':makeBlade,'blade-outline-phone':makeBlade};
for(const [i,e] of inkEditions.entries())test(e.id+' all preset/composition/name combinations, lab equality and placement',()=>{
 const theme=makers[e.id](e),specimen=approvedSpecimens.find(s=>s.id===e.id);assert.ok(specimen);
 for(const preset of specimenPresets(specimen))for(const composition of ['full','schedule-only'])for(const nameStyle of ['full','short']){
 const [width,height]=preset.split('x').map(Number),input={schedule,dimensions:{width,height},deviceMode:e.deviceMode,label:'Final exams',subtitle:'BCS 3J',preferences:{composition,nameStyle,layoutStyle:'calendar'}};
 const scene=createScene(input,theme,measure,{hero});assert.deepEqual(new Set(scene.examIds),new Set(schedule.map(x=>x.id)));assert.equal(scene.layout.mode,'calendar');assert.equal(scene.placementLocked,!!e.placementLocked);assert.equal(!!scene.calendarBounds,!e.placementLocked);assert.equal(scene.layout.header===0,composition==='schedule-only');assert.ok(scene.layout.items.every(x=>x.h===scene.layout.rowHeight));
 for(const item of scene.layout.items)for(const block of item.blocks)assert.equal(block.lines.join(' '),block.label.replace(/\s+/g,' ').trim());
 const moved=placeScene(scene,{...scene.editBounds,scale:.8});if(e.placementLocked)assert.equal(moved.svg,scene.svg);assert.deepEqual(moved.examIds,scene.examIds);assert.equal(moved.svg.split('<image ')[1].split('/>')[0],scene.svg.split('<image ')[1].split('/>')[0]);
 const lab=createScene({...input,schedule:[{...schedule[0],kind:'lab'}]},theme,measure,{hero});const theory=createScene({...input,schedule:[{...schedule[0],kind:'theory'}]},theme,measure,{hero});assert.equal(lab.svg,theory.svg);
 }
});
test('ink artworks unlock only their corresponding editions',()=>{try{setApprovedAvailability(new Set(['blade-outline.jpg']));assert.ok(inkEditions.every(e=>listThemes().some(t=>t.id===e.id)));assert.deepEqual(specimens.filter(s=>inkEditions.some(e=>e.id===s.id)).map(s=>s.id),['blade-outline','blade-outline-phone']);}finally{setApprovedAvailability(new Set());}});

test('Crow Cut foreground clips use only empty cells; dense and single-exam schedules remain intact',()=>{const e=inkEditions.find(e=>e.id==='crow-cut');for(const exams of [schedule,schedule.slice(0,1),schedule.map((x,i)=>({...x,date:'2026-12-'+String(14+i).padStart(2,'0')}))]){const scene=createScene({schedule:exams,dimensions:{width:1920,height:1200},preferences:{layoutStyle:'calendar',composition:'full',nameStyle:'short'}},makeDeparture(e),measure,{hero});assert.equal(scene.examIds.length,exams.length);assert.ok(scene.svg.includes('clipPath'));assert.equal(scene.calendarBounds,null);assert.equal(placeScene(scene,{x:0,y:0,scale:.5}),scene);}});
