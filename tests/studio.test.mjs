import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateDataset,selectedExams,chooseCohort,canConfirm,forRender,saveSetup,restoreSetup} from '../src/studio/state.mjs';
import {activeCollections,specimens,collections,presets} from '../src/studio/catalog.mjs';
const data=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url),'utf8'));
test('validate fixture and reject duplicates and malformed cohorts',()=>{assert.equal(validateDataset(data).exams.length,8);assert.throws(()=>validateDataset({...data,exams:[data.exams[0],data.exams[0]]}));assert.throws(()=>validateDataset({...data,exams:[{...data.exams[0],cohorts:[null]}]}));});
test('selection confirms only recommended slots until explicitly selected',()=>{const d={dataset:data,manual:[],ids:new Set()};chooseCohort(d,{program:'BS(CS)',batch:2025,section:'J'});assert.equal(selectedExams(d).length,6);d.ids.add('fsc-b37');d.ids.add('fsc-d37');assert.equal(selectedExams(d).length,8);assert.ok(canConfirm(d));assert.equal(forRender(selectedExams(d)).length,8);});
test('empty and overlapping schedules cannot be confirmed',()=>{const d={dataset:data,manual:[],ids:new Set()};assert.equal(canConfirm(d),false);d.ids.add(data.exams[0].id);const duplicate={...data.exams[0],id:'manual-test'};d.manual.push(duplicate);d.ids.add(duplicate.id);assert.equal(canConfirm(d),false);});
test('catalogue exposes populated collections only and valid presets',()=>{assert.equal(activeCollections().length,1);assert.ok(specimens.every(s=>s.collectionIds.every(id=>collections.some(c=>c.id===id))));assert.ok(presets['phone-lock'].includes('1080x2340'));});

test('confirmed setup is restored only with matching available dataset',()=>{const storage=new Map();const api={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};const d={dataset:data,source:'example',manual:[],ids:new Set(),repeatChoice:'no',label:'BCS-3J'};chooseCohort(d,{program:'BS(CS)',batch:2025,section:'J'});saveSetup(api,d);assert.equal(restoreSetup(api,{example:data}).exams.length,6);assert.equal(restoreSetup(api,{}),null);assert.equal(restoreSetup(api,{example:{...data,manifest:{...data.manifest,id:'changed'}}}),null);});
