import {manifest} from './negative-days-manifest.mjs';
import {coastalScreen} from './negative-days-art.mjs?v=2';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#DADCD3',active:'#F2F0E6',outside:'#CFD2C8',ink:'#24382F',muted:'#53625A',art:'#273D34',rule:'#78857B'};
const DAYS=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const df=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const date=d=>df.format(new Date(d+'T00:00:00Z')).toUpperCase();
const flags=e=>e.flags?.includes('registration_confirmation')||e.flags?.includes('source_title_inconsistency');
function note(r){const a=r.exams.filter(e=>e.flags?.includes('registration_confirmation')).map(e=>e.code),b=r.exams.filter(e=>e.flags?.includes('source_title_inconsistency')).map(e=>e.code);return [a.length?[...new Set(a)].join(' / ')+': confirm registration':null,b.length?[...new Set(b)].join(' / ')+': verify source title':null].filter(Boolean).join('  ·  ');}
function text(k,m,s,x,y,w,size,c,weight=400,align='left',floor=10){if(!s)return;while(size>floor&&m(s,size,weight)>w)size--;const ww=m(s,size,weight);if(ww>w)throw new CapacityError();k.text(s,align==='right'?x+w-ww:x,y,size,c,weight,w);}
function planNative(r,m,defaultPlan){
 const a=r.area,full=r.preferences.composition==='full',extra=full?20:0;
 // Existing strict weekly planner handles row equality, density and name rescue.
 let l;try{l=defaultPlan({...r,area:{...a,y:a.y+extra,h:a.h-extra}},m);}catch(e){if(!(e instanceof CapacityError)||!extra)throw e;l=defaultPlan(r,m);return decorate(r,l,m,0);}
 return decorate(r,l,m,extra);
}
function decorate(r,l,m,extra){
 const grid={...l.body},footer=note(r)?l.footer:0;
 // Retain the full standard body in the movable layer, including source warnings.
 const body={...grid,h:grid.h+footer};
 const items=l.items.map(item=>{
  if(!item.blocks.some(b=>flags(b.exam)))return item;
  const budget=item.h-39-l.cellInset,available=item.w-2*l.cellInset;
  // Preserve source codes on registration-sensitive entries even in compact mode.
  const original=item.blocks.map(b=>b.exam),per=budget/original.length;
  const blocks=original.map((e,i)=>{
   const b=item.blocks[i];if(!flags(e))return b;
   const req=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),suffix=' · '+e.code;
   const preferred=r.preferences.nameStyle==='compact'?short:req;
   for(const label of [...new Set([preferred.includes(e.code)?preferred:preferred+suffix,short.includes(e.code)?short:short+suffix,e.code])]){
    const fit=fitExamBlock(e,available,per,b.size,r,m,{label,floors:{title:12,time:10},spacing:4});
    if(fit)return fit;
   }
   return null;
  });
  if(blocks.some(b=>!b)||blocks.reduce((sum,b)=>sum+b.h,0)>budget+.001)throw new CapacityError();
  return {...item,blocks};
 });
 return {...l,header:l.header+extra,body,grid,items,footer};
}
export function cellGeometry(l,i){
 const item=l.items[i],col=i%7,row=Math.floor(i/7),gap=l.columnGap,rows=l.items.length/7;
 return {x:item.x-(col?gap/2:0),y:item.y-(row?gap/2:0),w:item.w+(col?gap/2:0)+(col<6?gap/2:0),h:item.h+(row?gap/2:0)+(row<rows-1?gap/2:0)};
}
export const theme={...manifest,fontFamily:'Georgia, Times New Roman, serif',
 plan:planNative,
 reflow(r,m,frame){
  const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};
  if(body.w<620||body.h<150)throw new CapacityError();
  const area={x:body.x,y:80,w:body.w,h:body.h+heading+42};
  // Local strict calendar planner imported by the module; a true native reflow,
  // not a generic replacement with missing artwork.
  const l=planNative({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m,basePlan);
  r.area=area;r.W=Math.max(r.W,area.x+area.w+48);r.H=Math.max(r.H,area.y+area.h+48);return l;
 },
 compose(r,l,k,m){
  const a=r.area,b=l.grid??l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){
   const y=a.y,h=l.header;
   text(k,m,r.label,a.x,y+Math.min(75,h*.60),a.w*.66,Math.min(72,h*.53),P.ink,400);
   if(r.subtitle)text(k,m,r.subtitle.toUpperCase(),a.x,y+h-14,a.w*.61,17,P.muted,700);
   if(r.exams.length){const start=date(r.exams[0].date),end=date(r.exams.at(-1).date),range=start===end?start:start+' — '+end;
    text(k,m,range,a.x+a.w*.57,y+h-14,a.w*.43,19,P.ink,400,'right');}
   k.rect(a.x,y+h-4,a.w,1.4,P.ink);
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+36,b.w,28,P.ink);return;}
   const pad=l.cellInset,cw=l.items[0].w,gap=l.columnGap;
   const first=cellGeometry(l,0),last=cellGeometry(l,l.items.length-1),field={x:first.x,y:first.y,w:last.x+last.w-first.x,h:last.y+last.h-first.y};
   const step=Math.max(6.2,Math.sqrt(field.w*field.h/30000));
   DAYS.forEach((d,i)=>text(k,m,d,b.x+i*(cw+gap)+pad,l.headerY+26,cw-pad*2,15,P.ink,700));
   for(const [idx,item] of l.items.entries()){
    const {day,x,y,w,h,blocks}=item;if(item.hiddenDay)continue;
    const cell=cellGeometry(l,idx),active=day.exams.length>0,outside=day.outsideExamRange;
    const label=date(day.date);let ds=active?18:16;while(ds>10&&m(label,ds,700)>w-pad*2)ds--;
    const labelW=m(label,ds,700),dy=y+27,knockout={x:x+pad-4,y:dy-ds-4,w:labelW+8,h:ds+8};
    k.rect(cell.x,cell.y,cell.w,cell.h,active?P.active:outside?P.outside:P.paper);
    // No artwork for occupied or out-of-range dates. Date is always on clean stock.
    if(!active&&!outside){const art=coastalScreen(cell,field,knockout,step);if(art.path)k.glyphPath(art.path,P.art);}
    text(k,m,label,x+pad,dy,w-pad*2,ds,outside?P.muted:P.ink,700);
    let by=y+39;
    for(const [i,block] of blocks.entries()){
     if(i)k.rect(x+pad,by-2,w-pad*2,1,P.rule);
     let yy=by;
     for(const t of block.lines){yy+=block.size;k.text(t,x+pad,yy,block.size,P.ink,700,w-pad*2);yy+=block.size*.23;}
     if(blocks.length===1&&block.times.length)yy=Math.max(yy,y+h-pad-block.times.length*block.timeSize*1.25);
     for(const t of block.times){yy+=block.timeSize;k.text(t,x+pad,yy,block.timeSize,P.muted,400,w-pad*2);yy+=block.timeSize*.25;}
     k.exam(block.exam.id);by+=block.h;
    }
   }
   // Draw a single shared lattice AFTER the fills; adjacent cells have no seams.
   for(const [idx,item] of l.items.entries()){
    if(item.hiddenDay)continue;const c=cellGeometry(l,idx),col=idx%7,row=Math.floor(idx/7),right=l.items[idx+1],below=l.items[idx+7];
    k.rect(c.x,c.y,c.w,.85,P.rule);k.rect(c.x,c.y,.85,c.h,P.rule);
    if(col===6||right?.hiddenDay)k.rect(c.x+c.w-.85,c.y,.85,c.h,P.rule);
    if(!below||below.hiddenDay)k.rect(c.x,c.y+c.h-.85,c.w,.85,P.rule);
   }
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h+24,b.w,14,P.muted,400,'right');
  });
 }
};
import {plan as basePlan} from '../layout.mjs';
