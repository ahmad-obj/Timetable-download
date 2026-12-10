import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScene} from '../src/engine/scene.mjs';
import {theme} from '../src/engine/themes/crimson.mjs';
import {rasterDataUri,assertRasterUri} from '../src/engine/artwork.mjs';
import {specimens,crimsonPrototype,assertDeviceDimensions} from '../src/studio/catalog.mjs';
const schedule=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url))).exams;
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
// Real one-pixel PNG solely for renderer testing; not visual artwork.
const hero='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/WZkAAAAASUVORK5CYII=';
const input=(composition='full',width=1920,height=1200)=>({schedule,dimensions:{width,height},deviceMode:'desktop',label:'Final exams',subtitle:'BCS 3J',preferences:{composition,layoutStyle:'calendar',nameStyle:'short'}});
test('raster validation rejects external or active markup',()=>{assert.equal(assertRasterUri(hero),hero);assert.throws(()=>assertRasterUri('https://example.com/a.jpg'));assert.throws(()=>assertRasterUri('data:image/svg+xml;base64,abcd'));assert.throws(()=>rasterDataUri(new Uint8Array([1,2,3]),'image/jpeg'));assert.equal(rasterDataUri(Uint8Array.from(atob(hero.split(',')[1]),c=>c.charCodeAt(0)),'image/png'),hero);});
test('Crimson prototype remains private and desktop-specific',()=>{assert.ok(!specimens.some(s=>s.id===crimsonPrototype.id));assert.throws(()=>assertDeviceDimensions(crimsonPrototype,{width:1080,height:2340}));});
test('Crimson preserves exam IDs, uniform weeks and heading mode across desktop presets',()=>{for(const size of crimsonPrototype.presets){const [w,h]=size.split('x').map(Number);for(const mode of ['full','schedule-only']){const s=createScene(input(mode,w,h),theme,measure,{hero});assert.equal(s.examIds.length,8);assert.equal(s.mode,'calendar');assert.ok(s.layout.items.every(i=>i.h===s.layout.rowHeight));assert.ok(s.svg.includes(hero));assert.ok(s.svg.includes('xMaxYMid slice'));assert.equal(s.svg.includes('>Final exams</text>'),mode==='full');assert.equal(s.layout.header===0,mode==='schedule-only');}}});
test('missing artwork never silently exports a replacement',()=>{assert.throws(()=>createScene(input(),theme,measure),/not installed/);});
