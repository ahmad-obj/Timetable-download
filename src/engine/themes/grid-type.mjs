import {manifest} from './grid-type-manifest.mjs';
import {modularGlyphs,drawModular} from './grid-type-glyphs.mjs';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={stock:'#D0D2CE',paper:'#E7E8E1',ink:'#202421',muted:'#535B54',faint:'#68716A',rule:'#A0A69F',white:'#F4F3ED',accent:'#C9A744'};
const WEEK=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const monthFmt=new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'});
const monthYearFmt=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
const date=d=>new Date(d+'T00:00:00Z'),month=d=>monthFmt.format(date(d)).toUpperCase(),meta=d=>monthYearFmt.format(date(d)).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,preferred,rescue){
 const requested=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),marks=(flag(e)?' *':'')+(warn(e)?' †':'');
 const labels=rescue?[requested,short,...(e.code&&e.code!=='MANUAL'?[e.code]:[])]:[r.preferences.nameStyle==='compact'&&flag(e)?short:requested];
 for(const v of [...new Set(labels)]){
  const clean=r.preferences.nameStyle==='compact'?v.replace(/\s+-\s+(lab)\b/gi,' $1'):v;
  const label=clean+(flag(e)&&!v.includes(e.code)?' · '+e.code:'')+marks;
  const z=fitExamBlock(e,w,h,preferred,r,m,{label,floors:rescue?{title:12,time:10}:{title:16,time:13},spacing:4});if(z)return {...z,shortened:v!==requested};
 }
 return null;
}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',weeks=r.days.length/7,footer=note(r)?30:0,weekhead=31;
 if(!r.exams.length)return {mode:'empty',header:full?120:0,footer:0,body:{...a},items:[]};
 const cw=a.w/7,pad=Math.min(13,cw*.065);
 if(cw<86||weeks<1)throw new CapacityError();
 for(const rescue of [false,true])for(const header of full?[Math.min(182,a.h*.22),Math.min(135,a.h*.16),94]:[0]){
  const body={x:a.x,y:a.y+header,w:a.w,h:a.h-header},rh=(body.h-weekhead-footer)/weeks;
  if(rh<75)continue;
  for(const numeralH of [Math.min(37,rh*.23),Math.min(29,rh*.19),20]){
   const dateH=numeralH+14,budget=rh-dateH-8;if(budget<25)continue;
   const items=[];let ok=true;
   for(const [i,day] of r.days.entries()){
    const x=body.x+(i%7)*cw,y=body.y+weekhead+Math.floor(i/7)*rh;
    const active=day.exams.length>0;
    const glyph=modularGlyphs(day.date.slice(-2),cw-pad*2-3,active?numeralH:Math.min(numeralH,day.outsideExamRange?20:27));
    const tagW=active?glyph.width+10:glyph.width;
    const mw=cw-pad*2-tagW-8,ms=m(meta(day.date),12,700)<=mw?12:10;
    if(m(meta(day.date),ms,700)>mw){ok=false;break;}
    const blocks=day.exams.map(e=>fit(e,r,m,cw-pad*2,budget/day.exams.length,day.exams.length>1?18:24,rescue));
    if(blocks.some(b=>!b)){ok=false;break;}
    items.push({day,x,y,w:cw,h:rh,blocks,hiddenDay:!r.preferences.showEmptyDays&&!active,glyph,tagW,ms,active,pad,dateH,numeralH});
   }
   if(ok)return {mode:'calendar',header,footer,body,items,columns:7,rowHeight:rh,columnGap:0,cellInset:pad,weekhead};
  }
 }
 throw new CapacityError();
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left',floor=10){
 if(!v)return;while(size>floor&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();
 k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);
}
export const theme={...manifest,outlinedText:true,dateOutline:true,includeBodyHeight:true,accentPaint:P.accent,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<602||body.h<140)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);
 r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.stock);
  if(l.header){
   const y=a.y,h=l.header;
   if(r.exams.length){
    const first=r.exams[0].date,last=r.exams.at(-1).date,heading=first.slice(0,7)===last.slice(0,7)?month(first):month(first)+' / '+month(last);
    const g=modularGlyphs(heading,a.w*.68,h-30);
    drawModular(k,g,a.x,y+(h-14-g.height)/2,P.ink,meta(first)+' — '+meta(last));
    const x=a.x+a.w*.72,w=a.w*.28;
    text(k,m,r.label,x,y+29,w,29,P.ink,700,'right');
    if(r.subtitle)text(k,m,r.subtitle,x,y+55,w,17,P.ink,400,'right');
    if(h>=110){const range=meta(first)===meta(last)?meta(first):meta(first)+' — '+meta(last);text(k,m,range,x,y+h-22,w,17,P.muted,700,'right');}
   }else text(k,m,r.label,a.x,a.y+34,a.w,34,P.ink,700);
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+l.header+44,b.w,26,P.ink,700);return;}
   const cw=l.items[0].w,pad=l.cellInset,gridBottom=b.y+b.h-l.footer;
   k.rect(b.x,b.y,b.w,l.weekhead,P.ink);
   WEEK.forEach((d,i)=>text(k,m,d,b.x+i*cw+pad,b.y+21,cw-pad*2,16,P.white,700));
   for(const item of l.items){
    const {day,x,y,w,h,blocks,active,glyph,tagW,ms,dateH,numeralH}=item;if(item.hiddenDay)continue;
    // A continuous ruled stock, with a restrained solid date marker on exam days.
    if(active)k.rect(x,y,w,h,P.paper);
    const gx=x+pad+(active?5:0),gy=y+7+(numeralH-glyph.height)/2;
    if(active)k.rect(x+pad,y+4,tagW,numeralH+6,P.accent);
    drawModular(k,glyph,gx,gy,active?P.ink:day.outsideExamRange?P.faint:P.muted,day.date);
    text(k,m,meta(day.date),x+pad+tagW+8,y+7+numeralH*.72,w-pad*2-tagW-8,ms,active?P.ink:day.outsideExamRange?P.faint:P.muted,700);
    let yy=y+dateH;
    for(const z of blocks){for(const v of z.lines){yy+=z.size;k.text(v,x+pad,yy,z.size,P.ink,700,w-pad*2);yy+=z.size*.23;}
     for(const v of z.times){yy+=z.timeSize;k.text(v,x+pad,yy,z.timeSize,P.muted,400,w-pad*2);yy+=z.timeSize*.25;}
     yy+=4;k.exam(z.exam.id);
    }
   }
   // Horizontal rules express week rhythm; fine column rules are secondary.
   for(let i=0;i<=7;i++)k.rect(b.x+i*cw-(i===7?.7:0),b.y+l.weekhead,.7,gridBottom-b.y-l.weekhead,P.rule);
   for(let i=0;i<=l.items.length/7;i++)k.rect(b.x,b.y+l.weekhead+i*l.rowHeight-(i===l.items.length/7?1.4:0),b.w,1.4,P.ink);
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,13,P.muted,400,'right');
  });
 }
};
