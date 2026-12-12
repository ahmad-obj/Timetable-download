import {manifest} from './time-fold-manifest.mjs';
import {drawFolds} from './time-fold-art.mjs?v=2';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#EDE6D3',ink:'#28221F',red:'#B73B31',muted:'#68564D',rule:'#B8AA98'};
const mf=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}),wf=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const utc=d=>new Date(d+'T00:00:00Z'),month=d=>mf.format(utc(d)).toUpperCase(),week=d=>wf.format(utc(d)).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,rescue,preferred){
 const req=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),v=r.preferences.nameStyle==='compact'&&flag(e)?short:req;
 for(const name of [...new Set(rescue?[v,short,...(e.code&&e.code!=='MANUAL'?[e.code]:[])]:[v])]){
  const label=(r.preferences.nameStyle==='compact'?name.replace(/\s+-\s+(lab)\b/gi,' $1'):name)+(flag(e)&&!name.includes(e.code)?' · '+e.code:'')+(flag(e)?' *':'')+(warn(e)?' †':'');
  const z=fitExamBlock(e,w,h,preferred,r,m,{label,floors:{title:16,time:13},spacing:5});if(z)return {...z,shortened:name!==req};
 }return null;
}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',days=r.days.filter(d=>d.exams.length),n=days.length,footer=note(r)?31:0;
 if(!n)return {mode:'empty',header:full?80:0,footer:0,body:{...a},items:[]};
 for(const rescue of [false,true])for(const header of full?[Math.min(342,a.h*.38),Math.min(240,a.h*.27),150]:[0]){
  const body={x:a.x,y:a.y+header,w:a.w,h:a.h-header},ideal=Math.max(1,Math.ceil(n/(body.w>=1300?4:body.w>=900?3:2)));
  const choices=[...new Set([ideal,...Array.from({length:Math.min(n,10)},(_,i)=>i+1).sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal))])];
  for(const rows of choices){
   const gapY=rows>1?20:0,rh=(body.h-footer-gapY*(rows-1))/rows;if(rh<96)continue;
   const counts=Array.from({length:rows},(_,j)=>Math.floor(n/rows)+(j<n%rows?1:0));if(counts.some(c=>!c))continue;
   let at=0,ok=true;const items=[];
   for(let row=0;row<rows&&ok;row++){
    const group=days.slice(at,at+counts[row]),weights=group.map(d=>d.exams.length>1?1.43:1),sum=weights.reduce((a,b)=>a+b,0);let x=body.x;
    for(const [col,day] of group.entries()){
     const w=body.w*weights[col]/sum,y=body.y+row*(rh+gapY),pad=18,ds=Math.min(66,Math.floor(rh*.25)),ms=14,contentY=ds+51;
     if(w<175||rh-contentY<30||m(month(day.date),ms,700)>w-pad*2){ok=false;break;}
     const blocks=day.exams.map(e=>fit(e,r,m,w-pad*2,(rh-contentY-7)/day.exams.length,rescue,day.exams.length>1?24:30));
     if(blocks.some(b=>!b)){ok=false;break;}
     items.push({x,y,w,h:rh,day,blocks,row,col,pad,ds,ms,contentY});x+=w;at++;
    }
   }
   if(ok&&at===n)return {mode:'date-modules',header,footer,body,items,rowHeight:rh,rows,gapY};
  }
 }throw new CapacityError();
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left'){if(!v)return;while(size>10&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);}
export const theme={...manifest,includeBodyHeight:true,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<280||body.h<140)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){
   text(k,m,r.label,a.x,a.y+43,a.w*.60,40,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,a.x+a.w*.60,a.y+43,a.w*.40,20,P.ink,700,'right');
   if(l.items.length){const dates=l.items.map(i=>i.day.date);const art=drawFolds(k,dates,{x:a.x,y:a.y+57,w:a.w,h:l.header-69});for(const v of art.labels){const label=v.free+' free day'+(v.free===1?'':'s'),size=13,ww=m(label,size,700);if(ww+16<=v.w&&l.header>=210)text(k,m,label,v.x-ww/2,v.y+size*.32,ww+.01,size,P.muted,700);}}
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+l.header+35,b.w,26,P.ink,700);return;}
   for(const i of l.items){
    const {x,y,w,h,day,blocks,pad,ds,ms,contentY}=i;
    k.rect(x,y,w,2,P.red);if(i.col)k.rect(x,y,1,h,P.rule);
    text(k,m,day.date.slice(-2),x+pad,y+ds+9,w-pad*2,ds,P.red,700);
    text(k,m,week(day.date)+' / '+month(day.date),x+pad,y+ds+39,w-pad*2,ms,P.muted,700);
    let yy=y+contentY;
    for(const z of blocks){
     for(const v of z.lines){yy+=z.size;k.text(v,x+pad,yy,z.size,P.ink,700,w-pad*2);yy+=z.size*.23;}
     for(const v of z.times){yy+=z.timeSize;k.text(v,x+pad,yy,z.timeSize,P.muted,400,w-pad*2);yy+=z.timeSize*.25;}
     yy+=5;k.exam(z.exam.id);
    }
    k.rect(x,y+h-1,w,1,P.rule);
   }
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,13,P.muted,400,'right');
  });
 }
};
