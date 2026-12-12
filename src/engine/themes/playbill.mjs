import {manifest} from './playbill-manifest.mjs';
import {chooseOutline,drawOutline} from './playbill-outlines.mjs';
import {displayName} from '../names.mjs';
import {CapacityError,wrap} from '../layout.mjs';
const P={ink:'#141414',paper:'#F5F0E5',yellow:'#F6DA27'};
const df=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const date=d=>df.format(new Date(d+'T00:00:00Z')).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const code=e=>e.code+(flag(e)?' *':'')+(warn(e)?' †':'');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('   /   ');
function title(e,r){const style=r.preferences.nameStyle;
 const raw=style==='compact'&&flag(e)?displayName(e,'short'):displayName(e,style);
 return (style==='compact'?raw.replace(/\s+and\s+/gi,' & ').replace(/\s+-\s+(lab)\b/gi,' $1'):raw).toUpperCase().trim();
}
function fitDisplay(label,m,w,h,skew){
 const fit=chooseOutline(label,w,h,skew);if(fit&&fit.scale*170>=Math.min(24,h*.42))return {lines:[{label,fit}],size:fit.scale*170};
 // Try a purposeful two-line break on whole words, then use an exact live-text
 // fallback for unsupported characters. Never truncate arbitrary subject names.
 let best=null;const words=label.split(/\s+/);
 for(let i=1;i<words.length;i++){const lines=[words.slice(0,i).join(' '),words.slice(i).join(' ')],lh=(h-3)/2,ff=lines.map(s=>chooseOutline(s,w,lh,skew));if(ff.some(x=>!x))continue;
  const size=Math.min(...ff.map(x=>x.scale*170));if(size>=16&&(!best||size>best.size))best={lines:lines.map((label,j)=>({label,fit:ff[j]})),size};}
 if(best)return best;
 for(let size=Math.min(46,Math.floor(h*.76));size>=16;size--){const lines=wrap(label,w,size,700,m);if(lines?.length&&lines.length*size*1.24<=h)return {lines:lines.map(label=>({label,fit:null})),size};}
 return null;
}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',spine=full?Math.min(194,a.w*.119):0,header=full?1:0,footer=note(r)?33:0;
 const body={x:a.x+spine,y:a.y,w:a.w-spine,h:a.h};
 if(!r.exams.length)return {mode:'empty',header,footer,body,items:[],spine};
 const n=r.exams.length;
 // Single uninterrupted broadside by default; no forced multi-column redesign.
 const h=Math.min(n<4?270:170,(body.h-footer)/n),rail=Math.min(234,Math.max(170,body.w*.158)),w=body.w;
 if(h<49||w-rail<160)throw new CapacityError();
 const rows=[],start=body.y+(n<4?(body.h-footer-h*n)/2:0);
 for(const [i,e] of r.exams.entries()){
  const x=body.x,y=start+i*h,available=w-rail-12,skew=i%2?.13:-.13,subject=title(e,r);
  const ds=Math.min(20,h*.21),ts=Math.min(23,h*.23),cs=Math.min(16,h*.17);
  if(ds<12||ts<12&&r.preferences.showTimes||cs<10||m(date(e.date),ds,700)>rail-8||m(code(e),cs,700)>rail-8||r.preferences.showTimes&&m(e.start+'–'+e.end,ts,400)>rail-8)throw new CapacityError();
  // Exact source alternatives expand alongside their shortened display labels
  // only if there is room. Otherwise the semantic description retains full title.
  let detail=[],detailW=0;
  if(flag(e)&&r.preferences.nameStyle!=='full'&&available>850&&h>=90){
   const parts=e.title.split('/');if(parts.length===2){const sz=Math.min(19,h*.18);const max=Math.max(...parts.map(v=>m(v,sz,400)));if(max<available*.43){detail=parts;detailW=max+24;}}
  }
  const titleW=available-detailW,artH=h-20,display=fitDisplay(subject,m,titleW,artH,skew);
  if(!display)throw new CapacityError();
  const label=displayName(e,r.preferences.nameStyle);
  rows.push({x,y,w,h,rail,day:{date:e.date,exams:[e]},blocks:[{exam:e,lines:[subject],times:r.preferences.showTimes?[e.start+'–'+e.end]:[],label:r.preferences.nameStyle==='compact'&&flag(e)?displayName(e,'short'):label,shortened:r.preferences.nameStyle==='compact'&&flag(e)&&displayName(e,'short')!==label}],subject,display,detail,detailW,titleW,artH,skew,ds,ts,cs});
 }
 return {mode:'broadside',header,footer,body,items:rows,rowHeight:h,spine,columns:1};
}
function text(k,m,v,x,y,w,size,c,bold=400,align='left'){if(!v)return;while(size>10&&m(v,size,bold)>w)size--;const ww=m(v,size,bold);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,bold,w);}
export const theme={...manifest,outlinedText:true,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<260||body.h<150)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.ink);
  if(l.header){
   const sw=l.spine+a.x*.55;k.rect(0,0,sw,r.H,P.yellow);
   const value=r.label.toUpperCase(),len=a.y+a.h-57,th=Math.min(sw*.57,105),fit=chooseOutline(value,len,th,0,0);
   // Rotate the original outline as a unit. A non-Latin custom heading falls back to a safe horizontal label.
   if(fit)drawOutline(k,fit,0,(sw-th)/2,len,th,P.ink,true,value);
   else text(k,m,r.label,a.x,a.y+24,Math.max(30,sw-a.x-4),16,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,a.x,a.y+a.h-8,sw-a.x-8,17,P.ink,700);
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+36,b.w,28,P.paper,700);return;}
   for(const [i,row] of l.items.entries()){
    const {x,y,w,h,rail,day,ds,ts,cs,titleW,artH,display,detail,detailW,skew}=row,e=day.exams[0],fg=i%2?P.paper:P.yellow;
    k.rect(x,y,w,1.5,fg);
    text(k,m,date(e.date),x+3,y+ds+7,rail-8,ds,fg,700);
    if(r.preferences.showTimes)text(k,m,e.start+'–'+e.end,x+3,y+ds+ts+11,rail-8,ts,P.paper);
    text(k,m,code(e),x+3,y+ds+(r.preferences.showTimes?ts+cs+15:cs+12),rail-8,cs,P.paper,700);
    const lh=(artH-(display.lines.length-1)*3)/display.lines.length;
    for(const [j,z] of display.lines.entries()){
     const xx=x+rail,yy=y+10+j*(lh+3);
     if(z.fit)drawOutline(k,z.fit,xx,yy,titleW,lh,fg,false,z.label);
     else text(k,m,z.label,xx,yy+Math.min(lh*.83,display.size+4),titleW,display.size,fg,700);
    }
    if(detail.length){const sz=Math.min(19,h*.18);for(const [j,v] of detail.entries())text(k,m,v,x+w-detailW,y+h*.42+j*(sz+5),detailW-5,sz,P.paper,400,'right');}
    k.exam(e.id);
   }
   const end=l.items.at(-1).y+l.items.at(-1).h;k.rect(b.x,end,b.w,1.5,P.yellow);
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-7,b.w,15,P.paper,400,'right');
  });
 }
};
