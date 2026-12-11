import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateDataset,selectedExams,chooseCohort,canConfirm,forRender,saveSetup,restoreSetup} from '../src/studio/state.mjs';
import {activeCollections,specimens,collections,presets} from '../src/studio/catalog.mjs';
const data=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url),'utf8'));
test('validate fixture and reject duplicates and malformed cohorts',()=>{assert.equal(validateDataset(data).exams.length,8);assert.throws(()=>validateDataset({...data,exams:[data.exams[0],data.exams[0]]}));assert.throws(()=>validateDataset({...data,exams:[{...data.exams[0],cohorts:[null]}]}));});
test('all offered slots default selected; unticking remains possible',()=>{const d={dataset:data,manual:[],ids:new Set()};chooseCohort(d,{program:'BS(CS)',batch:2025,section:'J'});assert.equal(selectedExams(d).length,8);assert.ok(canConfirm(d));d.ids.delete('fsc-b37');assert.equal(selectedExams(d).length,7);assert.equal(forRender(selectedExams(d)).length,7);});
test('empty and overlapping schedules cannot be confirmed',()=>{const d={dataset:data,manual:[],ids:new Set()};assert.equal(canConfirm(d),false);d.ids.add(data.exams[0].id);const duplicate={...data.exams[0],id:'manual-test'};d.manual.push(duplicate);d.ids.add(duplicate.id);assert.equal(canConfirm(d),false);});
test('catalogue exposes populated collections only and valid presets',()=>{assert.deepEqual(activeCollections().map(c=>c.id),['essentials','abstract','editorial']);assert.ok(specimens.every(s=>s.collectionIds.every(id=>collections.some(c=>c.id===id))));assert.ok(presets['phone-lock'].includes('1080x2340'));});

test('confirmed setup is restored only with matching available dataset',()=>{const storage=new Map();const api={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};const d={dataset:data,source:'campus',manual:[],ids:new Set(),repeatChoice:'no',label:'BCS-3J'};chooseCohort(d,{program:'BS(CS)',batch:2025,section:'J'});saveSetup(api,d);assert.equal(restoreSetup(api,{campus:data}).exams.length,8);assert.equal(restoreSetup(api,{}),null);assert.equal(restoreSetup(api,{campus:{...data,manifest:{...data.manifest,id:'changed'}}}),null);});

import {searchExamMatches,searchExams} from '../src/domain/schedule/index.mjs';
const full=JSON.parse(readFileSync(new URL('../src/data/islamabad-fall-2026.json',import.meta.url),'utf8'));
test('official built-in dataset has all 349 occurrences and expected source checksum',()=>{assert.equal(validateDataset(full).exams.length,349);assert.equal(full.manifest.sourceSha256,'99f79d2e32bfce9c3ed32fab4ea2f54daccb718868712622926f236ce60160ff');});
test('OOP aliases include actual distinct theory and lab sittings',()=>{const ids=searchExams(full.exams,'OOP').map(e=>e.id);for(const id of ['fse-d27','fsc-d55','fsc-d114'])assert.ok(ids.includes(id),id);});
test('Discrete, DM, and course code return both source sittings',()=>{for(const q of ['discrete','DM','CS1005','CS 1005']){const ids=searchExams(full.exams,q).map(e=>e.id);assert.ok(ids.includes('fse-d41'));assert.ok(ids.includes('fsc-d105'));}});
test('typos return suggestions separately, not fabricated exact results',()=>{const r=searchExamMatches(full.exams,'discreet');assert.equal(r.matches.length,0);assert.ok(r.suggestions.some(e=>e.code==='CS1005'));assert.deepEqual(searchExamMatches(full.exams,'zzzzzzzzzz'),{matches:[],suggestions:[]});});
test('phone lock screen is the only phone preset',()=>{assert.deepEqual(Object.keys(presets).filter(k=>k.startsWith('phone')),['phone-lock']);});

test('incomplete profiles do not select broad matches, and saved unticks stay unticked',()=>{
 const d={dataset:full,source:'campus',manual:[],ids:new Set(),repeatChoice:'no',label:'BCS-3J'};
 chooseCohort(d,{program:'BS(CS)',batch:2025});assert.equal(d.ids.size,0);
 chooseCohort(d,{program:'BS(CS)',batch:2025,section:'J'});assert.ok(d.ids.has('fsc-b37'));assert.ok(d.ids.has('fsc-d37'));d.ids.delete('fsc-b37');
 const storage=new Map(),api={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};saveSetup(api,d);assert.ok(!restoreSetup(api,{campus:full}).ids.has('fsc-b37'));
});
