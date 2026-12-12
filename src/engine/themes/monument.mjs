import {manifest} from './monument-manifest.mjs';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F5F3ED',ink:'#141414',muted:'#555550',reverse:'#C9C8C3'};
const monthFmt=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const weekdayFmt=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const utc=d=>new Date(d+'T00:00:00Z');
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,size){
 const req=displayName(e,r.preferences.nameStyle),marks=(flag(e)?' *':'')+(warn(e)?' †':'');
 const preferred=r.preferences.nameStyle==='compact'&&flag(e)?displayName(e,'short'):req;
 const label=preferred+(flag(e)&&!preferred.includes(e.code)?' · '+e.code:'')+marks;
 const block=fitExamBlock(e,w,h,size,r,m,{label,floors:{title:16,time:13},spacing:5});
 return block?{...block,shortened:preferred!==req}:null;
}
function groups(days){const out=[];for(const d of days){const key=d.date.slice(0,7);if(out.at(-1)?.key!==key)out.push({key,days:[]});out.at(-1).days.push(d);}return out;}
function nativePlan(r,m){
 const a=r.area,header=r.preferences.composition==='full'?72:0,body={x:a.x,y:a.y+header,w:a.w,h:a.h-header},days=r.days.filter(d=>d.exams.length),months=groups(days),footer=note(r)?35:0;
 if(!days.length)return {mode:'empty',header,footer,body,items:[],panels:[],size:24};
 if(months.length>6||body.w<250||body.h<150)throw new CapacityError();
 const panelHead=58,usable=body.h-footer-panelHead;
 const preferred=Math.max(1,Math.ceil(days.length/(body.w/body.h>=1.25?4:3)));
 const rowChoices=[...new Set([preferred,...Array.from({length:Math.min(10,days.length)},(_,i)=>i+1).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred))])];
 for(const rows of rowChoices){
  const counts=months.map(g=>Math.ceil(g.days.length/rows)),cols=counts.reduce((n,v)=>n+v,0),cw=body.w/cols,rh=usable/rows,pad=Math.min(25,cw*.075);
  if(cw<138||rh<94)continue;
  const panels=[];let pos=body.x;
  for(const [i,g] of months.entries()){panels.push({key:g.key,label:monthFmt.format(utc(g.days[0].date)),x:pos,y:body.y,w:cw*counts[i],h:body.h-footer,cols:counts[i],dark:i%2===0});pos+=cw*counts[i];}
  const widthLimit=(cw-2*pad)/Math.max(...days.map(d=>m(String(Number(d.date.slice(-2))),1,700)));
  const base=Math.floor(Math.min(246,rh*.65,widthLimit));
  for(const scale of [1,.90,.80,.70,.60,.50,.40]){
   const ds=Math.floor(base*scale),items=[];let ok=true;if(ds<42)continue;
   const dateTop=25,dateBaseline=dateTop+ds,contentTop=dateBaseline+13,budget=rh-contentTop-8;if(budget<34)continue;
   for(const [p,g] of months.entries()){
    const panel=panels[p];
    for(const [i,day] of g.days.entries()){
     const x=panel.x+(i%panel.cols)*cw,y=body.y+panelHead+Math.floor(i/panel.cols)*rh;
     const blocks=day.exams.map(e=>fit(e,r,m,cw-2*pad,budget/day.exams.length,day.exams.length>1?22:27));
     if(blocks.some(b=>!b)){ok=false;break;}
     items.push({day,blocks,x,y,w:cw,h:rh,pad,ds,dateTop,dateBaseline,contentTop,panel:p});
    }if(!ok)break;
   }
   if(ok&&items.length===days.length)return {mode:'date-modules',header,footer,body,items,panels,columns:cols,rows,rowHeight:rh,size:ds};
  }
 }
 throw new CapacityError();
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left',floor=12){
 if(!v)return;while(size>floor&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);
}
export const theme={...manifest,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};
  if(body.w<250||body.h<150)throw new CapacityError();
  const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);
  r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;
 },
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){text(k,m,r.label,a.x,a.y+33,a.w*.56,32,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,a.x+a.w*.56,a.y+33,a.w*.44,20,P.ink,700,'right');}
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+35,b.w,28,P.ink,700);return;}
   for(const panel of l.panels){
    // On a single-month composition keep the paper surface light; on multiple
    // months the first sheet is reversed and subsequent sheets alternate.
    const dark=l.panels.length>1&&panel.dark,ink=dark?P.paper:P.ink,pad=Math.min(25,panel.w*.06);
    k.rect(panel.x,panel.y,panel.w,panel.h,dark?P.ink:P.paper);
    text(k,m,panel.label,panel.x+pad,panel.y+38,panel.w-pad*2,31,ink,700);
   }
   for(const item of l.items){
    const {day,x,y,w,pad,ds,dateBaseline,contentTop,blocks}=item,panel=l.panels[item.panel];
    const dark=l.panels.length>1&&panel.dark,ink=dark?P.paper:P.ink,muted=dark?P.reverse:P.muted;
    text(k,m,weekdayFmt.format(utc(day.date)).toUpperCase(),x+pad,y+19,w-2*pad,15,muted,700);
    text(k,m,String(Number(day.date.slice(-2))),x+pad,y+dateBaseline,w-2*pad,ds,ink,700);
    let yy=y+contentTop;
    for(const z of blocks){
     for(const s of z.lines){yy+=z.size;k.text(s,x+pad,yy,z.size,ink,700,w-2*pad);yy+=z.size*.23;}
     for(const s of z.times){yy+=z.timeSize;k.text(s,x+pad,yy,z.timeSize,muted,400,w-2*pad);yy+=z.timeSize*.25;}
     yy+=5;k.exam(z.exam.id);
    }
   }
   if(l.footer){k.rect(b.x,b.y+b.h-l.footer,b.w,l.footer,P.paper);text(k,m,note(r),b.x,b.y+b.h-10,b.w,14,P.muted,400,'right');}
  });
 }
};
