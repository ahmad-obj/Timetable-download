import {manifest} from './blueprint-of-time-manifest.mjs';
import {exposure} from './blueprint-art.mjs?v=2';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={blue:'#124A80',paper:'#F4F5E7',light:'#B5D4E5',active:'#235F8B',outside:'#9ABBD2',line:'#6696B6'};
const WEEK=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const df=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
const meta=d=>df.format(new Date(d+'T00:00:00Z')).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,preferred,rescue){
 const req=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),v=r.preferences.nameStyle==='compact'&&flag(e)?short:req;
 for(const name of [...new Set(rescue?[v,short,...(e.code&&e.code!=='MANUAL'?[e.code]:[])]:[v])]){
  const label=(r.preferences.nameStyle==='compact'?name.replace(/\s+-\s+(lab)\b/gi,' $1'):name)+(flag(e)&&!name.includes(e.code)?' · '+e.code:'')+(flag(e)?' *':'')+(warn(e)?' †':'');
  const z=fitExamBlock(e,w,h,preferred,r,m,{label,floors:rescue?{title:12,time:10}:{title:16,time:13},spacing:4});
  if(z)return {...z,shortened:name!==req};
 }return null;
}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',weeks=r.days.length/7,footer=note(r)?30:0,weekhead=35;
 if(!r.exams.length)return {mode:'empty',header:full?80:0,footer:0,body:{...a},items:[],art:false};
 for(const rescue of [false,true])for(const art of full?[true,false]:[false]){
  const side=art?Math.round(a.w*.245):0,gap=art?36:0,header=full?91:0;
  const body={x:a.x+side+gap,y:a.y+header,w:a.w-side-gap,h:a.h-header};
  const cw=body.w/7,pad=Math.min(12,cw*.065),rh=(body.h-weekhead-footer)/weeks;
  if(cw<86||rh<75)continue;
  for(const ds of [Math.min(31,Math.floor(rh*.20)),Math.min(25,Math.floor(rh*.18)),18]){
   const dateH=ds+25,budget=rh-dateH-8;if(budget<25)continue;
   const items=[];let ok=true;
   for(const [i,day] of r.days.entries()){
    const x=body.x+i%7*cw,y=body.y+weekhead+Math.floor(i/7)*rh,active=day.exams.length>0;
    const blocks=day.exams.map(e=>fit(e,r,m,cw-pad*2,budget/day.exams.length,day.exams.length>1?18:23,rescue));
    if(blocks.some(b=>!b)||m(meta(day.date),11,700)>cw-pad*2){ok=false;break;}
    items.push({day,x,y,w:cw,h:rh,blocks,active,hiddenDay:!r.preferences.showEmptyDays&&!active,pad,ds,dateH});
   }
   if(ok)return {mode:'calendar',header,footer,body,items,art,side,gap,columns:7,rowHeight:rh,columnGap:0,cellInset:pad,weekhead};
  }
 }
 throw new CapacityError();
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left',floor=10){
 if(!v)return;while(size>floor&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();
 k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);
}
export const theme={...manifest,includeBodyHeight:true,accentPaint:P.active,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<602||body.h<140)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.blue);
  if(l.art)k.clip('M '+a.x+' '+a.y+' h '+l.side+' v '+a.h+' h -'+l.side+' Z',()=>exposure(k,{x:a.x,y:a.y,w:l.side,h:a.h}));
  if(l.header){
   text(k,m,r.label,b.x,a.y+43,b.w*.64,40,P.paper,700);
   if(r.subtitle)text(k,m,r.subtitle,b.x+b.w*.64,a.y+43,b.w*.36,17,P.light,700,'right');
   if(r.exams.length){const s=meta(r.exams[0].date),e=meta(r.exams.at(-1).date);text(k,m,s===e?s:s+' — '+e,b.x,a.y+72,b.w,18,P.light,400);}
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+l.header+35,b.w,26,P.paper,700);return;}
   const cw=l.items[0].w,pad=l.cellInset,gridBottom=b.y+b.h-l.footer;
   k.rect(b.x,b.y,b.w,1.3,P.paper);
   WEEK.forEach((d,i)=>text(k,m,d,b.x+i*cw+pad,b.y+23,cw-pad*2,15,P.paper,700));
   for(const i of l.items){if(i.hiddenDay)continue;const {day,x,y,w,h,blocks,active,ds,dateH}=i;
    if(active)k.rect(x,y,w,h,P.active);
    const ink=active?P.paper:day.outsideExamRange?P.outside:P.light;
    text(k,m,day.date.slice(-2),x+pad,y+ds+4,w-pad*2,active?ds:Math.min(ds,day.outsideExamRange?20:24),ink,active?700:400);
    text(k,m,meta(day.date),x+pad,y+ds+21,w-pad*2,11,ink,700);
    let yy=y+dateH;
    for(const z of blocks){for(const v of z.lines){yy+=z.size;k.text(v,x+pad,yy,z.size,P.paper,700,w-pad*2);yy+=z.size*.23;}
     for(const v of z.times){yy+=z.timeSize;k.text(v,x+pad,yy,z.timeSize,P.light,400,w-pad*2);yy+=z.timeSize*.25;}
     yy+=4;k.exam(z.exam.id);}
   }
   for(let i=0;i<=7;i++)k.rect(b.x+i*cw-(i===7?.7:0),b.y+l.weekhead,.7,gridBottom-b.y-l.weekhead,P.line);
   for(let i=0;i<=l.items.length/7;i++)k.rect(b.x,b.y+l.weekhead+i*l.rowHeight-(i===l.items.length/7?1:0),b.w,1,P.light);
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,13,P.light,400,'right');
  });
 }
};
