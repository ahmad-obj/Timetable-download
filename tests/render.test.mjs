import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {render,listThemes,registerTheme,svgBlob} from '../src/engine/index.mjs';
import {resolve,plan,wrap,timeLabel,CapacityError} from '../src/engine/layout.mjs';
const raw=JSON.parse(readFileSync(new URL('./bcs-3j.fixture.json',import.meta.url),'utf8')).exams;
const short={CS3004:'Software Design & Analysis',SS1021:'Quran / Religions · SS1021',SS1022:'Quran / Religions · SS1022',EL1005:'DLD Lab',CL2001:'Data Structures Lab'};
const schedule=raw.map(e=>({...e,shortTitle:short[e.code]||e.title}));
// Conservative deterministic metrics for unit tests. Browser tests use real Canvas metrics.
const measure=(s,size)=>[...s].reduce((n,c)=>n+(/[ilI.,: ]/.test(c)?.3:/[MW]/.test(c)?.9:.58)*size,1);
const input=(width=1920,height=1200,extra={})=>({dimensions:{width,height},schedule,label:'Final exams',subtitle:'BCS–3J · Fall 2026',...extra});
test('all representative sizes preserve exact dimensions and eight IDs',async()=>{
 for(const [w,h] of [[1920,1200],[1920,1080],[3440,1440],[2048,1536],[1080,1080],[1080,1920],[1080,2340],[1080,2400],[3840,2160],[1400,1000],[480,1600]]){
  const scene=await render(input(w,h,{deviceMode:h>w?'phone-home':'desktop'}),measure);assert.equal(scene.width,w);assert.equal(scene.height,h);assert.equal(scene.examIds.length,8);assert.equal(new Set(scene.examIds).size,8);assert.ok(scene.svg.includes('SS1021')&&scene.svg.includes('SS1022'));assert.ok(scene.svg.includes('1:30–4:30 PM'));assert.ok(scene.svg.startsWith('<svg'));
 }
});
test('calendar fills weeks and portrait lists prep gaps',async()=>{const a=await render(input(1920,1200,{preferences:{nameStyle:'short'}}),measure),b=await render(input(1080,2340,{deviceMode:'phone-lock',preferences:{nameStyle:'short'}}),measure);assert.equal(a.mode,'calendar');assert.equal(a.layout.items.length,28);assert.equal(b.mode,'agenda');assert.ok(b.layout.items.some(x=>x.free&&x.label==='24 Dec – 29 Dec'));assert.ok(b.layout.body.y>=resolve(input(1080,2340,{deviceMode:'phone-lock'})).H*.23);});
test('invalid dimensions and duplicate IDs rejected',()=>{for(const [w,h] of [[0,1080],[10000,10000],[480,7680],[6000,6000]])assert.throws(()=>resolve(input(w,h)),RangeError);assert.throws(()=>resolve(input(1920,1200,{schedule:[schedule[0],schedule[0]]})),/Duplicate/);});
test('empty and single occurrence render',async()=>{assert.equal((await render(input(1080,1920,{schedule:[]}),measure)).mode,'empty');assert.equal((await render(input(1920,1200,{schedule:[schedule[0]]}),measure)).examIds.length,1);});
test('hide times and prep gaps is honored',async()=>{const s=await render(input(1920,1200,{preferences:{showEmptyDays:false,showTimes:false}}),measure);assert.notEqual(s.mode,'calendar');assert.ok(s.layout.items.every(i=>!i.free));assert.ok(!s.svg.includes('4:00 PM'));});
test('wrap preserves text and time labels preserve noon',()=>{assert.equal(wrap('Long title for design',90,20,700,measure).join(' '),'Long title for design');assert.equal(timeLabel(schedule[1]),'9:00 AM–12:00 PM');});
test('excessive density fails explicitly, not by dropping exams',()=>{const many=Array.from({length:100},(_,i)=>({...schedule[0],id:'dense-'+i}));assert.throws(()=>plan(resolve(input(1080,1080,{schedule:many})),measure),CapacityError);});
test('escaping and deterministic serialization',async()=>{const x=input(1920,1200,{schedule:[{...schedule[0],shortTitle:'<script> & test'}]});const a=await render(x,measure),b=await render(x,measure);assert.equal(a.svg,b.svg);assert.ok(a.svg.includes('&lt;script&gt;'));assert.ok(!a.svg.includes('<script>'));assert.equal(svgBlob(a).type,'image/svg+xml;charset=utf-8');});
test('night variant works',async()=>{const s=await render(input(1080,2340,{deviceMode:'phone-lock',variantId:'night'}),measure);assert.ok(s.svg.includes('#171F30'));assert.equal(s.examIds.length,8);});
test('independent theme registers without editing core and omissions are rejected',async()=>{const manifest={id:'test-theme',name:'Test',version:1,variants:['default'],capabilities:{layouts:['auto'],compositions:['full','schedule-only']}};registerTheme(manifest,async()=>({theme:{...manifest,compose(r,l,k){k.rect(0,0,r.W,r.H,'#FFFFFF');r.exams.forEach((e,i)=>{k.text(e.code,r.area.x,r.area.y+30+i*40,20,'#000000');k.exam(e.id);});}}}));assert.ok(listThemes().some(t=>t.id===manifest.id));assert.equal((await render(input(1920,1200,{themeId:manifest.id}),measure)).examIds.length,8);assert.throws(()=>registerTheme(manifest,async()=>({})));const bad={id:'bad',name:'bad',capabilities:manifest.capabilities};registerTheme(bad,async()=>({theme:{...bad,compose(){}}}));await assert.rejects(render(input(1920,1200,{themeId:'bad'}),measure),/every exam/);});
