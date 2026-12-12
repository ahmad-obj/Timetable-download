import {manifest} from './axon-manifest.mjs';
import {drawAxonDate} from './axon-glyphs.mjs';
import {CapacityError,wrap} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F5F2E9',ink:'#243B3B',muted:'#58665D',purple:'#51449A',rule:'#C5C6B8'};
const df=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const mf=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
const date=d=>df.format(new Date(d+'T00:00:00Z')).replace(',',' /').toUpperCase();
const month=d=>mf.format(new Date(d+'T00:00:00Z')).toUpperCase();
const flagged=e=>e.flags?.includes('registration_confirmation')||e.flags?.includes('source_title_inconsistency');
function note(r){const confirm=r.exams.filter(e=>e.flags?.includes('registration_confirmation')).map(e=>e.code),verify=r.exams.filter(e=>e.flags?.includes('source_title_inconsistency')).map(e=>e.code);return [confirm.length?[...new Set(confirm)].join(' / ')+': confirm registration':null,verify.length?'verify '+[...new Set(verify)].join(' / ')+' title':null].filter(Boolean).join('; ');}
function fit(e,r,m,w,h,preferred){
 const requested=displayName(e,r.preferences.nameStyle);
 // Compact mode can use the established short alternative label for flagged titles.
 let label=r.preferences.nameStyle==='compact'&&flagged(e)?displayName(e,'short'):requested;
 if(flagged(e)&&!label.includes(e.code))label+=' · '+e.code;
 const time=e.start+'–'+e.end;
 for(let size=preferred;size>=16;size--){
  const lines=wrap(label,w,size,700,m);if(!lines?.length)continue;
  const timeSize=Math.max(13,Math.min(19,Math.floor(size*.83)));
  const times=r.preferences.showTimes?wrap(time,w,timeSize,400,m):[];
  if(!times)continue;
  const bh=lines.length*size*1.20+times.length*timeSize*1.25+7;
  if(bh<=h)return {exam:e,lines,times,size,timeSize,h:bh,label,shortened:r.preferences.nameStyle==='compact'&&flagged(e)&&displayName(e,'short')!==requested};
 }
 return null;
}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',header=full?90:0,margin=r.axonFrame?0:Math.min(22,a.w*.018),body={x:a.x+margin,y:a.y+header,w:a.w-margin*2,h:a.h-header},days=r.days.filter(d=>d.exams.length),n=days.length,footer=note(r)?25:0;
 if(!n)return {mode:'empty',header,footer,body,items:[],size:24};
 if(body.w<260||body.h<150)throw new CapacityError();
 // The approved seven-day composition is 4+3. More/fewer dates use balanced rows.
 const ideal=Math.min(n,Math.max(1,Math.round(Math.sqrt(n*body.w/body.h*1.08))));
 const preferred=n===7&&body.w/body.h>=1.3?4:ideal;
 const candidates=[...new Set([preferred,...Array.from({length:Math.min(n,8)},(_,i)=>i+1).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred))])];
 for(const cols of candidates){
  const rows=Math.ceil(n/cols),gapX=Math.min(38,body.w*.023),gapY=rows>1?28:0,w=(body.w-gapX*(cols-1))/cols,h=(body.h-footer-gapY*(rows-1))/rows;
  if(w<150||h<105)continue;
  const counts=Array.from({length:rows},(_,j)=>Math.floor(n/rows)+(j<n%rows?1:0)),items=[];let at=0,ok=true;
  // Preserve common art size across rows, reclaim decorative height before dropping text size.
  for(const artFraction of [.56,.46,.35,.24]){
   at=0;items.length=0;ok=true;
   const artH=Math.min(204,h*artFraction),top=Math.min(22,h*.07),dateSize=16,dateY=top+artH+24,contentY=dateY+15,available=h-contentY-4;
   if(artH<28||available<30)continue;
   for(let row=0;row<rows&&ok;row++)for(let col=0;col<counts[row];col++){
    const day=days[at],count=day.exams.length,budget=available/count;
    const blocks=day.exams.map(e=>fit(e,r,m,w-16,budget,count>1?21:23));
    if(blocks.some(b=>!b)||m(date(day.date),dateSize,700)>w-12){ok=false;break;}
    const x=body.x+(body.w-counts[row]*w-(counts[row]-1)*gapX)/2+col*(w+gapX),y=body.y+row*(h+gapY);
    items.push({day,blocks,x,y,w,h,row,index:at++,artH,artTop:top,dateY,contentY,dateSize});
   }
   if(ok&&items.length===n)return {mode:'date-modules',header,footer,body,items:items.slice(),rowHeight:h,columns:cols,rows,gapY,size:23};
  }
 }
 throw new CapacityError();
}
function line(k,m,v,x,y,w,size,ink,weight=400,align='left'){
 if(!v)return;while(size>12&&m(v,size,weight)>w)size--;
 const width=m(v,size,weight);if(width>w)throw new CapacityError();
 const tx=align==='center'?x+(w-width)/2:align==='right'?x+w-width:x;k.text(v,tx,y,size,ink,weight,w);
}
export const theme={...manifest,plan:nativePlan,
 // Studio has a separate coordinate system; this is the same planner, not a generic grid.
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};
  if(body.w<180||body.h<100)throw new CapacityError();
  const area={x:body.x,y:80,w:body.w,h:body.h+heading+42};
  const l=nativePlan({...r,axonFrame:true,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);
  // Studio crop uses the exact native body dimensions.
  r.area=area;r.W=Math.max(r.W,area.x+area.w+48);r.H=Math.max(r.H,area.y+area.h+48);return l;
 },
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){
   line(k,m,r.label,b.x,a.y+45,b.w*.65,44,P.ink,700);
   if(r.subtitle)line(k,m,r.subtitle.toUpperCase(),b.x,a.y+67,b.w*.65,15,P.muted,700);
   if(r.exams.length){const first=month(r.exams[0].date),last=month(r.exams.at(-1).date);line(k,m,first===last?first:first+' / '+last,b.x+b.w*.65,a.y+45,b.w*.35,20,P.purple,700,'right');}
   k.rect(b.x,a.y+78,b.w,1,P.rule);
  }
  k.calendar(()=>{
   if(!l.items.length){line(k,m,'Select your examinations',b.x,b.y+42,b.w,26,P.ink,700,'center');return;}
   for(const row of [...new Set(l.items.map(i=>i.row))].slice(1)){
    const item=l.items.find(i=>i.row===row);k.rect(b.x,item.y-l.gapY/2,b.w,1,P.rule);
   }
   for(const i of l.items){
    drawAxonDate(k,i.day.date.slice(-2),i.index,i.x+12,i.y+i.artTop,i.w-24,i.artH);
    line(k,m,date(i.day.date),i.x+6,i.y+i.dateY,i.w-12,i.dateSize,P.purple,700,'center');
    let y=i.y+i.contentY;
    for(const block of i.blocks){
     for(const s of block.lines){y+=block.size;line(k,m,s,i.x+8,y,i.w-16,block.size,P.ink,700,'center');y+=block.size*.20;}
     for(const s of block.times){y+=block.timeSize;line(k,m,s,i.x+8,y,i.w-16,block.timeSize,P.muted,400,'center');y+=block.timeSize*.25;}
     y+=7;k.exam(block.exam.id);
    }
   }
   if(l.footer)line(k,m,note(r),b.x,b.y+b.h-7,b.w,14,P.muted,400,'right');
  });
 }
};
