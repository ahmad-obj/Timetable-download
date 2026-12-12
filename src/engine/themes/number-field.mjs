import {manifest} from './number-field-manifest.mjs';
import {fieldRecipe,fieldPaths} from './number-field-art.mjs?v=2';
import {CapacityError,fitExamBlock,timeLabel} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F5F0E6',red:'#D72E24',ink:'#1D1B18',muted:'#625C55',rule:'#C9BFB1',edge:'#F0A69A'};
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
 const a=r.area,full=r.preferences.composition==='full',art=full&&r.exams.length>0,split=art?Math.round(a.w*.435):0,gap=art?40:0,header=full?93:0;
 const body={x:a.x+split+gap,y:a.y+header,w:a.w-split-gap,h:a.h-header},footer=note(r)?33:0,n=r.exams.length;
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
 return {mode:'agenda',header,footer,body,items,art,split,rowHeight:rh,columns:1};
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left',floor=10){if(!v)return;while(size>floor&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);}
export const theme={...manifest,includeBodyHeight:true,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<280||body.h<140)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.art){
   const edge=a.x+l.split,artW=l.split-16;
   k.rect(0,0,edge,r.H,P.red);
   const dates=r.days.filter(d=>d.exams.length).map(d=>d.date),recipe=fieldRecipe(r.exams.length,dates,{x:a.x+4,y:a.y+75,w:artW-12,h:a.h-157}),art=fieldPaths(recipe);
   const countLabel=r.exams.length+' selected examination'+(r.exams.length===1?'':'s');
   text(k,m,'SELECTED EXAMINATIONS',a.x,a.y+25,artW,19,P.paper,700);
   if(art.edge)k.glyphPath(art.edge,P.edge);
   if(art.solid)k.glyphPath(art.solid,P.paper,null,0,countLabel);
   const start=month(dates[0]),end=month(dates.at(-1));text(k,m,start===end?start:start+' — '+end,a.x,a.y+a.h-20,artW,20,P.paper,700);
  }
  if(l.header){
   text(k,m,r.label,b.x,a.y+49,b.w,44,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,b.x,a.y+78,b.w,17,P.muted,700);
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+38,b.w,26,P.ink,700);return;}
   for(const i of l.items){
    const {x,y,w,h,rail,timeW,subjectW,stacked,dateSize,metaSize,timeSize,blocks}=i,z=blocks[0],e=z.exam;
    k.rect(x,y,w,1,P.rule);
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
