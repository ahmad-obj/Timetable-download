import {groupDays,sortExams,validateExam} from '../domain/schedule/index.mjs';
export const FONT='Arial, Helvetica, sans-serif';
export const LIMITS={min:480,max:7680,pixels:24000000,minRatio:0.3,maxRatio:4};
export class CapacityError extends Error {constructor(){super('This schedule cannot fit legibly. Try a larger aspect ratio, fewer exams, or separate wallpapers.');this.name='CapacityError';}}
export function resolve(input){
  const {width,height}=input.dimensions;
  if(![width,height].every(n=>Number.isInteger(n)&&n>=LIMITS.min&&n<=LIMITS.max)||width*height>LIMITS.pixels||width/height<LIMITS.minRatio||width/height>LIMITS.maxRatio)throw new RangeError('Unsupported wallpaper dimensions');
  if(!Array.isArray(input.schedule)||input.schedule.length>200)throw new RangeError('Expected at most 200 exam occurrences');
  const exams=sortExams(input.schedule.map(validateExam));
  if(exams.some(e=>String(e.title).length>512||String(e.shortTitle??'').length>512))throw new RangeError('Course title too long');
  if(new Set(exams.map(e=>e.id)).size!==exams.length)throw new Error('Duplicate exam IDs');
  const unit=Math.min(width,height)/1000,W=width/unit,H=height/unit;
  const safe={top:0,right:0,bottom:0,left:0,...input.safeArea};
  if(Object.values(safe).some(n=>!Number.isFinite(n)||n<0||n>0.45))throw new RangeError('Safe areas are fractions from 0 to 0.45');
  if(input.deviceMode==='phone-lock'&&input.safeArea?.top==null)safe.top=.23;
  if(input.deviceMode==='phone-lock'&&input.safeArea?.bottom==null)safe.bottom=.08;
  const margin=48,x=W*safe.left+margin,y=H*safe.top+margin,w=W*(1-safe.left-safe.right)-margin*2,h=H*(1-safe.top-safe.bottom)-margin*2;
  if(w<250||h<250)throw new CapacityError();
  return {width,height,W,H,exams,area:{x,y,w,h},days:groupDays(exams),preferences:{showEmptyDays:true,showTimes:true,...input.preferences},label:String(input.label??'Final exams'),subtitle:String(input.subtitle??''),variantId:input.variantId??'default'};
}
export function wrap(value,width,size,weight,measure){
  const words=String(value).trim().split(/\s+/),lines=[];let line='';
  for(const word of words){
    const next=line?line+' '+word:word;
    if(measure(next,size,weight)<=width){line=next;continue;}
    if(line){lines.push(line);line='';}
    for(const char of Array.from(word)){
      if(measure(line+char,size,weight)>width){if(!line)return null;lines.push(line);line=char;}else line+=char;
    }
  }
  if(line)lines.push(line);return lines;
}
const dateFmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
export const dateLabel=d=>dateFmt.format(new Date(d+'T00:00:00Z'));
const clock=t=>{const [h,m]=t.split(':').map(Number);return [(h%12||12)+':'+String(m).padStart(2,'0'),h<12?'AM':'PM'];};
export function timeLabel(e){const [a,ap]=clock(e.start),[b,bp]=clock(e.end);return a+(ap===bp?'':' '+ap)+'–'+b+' '+bp;}
function examBlock(e,w,size,showTimes,measure){
  const title=e.shortTitle||e.title;const lines=wrap(title,w,size,700,measure);if(!lines)return null;
  const times=showTimes?wrap(timeLabel(e),w,Math.max(18,size*.8),400,measure):[];if(!times)return null;
  return {exam:e,lines,times,size,h:lines.length*size*1.23+times.length*Math.max(18,size*.8)*1.25+10};
}
function grid(r,b,measure,size){
  const days=r.days;if(!days.length)return null;
  const gap=12,cw=(b.w-gap*6)/7;if(cw<100)return null;
  const pad=12,head=38,rows=[];let needed=0;
  for(let i=0;i<days.length;i+=7){
    const cells=days.slice(i,i+7).map(d=>({day:d,blocks:d.exams.map(e=>examBlock(e,cw-pad*2,size,r.preferences.showTimes,measure))}));
    if(cells.some(c=>c.blocks.some(v=>!v)))return null;
    const min=Math.max(82,...cells.map(c=>42+pad+c.blocks.reduce((s,v)=>s+v.h,0)));
    rows.push({cells,min});needed+=min+gap;
  }
  if(needed-gap>b.h-head)return null;
  const extra=(b.h-head-needed+gap)/rows.length;let y=b.y+head;
  const items=[];for(const row of rows){const h=row.min+extra;row.cells.forEach((c,i)=>items.push({...c,x:b.x+i*(cw+gap),y,w:cw,h}));y+=h+gap;}
  return {mode:'calendar',items,columns:7,headerY:b.y,size,body:b};
}
function agenda(r,b,measure,size,columns=1){
  const gap=10,columnGap=24,cw=(b.w-columnGap*(columns-1))/columns,dateW=Math.min(175,cw*.25),rows=[];let empty=[];
  if(cw<340)return null;
  const flush=()=>{if(empty.length&&r.preferences.showEmptyDays){const first=dateLabel(empty[0]),last=dateLabel(empty.at(-1));rows.push({label:first===last?first:first+' – '+last,free:true,h:36});}empty=[];};
  for(const d of r.days){if(d.outsideExamRange)continue;if(!d.exams.length){empty.push(d.date);continue;}flush();
    const blocks=d.exams.map(e=>examBlock(e,cw-dateW-36,size,r.preferences.showTimes,measure));if(blocks.some(v=>!v))return null;
    rows.push({label:dateLabel(d.date),day:d,blocks,h:Math.max(60,blocks.reduce((s,v)=>s+v.h,0)+16)});
  }flush();
  const total=rs=>rs.reduce((s,v)=>s+v.h+gap,0)-gap;
  let groups=[rows];
  if(columns===2){let best=null;for(let i=1;i<rows.length;i++){if(rows[i].free)continue;const a=rows.slice(0,i),z=rows.slice(i),cost=Math.max(total(a),total(z));if(!best||cost<best.cost)best={groups:[a,z],cost};}if(!best)return null;groups=best.groups;}
  if(groups.some(g=>total(g)>b.h))return null;
  const items=groups.flatMap((g,i)=>{let y=b.y;return g.map(v=>{const item={...v,x:b.x+i*(cw+columnGap),y,w:cw,dateW};y+=v.h+gap;return item;});});
  return {mode:columns===2?'split-agenda':'agenda',items,size,body:b};
}
export function plan(r,measure){
  const {x,y,w,h}=r.area;const header=Math.min(155,h*.2),footer=42;const body={x,y:y+header,w,h:h-header-footer};
  if(!r.exams.length)return {mode:'empty',items:[],body,header,footer,size:26};
  const split=(r,b,m,s)=>agenda(r,b,m,s,2);
  const preferred=w/h>=1.12&&r.preferences.showEmptyDays?[grid,split,agenda]:w/h>=.85?[split,agenda,grid]:[agenda,split,grid];
  const candidates=r.preferences.showEmptyDays?preferred:preferred.filter(fn=>fn!==grid);
  for(const fn of candidates)for(const size of [30,27,24,21,19]){const p=fn(r,body,measure,size);if(p)return {...p,header,footer};}
  throw new CapacityError();
}
