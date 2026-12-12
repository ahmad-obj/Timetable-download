import {manifest} from './interval-manifest.mjs';
import {CapacityError,fitExamBlock,timeLabel} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F2EFE4',red:'#242420',ink:'#242420',muted:'#595951',rule:'#B7B4AA',edge:'#F2EFE4'};
const df=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}),wf=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const month=d=>df.format(new Date(d+'T00:00:00Z')).toUpperCase(),week=d=>wf.format(new Date(d+'T00:00:00Z')).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,rescue,stacked){
 const requested=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),preferred=r.preferences.nameStyle==='compact'&&flag(e)?short:requested;
 for(const v of [...new Set(rescue?[preferred,short,...(e.code&&e.code!=='MANUAL'?[e.code]:[])]:[preferred])]){
  const clean=r.preferences.nameStyle==='compact'?v.replace(/\s+-\s+(lab)\b/gi,' $1'):v;
  const label=clean+(flag(e)&&!v.includes(e.code)?' · '+e.code:'')+(flag(e)?' *':'')+(warn(e)?' †':'');
  const z=fitExamBlock(e,w,h,27,{...r,preferences:{...r.preferences,showTimes:stacked&&r.preferences.showTimes}},m,{label,floors:{title:16,time:12},spacing:5});
  if(z)return {...z,shortened:v!==requested};
 }
 return null;
}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',art=full&&r.exams.length>0,split=art?Math.round(a.w*.405):0,gap=art?48:0,header=full?122:0;
 const body={x:a.x,y:a.y+header,w:a.w-split-gap,h:a.h-header},footer=note(r)?33:0,n=r.exams.length;
 if(!n)return {mode:'empty',header,footer:0,body,items:[],art:false,split:0};
 if(body.w<280||body.h<120)throw new CapacityError();
 const stacked=body.w<735,rail=Math.min(139,Math.max(85,body.w*.18)),timeW=!stacked&&r.preferences.showTimes?Math.min(190,body.w*.235):0,pad=10;
 const subjectW=body.w-rail-timeW-pad*2;
 if(subjectW<125)throw new CapacityError();
 const rh=Math.min(145,(body.h-footer)/n),items=[];
 if(rh<43)throw new CapacityError();
 const dateSize=Math.min(33,Math.floor(rh*.41)),metaSize=Math.min(12,Math.floor(rh*.23));
 const timeSize=Math.min(18,Math.floor(rh*.30));
 const offset=n<4?(body.h-footer-rh*n)/2:0;
 for(const [i,e] of r.exams.entries()){
  const blocks=[fit(e,r,m,subjectW,rh-12,false,stacked)??fit(e,r,m,subjectW,rh-12,true,stacked)];
  if(!blocks[0]||m(month(e.date),metaSize,700)>rail-12||(!stacked&&r.preferences.showTimes&&m(timeLabel(e),timeSize,400)>timeW-4))throw new CapacityError();
  if(!stacked&&r.preferences.showTimes)blocks[0].times=[timeLabel(e)];
  items.push({x:body.x,y:body.y+offset+i*rh,w:body.w,h:rh,day:{date:e.date,exams:[e]},blocks,rail,timeW,subjectW,stacked,dateSize,metaSize,timeSize});
 }
 return {mode:'agenda',header,footer,body,items,art,split,gap,rowHeight:rh,columns:1};
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left',floor=10){if(!v)return;while(size>floor&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);}
export const theme={...manifest,includeBodyHeight:true,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<280||body.h<140)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.art){
   // Nonconcentric masses, deliberately cropped at the outer page edge.
   // The reserved right-hand zone is never shared with exam information.
   const x=b.x+b.w+l.gap, w=r.W-x, h=r.H;
   const rad=Math.min(w*.63,h*.40),cx=x+w*.76,cy=h*.11;
   const d='M '+x+' 0 H '+r.W+' V '+h+' H '+x+' Z';
   k.clip(d,()=>{
    k.circle(cx,cy,rad,P.ink);
    k.circle(x+w*.32,h*.70,rad*.56,P.ink);
    k.circle(x+w*.80,h*.88,rad*.22,P.ink);
   });
  }
  if(l.header){
   text(k,m,r.label,b.x,a.y+60,b.w,54,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,b.x,a.y+91,b.w,17,P.muted,700);
   if(r.exams.length){const first=month(r.exams[0].date),last=month(r.exams.at(-1).date);text(k,m,first===last?first:first+' — '+last,b.x,a.y+114,b.w,15,P.muted,400);}
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+38,b.w,26,P.ink,700);return;}
   for(const i of l.items){
    const {x,y,w,h,rail,timeW,subjectW,stacked,dateSize,metaSize,timeSize,blocks}=i,z=blocks[0],e=z.exam;
    if(i===l.items[0])k.rect(x,y,w,2,P.ink);else k.rect(x,y,w,.65,P.rule);
    text(k,m,e.date.slice(-2),x,y+dateSize+4,rail-12,dateSize,P.red,700);
    const meta=month(e.date);
    text(k,m,meta,x,y+dateSize+metaSize+14,rail-12,metaSize,P.muted,700);
    let yy=y+Math.max(5,(h-z.h)/2),sx=x+rail;
    for(const v of z.lines){yy+=z.size;k.text(v,sx,yy,z.size,P.ink,700,subjectW);yy+=z.size*.23;}
    for(const v of stacked?z.times:[]){yy+=z.timeSize;k.text(v,sx,yy,z.timeSize,P.muted,400,subjectW);yy+=z.timeSize*.25;}
    if(!stacked&&r.preferences.showTimes)text(k,m,timeLabel(e),x+w-timeW,y+h*.5+timeSize*.35,timeW-3,timeSize,P.muted,400,'right');
    k.exam(e.id);
   }
   const end=l.items.at(-1).y+l.items.at(-1).h;k.rect(b.x,end,b.w,1.5,P.ink);
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,13,P.muted,400,'right');
  });
 }
};
