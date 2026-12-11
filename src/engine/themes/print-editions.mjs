import {studioOption} from '../studio-appearance.mjs';
import {dateLabel} from '../layout.mjs';
const DAY=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const palettes={brutalism:{bg:'#F4F0E7',ink:'#1B1C19',active:'#F2553C',on:'#1B1C19',rule:'#242522',muted:'#74766E',faint:'#A4A69E'},modernist:{bg:'#F5F3EB',ink:'#202420',active:'#2447C6',on:'#FFFFFF',rule:'#D0D1C7',muted:'#71776D',faint:'#A4AA9F'}};
function text(k,m,v,x,y,size,color,weight,w,min=10){if(!v)return;while(size>min&&m(v,size,weight)>w)size--;if(m(v,size,weight)>w)throw Error('Heading cannot fit');k.text(v,x,y,size,color,weight,w);}
const date=d=>dateLabel(d).toUpperCase();
export function makePrintEdition(manifest){
 const brutal=manifest.base==='brutalism',p=palettes[manifest.base];
 return {...manifest,
 plan(r,measure,defaultPlan){
  if(r.preferences.composition==='schedule-only')return defaultPlan(r,measure);
  // Allocate more headline space, but preserve the engine's fitting and row invariants.
  for(const extra of [64,32,0]){try{const l=defaultPlan({...r,area:{...r.area,y:r.area.y+extra,h:r.area.h-extra}},measure);return {...l,header:l.header+extra};}catch(e){if(extra===0)throw e;}}
 },
 compose(r,l,k,m){const a=r.area,b=l.body,right=a.x+a.w,first=r.exams[0],last=r.exams.at(-1),weeks=l.items.length/7;
  k.rect(0,0,r.W,r.H,p.bg);
  if(l.header){const y=a.y,h=l.header;
   if(brutal){k.rect(a.x,y,a.w,3,p.ink);text(k,m,'FAST–NUCES ISLAMABAD',a.x,y+29,18,p.ink,700,a.w*.45);const sub=r.subtitle||'Exam timetable';const sw=Math.min(a.w*.43,m(sub,18,700));text(k,m,sub,right-sw,y+29,18,p.ink,700,sw);
    text(k,m,'FINALS',a.x,y+h-12,Math.min(138,h*.70),p.ink,700,a.w*.50,24);
    if(first){const x=a.x+a.w*.55,sz=Math.min(43,h*.23);k.rect(x,y+48,13,Math.max(28,h-63),p.active);text(k,m,date(first.date),x+30,y+48+sz,sz,p.ink,700,a.w*.22-32);text(k,m,date(last.date),x+30,y+52+2*sz,sz,p.ink,700,a.w*.22-32);text(k,m,first.date.slice(0,4),a.x+a.w*.79,y+48+sz,24,p.ink,400,a.w*.09);text(k,m,last.date.slice(0,4),a.x+a.w*.79,y+52+2*sz,24,p.ink,400,a.w*.09);const n=String(weeks).padStart(2,'0');text(k,m,n,right-m(n,49,700),y+100,49,p.ink,700,a.w*.1);text(k,m,'WEEKS',right-m('WEEKS',14,700),y+122,14,p.ink,700,a.w*.1);}
   }else{const rad=Math.min(h*.76,a.w*.105),cx=right-rad,cy=y+rad+4;for(const f of [1,.79,.58,.37]){const outer=rad*f,inner=Math.max(0,outer-rad*.095);k.path(`M ${cx-outer} ${cy} A ${outer} ${outer} 0 0 1 ${cx+outer} ${cy} L ${cx+inner} ${cy} A ${inner} ${inner} 0 0 0 ${cx-inner} ${cy} Z`,p.active);}
    text(k,m,'FAST–NUCES ISLAMABAD',a.x,y+22,17,p.ink,700,a.w*.38);text(k,m,r.label,a.x,y+h-28,Math.min(93,h*.53),p.active,700,a.w*.43,24);
    const sx=a.x+a.w*.45,sw=a.w*.32;text(k,m,r.subtitle||'Exam timetable',sx,y+46,30,p.ink,700,sw);if(first)text(k,m,`${date(first.date)} ${first.date.slice(0,4)} – ${date(last.date)} ${last.date.slice(0,4)}`,sx,y+86,18,p.active,700,sw);
   }
  }
  k.calendar(()=>{if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+40,28,p.ink,700,b.w);return;}
   const pad=l.cellInset,gap=l.columnGap,cw=l.items[0].w,rule=studioOption(r,'printRule',brutal?1.4:1,.4,3);
   DAY.forEach((d,i)=>text(k,m,d,b.x+i*(cw+gap)+pad,l.headerY+23,18,p.ink,700,cw-2*pad));
   for(const item of l.items){const {x,y,w,h,day}=item;const col=(day.date?new Date(day.date+'T00:00:00Z').getUTCDay()+6:0)%7;const row=Math.round((y-b.y-38)/(h+gap));const active=day.exams.length>0;
    // Extend cell paint to the midpoint of the engine's gutters, yielding a continuous print grid.
    const left=x-(col?gap/2:0),top=y-(row?gap/2:0),ww=w+(col?gap/2:0)+(col<6?gap/2:0),hh=h+(row?gap/2:0)+(row<weeks-1?gap/2:0);
    if(item.hiddenDay)continue;
    if(active)k.rect(left,top,ww,hh,p.active);
    k.rect(left,top,ww,rule,p.rule);k.rect(left,top,rule,hh,p.rule);if(col===6)k.rect(left+ww-rule,top,rule,hh,p.rule);if(row===weeks-1)k.rect(left,top+hh-rule,ww,rule,p.rule);
    const ink=active?p.on:day.outsideExamRange?p.faint:p.muted;
    const ds=Math.min(35,Math.max(23,pad+24));text(k,m,day.date.slice(-2),x+pad,y+31,ds,ink,brutal?700:400,w-2*pad);
    if(day.date.slice(-2)==='01'||day.date===first?.date){const month=date(day.date).split(' ').at(-1);const mw=m(month,13,700);if(w-2*pad-m(day.date.slice(-2),ds,700)>mw+8)text(k,m,month,x+w-pad-mw,y+23,13,ink,700,mw);}
    const total=item.blocks.reduce((n,z)=>n+z.h,0);let by=y+39;
    for(const [i,block] of item.blocks.entries()){
     if(i)k.rect(x+pad,by-2,w-2*pad,1,p.on,.45);
     let yy=by;for(const t of block.lines){yy+=block.size;k.text(t,x+pad,yy,block.size,ink,700,w-2*pad);yy+=block.size*.23;}
     // A single exam's time is anchored at the bottom, matching the reference layout.
     if(item.blocks.length===1)yy=Math.max(yy,y+h-pad-block.times.length*block.timeSize*1.25);
     for(const t of block.times){yy+=block.timeSize;k.text(t,x+pad,yy,block.timeSize,ink,400,w-2*pad);yy+=block.timeSize*.25;}
     k.exam(block.exam.id);by+=block.h;
    }
   }
  });
  if(l.header){const note=r.exams.some(e=>e.flags.includes('registration_confirmation'))?'Confirm your registered course(s) before the exam.':r.exams.length+' examination slots';text(k,m,note,a.x,a.y+a.h-8,14,p.muted,400,a.w*.7);const legend='EXAM',lw=m(legend,14,700);k.rect(right-lw-24,a.y+a.h-22,15,15,p.active);k.text(legend,right-lw,a.y+a.h-8,14,p.ink,700,lw);}
 }
 };
}
