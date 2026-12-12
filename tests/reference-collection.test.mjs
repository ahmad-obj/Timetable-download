import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {render,listThemes} from '../src/engine/index.mjs';
import {renderOverlay,studioStyles} from '../src/engine/custom-wallpaper.mjs';
import {specimensFor,specimenPresets,assertDeviceDimensions,setApprovedAvailability,setGothamAvailability} from '../src/studio/catalog.mjs';
import {assertUniformRows} from '../src/engine/layout.mjs';
import {createGalleryCache} from '../src/studio/gallery-cache.mjs';
const ids=['axon','playbill','negative-days','monument','type-specimen','grid-type','number-field','broken-grid','time-fold','ink-register','blueprint-of-time','interval'];
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url),'utf8')).exams;
const measure=(s,z)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*z,1);
test('bounded LRU survives 12+ gallery entries; context change invalidates and stale artwork is not retained',()=>{
 const c=createGalleryCache({maxEntries:20,maxBytes:2000});c.setContext('a');for(let i=0;i<17;i++)c.set(String(i),'abc');assert.equal(c.size,17);assert.equal(c.get('0'),'abc');c.set('17','x'.repeat(980));assert.ok(c.bytes<=2000);assert.equal(c.get('17').length,980);c.set('oversize','x'.repeat(1001));assert.equal(c.get('oversize'),undefined);c.setContext('a');assert.ok(c.size);c.setContext('b');assert.equal(c.size,0);assert.equal(c.bytes,0);
});
test('all 12 survive asset refresh and have matching registry, Studio style, layout and desktop presets',()=>{
 setApprovedAvailability([]);setGothamAvailability([]);const desktop=specimensFor('desktop'),styles=studioStyles();for(const id of ids){const s=desktop.find(s=>s.id===id),m=listThemes().find(t=>t.id===id);assert.ok(s&&m,id);assert.equal(desktop.filter(s=>s.id===id).length,1);assert.ok(styles.some(t=>t.themeId===id&&t.layout===s.layoutStyle));assert.ok(m.capabilities.layouts.includes(s.layoutStyle));assert.equal(s.preparationDays!==false,m.preparationDays!==false);for(const p of specimenPresets(s)){const [width,height]=p.split('x').map(Number);assertDeviceDimensions(s,{width,height});}assert.ok(!specimensFor('phone-lock').some(s=>s.id===id));}
});
for(const id of ids)test('collection release contract: '+id,async()=>{
 const s=specimensFor('desktop').find(s=>s.id===id),expected=new Set(schedule.map(e=>e.id));
 for(const dimensions of [{width:960,height:600},{width:1920,height:1080}])for(const composition of ['full','schedule-only'])for(const nameStyle of ['compact','short','full']){
 const scene=await render({themeId:id,schedule,dimensions,deviceMode:'desktop',label:'Final exams',subtitle:'BSCS–3J',preferences:{layoutStyle:s.layoutStyle,composition,nameStyle}},measure);
 assert.deepEqual(new Set(scene.examIds),expected);assert.equal(scene.examIds.length,schedule.length);assert.equal(scene.mode,s.layoutStyle);assertUniformRows(scene.layout);assert.equal(scene.layout.header===0,composition==='schedule-only');assert.ok(scene.calendarBounds);
 }
 for(const nameStyle of ['short','compact','full']){const o=await renderOverlay({styleKey:id+':default',schedule,frame:{width:1300,height:740},heading:true,nameStyle},measure);assert.deepEqual(new Set(o.examIds),expected);assert.equal(o.w,1300);assert.equal(o.h,740);}
});
