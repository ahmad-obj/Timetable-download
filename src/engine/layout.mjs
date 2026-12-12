import {groupDays,sortExams,validateExam} from '../domain/schedule/index.mjs';
import {displayName} from './names.mjs';
import {LAYOUT_STYLES,COMPOSITIONS} from './capabilities.mjs';
export const FONT='Arial, Helvetica, sans-serif';
export const LIMITS={min:480,max:7680,pixels:24000000,minRatio:0.3,maxRatio:4};
export class CapacityError extends Error {constructor(){super('This schedule cannot fit legibly. Try short subject names, a different aspect ratio, or separate wallpapers.');this.name='CapacityError';}}
export function resolve(input){
  const {width,height}=input.dimensions;
  if(!LAYOUT_STYLES.includes(input.preferences?.layoutStyle??'auto')||!COMPOSITIONS.includes(input.preferences?.composition??'full'))throw new RangeError('Invalid wallpaper layout or composition');
  if(!['compact','short','full'].includes(input.preferences?.nameStyle??'compact'))throw new RangeError('Invalid subject name style');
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
  return {width,height,W,H,exams,area:{x,y,w,h},days:groupDays(exams),preferences:{showEmptyDays:true,showTimes:true,nameStyle:'compact',layoutStyle:'auto',composition:'full',...input.preferences},label:String(input.label??'Final exams'),subtitle:String(input.subtitle??''),variantId:input.variantId??'default'};
}
export function wrap(value,width,size,weight,measure,allowWordBreak=false){
  const words=String(value).trim().split(/\s+/),lines=[];let line='';
  for(const word of words){
    const next=line?line+' '+word:word;
    if(measure(next,size,weight)<=width){line=next;continue;}
    if(line){lines.push(line);line='';}
    if(measure(word,size,weight)<=width){line=word;continue;}
    // Subject titles never split a word. Let the fitter retry at a smaller size.
    if(!allowWordBreak)return null;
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
// All weekly cells share the exact same height. Per-day text may shrink, never the row.
export const TYPE_FLOORS={title:16,time:13};
export function fitExamBlock(e,w,maxH,preferred,r,measure,options={}){
  const requested=displayName(e,r.preferences.nameStyle),title=options.label??requested;
  const floors=options.floors??TYPE_FLOORS,spacing=options.spacing??7;
  const maxSize=Math.max(floors.title,Math.floor(preferred));
  // Prefer two lines over tall stacks of large text when a name is unusually long.
  const startSize=Math.max(floors.title,Math.min(maxSize,Math.floor(maxSize*2*w/Math.max(1,measure(title,maxSize,700)))));
  for(let size=startSize;size>=floors.title;size--){
    const lines=wrap(title,w,size,700,measure);if(!lines?.length)continue;
    let timeSize=Math.max(floors.time,Math.floor(size*.78));
    const time=timeLabel(e);
    while(r.preferences.showTimes&&timeSize>floors.time&&measure(time,timeSize,400)>w)timeSize--;
    const times=r.preferences.showTimes?wrap(time,w,timeSize,400,measure,true):[];if(!times)continue;
    const h=lines.length*size*1.23+times.length*timeSize*1.25+spacing;
    if(h<=maxH+.001)return {exam:e,lines,times,size,timeSize,h,label:title,shortened:title!==requested};
  }
  return null;
}
// Dense fitting is an additional pass, never a change to weekday or row geometry.
const DENSE_FLOORS={title:12,time:10};
function dayBlocks(day,w,h,size,r,measure,density='normal'){
  if(!day.exams.length)return [];
  const count=day.exams.length, budget=h/count,preferred=count>1?size*.84:size;
  const options=density==='normal'?{}:{floors:DENSE_FLOORS,spacing:4};
  const floor=options.floors?.title??TYPE_FLOORS.title;
  const fit=(e,maxH,sz,label)=>fitExamBlock(e,w,maxH,sz,r,measure,{...options,label});
  const equal=day.exams.map(e=>fit(e,budget,preferred));
  if(equal.every(Boolean))return equal;
  // Reserve each exam's minimum required height before distributing unused space.
  const labels=day.exams.map(e=>displayName(e,r.preferences.nameStyle));
  const minimum=day.exams.map((e,i)=>fit(e,h,floor,labels[i]));
  let blocks=minimum.slice();
  const total=()=>blocks.reduce((sum,b)=>sum+(b?.h??Infinity),0);
  // Only the last rescue pass may choose shorter labels. Prefer the normal short
  // form, then the course code if necessary; never silently omit an exam.
  if(density==='rescue'){
    while(total()>h+.001){
      let best=null;
      for(let i=0;i<day.exams.length;i++){
        const e=day.exams[i];
        const choices=[displayName(e,'short'),...(e.code&&e.code!=='MANUAL'?[e.code]:[])];
        for(const label of new Set(choices)){
          if(label===labels[i])continue;
          const next=fit(e,h,floor,label);if(!next)continue;
          const gain=blocks[i]?blocks[i].h-next.h:Infinity;
          if(gain<=0)continue;
          // Prefer fixing an impossible word, then the least intrusive abbreviation.
          const score=Number.isFinite(gain)?gain-(label===e.code?5:0):1e6-(label===e.code?5:0);
          if(!best||score>best.score)best={i,label,next,score};
        }
      }
      if(!best)return null;
      labels[best.i]=best.label;blocks[best.i]=best.next;
    }
  }
  if(blocks.some(b=>!b)||total()>h+.001)return null;
  // Give each block a fair portion of spare height; unused space is reusable.
  for(let i=0;i<blocks.length;i++){
    const spare=Math.max(0,h-total()),cap=blocks[i].h+spare/(blocks.length-i);
    blocks[i]=fit(day.exams[i],cap,preferred,labels[i])??blocks[i];
  }
  return blocks;
}
function grid(r,b,measure,size,density='normal'){
  const days=r.days;if(!days.length)return null;
  const dense=density!=='normal',narrow=b.w<1100,gap=dense?5:narrow?8:12,cw=(b.w-gap*6)/7;if(cw<(dense?86:100))return null;
  const pad=dense?5:narrow?8:12,head=38,weeks=days.length/7,rh=(b.h-head-gap*(weeks-1))/weeks;
  if(rh<82)return null;
  const items=[];
  for(let i=0;i<days.length;i++){
    const day=days[i],blocks=dayBlocks(day,cw-pad*2,rh-39-pad,size,r,measure,density);
    if(!blocks)return null;
    items.push({day,blocks,hiddenDay:!r.preferences.showEmptyDays&&!day.exams.length,x:b.x+(i%7)*(cw+gap),y:b.y+head+Math.floor(i/7)*(rh+gap),w:cw,h:rh});
  }
  return {mode:'calendar',items,columns:7,headerY:b.y,size,body:b,rowHeight:rh,cellInset:pad,columnGap:gap,density};
}
function agenda(r,b,measure,size,columns=1){
  const gap=8,columnGap=24,cw=(b.w-columnGap*(columns-1))/columns,dateW=Math.min(175,cw*.25),rows=[];let empty=[];
  if(cw<340)return null;
  const flush=()=>{if(empty.length&&r.preferences.showEmptyDays){const first=dateLabel(empty[0]),last=dateLabel(empty.at(-1));rows.push({label:first===last?first:first+' – '+last,free:true,h:28});}empty=[];};
  for(const d of r.days){if(d.outsideExamRange)continue;if(!d.exams.length){empty.push(d.date);continue;}flush();rows.push({label:dateLabel(d.date),day:d});}flush();
  // Free-day ranges are separators, not exam rows. All exam rows in all columns have one height.
  const capacity=rs=>{const count=rs.filter(x=>!x.free).length;return count?(b.h-rs.filter(x=>x.free).length*28-(rs.length-1)*gap)/count:0;};
  let groups=[rows];
  if(columns===2){let best=null;for(let i=1;i<rows.length;i++){if(rows[i].free)continue;const a=rows.slice(0,i),z=rows.slice(i),cap=Math.min(capacity(a),capacity(z));if(!best||cap>best.cap)best={groups:[a,z],cap};}if(!best)return null;groups=best.groups;}
  const rh=Math.min(...groups.map(capacity));if(rh<60)return null;
  const items=[];
  for(let i=0;i<groups.length;i++){
    let y=b.y;
    for(const row of groups[i]){
      const h=row.free?28:rh;
      const blocks=row.free?[]:dayBlocks(row.day,cw-dateW-36,h-12,size,r,measure);
      if(!blocks)return null;
      items.push({...row,blocks,x:b.x+i*(cw+columnGap),y,w:cw,dateW,h});y+=h+gap;
    }
  }
  return {mode:columns===2?'split-agenda':'agenda',items,size,body:b,rowHeight:rh};
}
export function plan(r,measure){
  const {x,y,w,h}=r.area;const header=r.preferences.composition==='schedule-only'?0:Math.min(112,h*.15),footer=42;const body={x,y:y+header,w,h:h-header-footer};
  if(!r.exams.length)return {mode:'empty',items:[],body,header,footer,size:26};
  const split=(r,b,m,s)=>agenda(r,b,m,s,2);
  const preferred=w/h>=1.12&&r.preferences.showEmptyDays?[grid,split,agenda]:w/h>=.85?[split,agenda,grid]:[agenda,split,grid];
  const requested=r.preferences.layoutStyle;
  const candidates=requested==='calendar'?[grid]:requested==='agenda'?[agenda]:requested==='split-agenda'?[split]:r.preferences.showEmptyDays?preferred:preferred.filter(fn=>fn!==grid);
  for(const fn of candidates)for(const size of [30,27,24,21,19]){const p=fn(r,body,measure,size);if(p)return {...p,header,footer};}
  if(candidates.includes(grid))for(const density of ['dense','rescue']){const p=grid(r,body,measure,30,density);if(p)return {...p,header,footer};}
  if(requested!=='auto'){const error=new CapacityError();error.message='This '+(requested==='calendar'?'calendar':'agenda')+' cannot fit legibly. Try short subject names, schedule-only mode, a compatible larger ratio, or a different template.';throw error;}
  throw new CapacityError();
}

/** Row-based layouts must never change a row height to accommodate content. */
export function assertUniformRows(layout){
  if(!['calendar','agenda','split-agenda','date-modules','broadside'].includes(layout.mode))return;
  const rows=layout.items.filter(item=>!item.free);
  if(!rows.length||!Number.isFinite(layout.rowHeight)||layout.rowHeight<=0||rows.some(item=>!Number.isFinite(item.h)||Math.abs(item.h-layout.rowHeight)>.001))throw new Error('Theme layout must use equal-height rows');
}
