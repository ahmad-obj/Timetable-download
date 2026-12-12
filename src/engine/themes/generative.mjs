import {dateLabel,CapacityError} from '../layout.mjs';
import {artwork} from './generative-art.mjs?v=batch2-3';
const palette={
 topography:{bg:'#F2E6CE',ink:'#342D23',muted:'#675941',line:'#AA9977',accent:'#925432',fill:'#E4D2AD',on:'#342D23',side:'right',fraction:.36,mode:'calendar'},
 orbit:{bg:'#101D35',ink:'#F0EFE2',muted:'#AABDD6',line:'#4E6380',accent:'#E6B876',fill:'#243852',on:'#F0EFE2',side:'left',fraction:.40,mode:'agenda'},
 wireframe:{bg:'#132C93',ink:'#F1F5FF',muted:'#C3D1F9',line:'#5876CB',accent:'#A9C8FF',fill:'#F1F5FF',on:'#18347F',side:'right',fraction:.38,mode:'calendar'},
 voronoi:{bg:'#EAE5D8',ink:'#263B38',muted:'#4D6560',line:'#A6ABA0',accent:'#4C6C70',fill:'#D4DDD2',on:'#263B38',side:'right',fraction:.38,mode:'agenda'},
 frequency:{bg:'#F2EADD',ink:'#292B28',muted:'#625B52',line:'#AAA397',accent:'#C44A31',fill:'#E7D1C2',on:'#292B28',side:'right',fraction:.34,mode:'calendar'}
};
const weekdays=['MON','TUE','WED','THU','FRI','SAT','SUN'];
function txt(k,m,value,x,y,size,c,w,weight=400,min=10){
 if(!value)return;size=Math.floor(size);while(size>min&&m(value,size,weight)>w)size--;
 if(m(value,size,weight)>w)throw new CapacityError();k.text(value,x,y,size,c,weight,w);
}
function range(r){if(!r.exams.length)return '';const a=r.exams[0].date,b=r.exams.at(-1).date;return a===b?dateLabel(a):dateLabel(a)+' — '+dateLabel(b);}
function layout(r,m,plan,p,type){
 const a=r.area,full=r.preferences.composition==='full',mode=r.preferences.layoutStyle,wide=a.w/a.h>=1.15;
 // Schedule-only/Studio overlays reuse the existing tested fitting logic.
 if(!full)return plan(r,m);
 if(mode==='auto'&&wide&&type!=='frequency'){
  for(const fraction of [p.fraction,p.fraction*.80,p.fraction*.64]){
   const sw=Math.round(a.w*fraction),gap=32,left=p.side==='left',area={...a,x:left?a.x+sw+gap:a.x,w:a.w-sw-gap};
   for(const style of [p.mode,p.mode==='agenda'?'split-agenda':'auto','auto'])try{
    const l=plan({...r,area,preferences:{...r.preferences,layoutStyle:style,composition:'schedule-only'}},m);
    return {...l,header:1,stage:{x:left?a.x:a.x+a.w-sw,y:a.y,w:sw,h:a.h,side:p.side}};
   }catch(e){if(!(e instanceof CapacityError))throw e;}
  }
 }
 // Narrow canvas: allocate a compact art band in the header, without spending clock-safe area.
 for(const extra of (type==='frequency'&&wide?[132,88,44,0]:[36,18,0]))try{
  const area={...a,y:a.y+extra,h:a.h-extra};
  const rr=type==='frequency'&&wide&&mode==='auto'&&extra>0?{...r,area,preferences:{...r.preferences,layoutStyle:'calendar'}}:{...r,area};
  const l=plan(rr,m);return {...l,header:l.header+extra};
 }catch(e){if(!(e instanceof CapacityError)||extra===0)throw e;}
}
function artAndHeading(k,r,l,m,p,type){
 const a=r.area,b=l.body; k.rect(0,0,r.W,r.H,p.bg);
 if(!l.header)return;
 if(l.stage){
  const s=l.stage,head=Math.min(220,s.h*.27),bottomTitle=type==='wireframe'||type==='voronoi',hy=bottomTitle?s.y+s.h-head:s.y;
  const art={x:s.x,y:bottomTitle?s.y:s.y+head,w:s.w,h:s.h-head-8};
  const sz=Math.min(92,s.w*.23,head*.45);
  txt(k,m,r.label,s.x,hy+sz+4,sz,p.ink,s.w,700,20);
  if(r.subtitle)txt(k,m,r.subtitle,s.x,hy+sz+34,19,p.muted,s.w);
  txt(k,m,range(r),s.x,hy+head-23,21,p.accent,s.w,700);
  k.rect(s.x,bottomTitle?hy-8:hy+head-8,s.w,2,p.line);artwork[type](k,art);
  const x=s.side==='left'?s.x+s.w+15:s.x-17;k.rect(x,a.y,1,a.h,p.line);
 }else{
  const h=l.header,wideFrequency=type==='frequency'&&a.w/a.h>=1.15,sz=Math.min(wideFrequency?94:76,h*.53),artW=wideFrequency?a.w*.56:Math.min(a.w*.29,h*1.8),artH=Math.max(20,h-18),textW=a.w-artW-24;
  txt(k,m,r.label,a.x,a.y+sz+3,sz,p.ink,textW,700,20);
  if(r.subtitle)txt(k,m,r.subtitle,a.x,a.y+sz+Math.min(28,h*.27),Math.min(19,h*.19),p.muted,textW);
  if(wideFrequency&&h>=170)txt(k,m,range(r),a.x,a.y+h-28,22,p.accent,textW,700);
  artwork[type](k,{x:a.x+a.w-artW,y:a.y,w:artW,h:artH});
  k.rect(a.x,b.y-6,a.w,1,p.line);
 }
}
function blocks(k,item,x,y,w,ink,time,line){
 for(const [i,z] of item.blocks.entries()){
  if(i)k.rect(x,y-2,w,1,line,.75);
  let yy=y;
  for(const s of z.lines){yy+=z.size;k.text(s,x,yy,z.size,ink,700,w);yy+=z.size*.23;}
  for(const s of z.times){yy+=z.timeSize;k.text(s,x,yy,z.timeSize,time,400,w);yy+=z.timeSize*.25;}
  k.exam(z.exam.id);y+=z.h;
 }
}
function grid(k,r,l,m,p,type){
 const b=l.body,pad=l.cellInset,cw=l.items[0].w,gap=l.columnGap,rows=l.items.length/7;
 weekdays.forEach((d,i)=>txt(k,m,d,b.x+i*(cw+gap)+pad,l.headerY+23,16,p.muted,cw-2*pad,700));
 for(const [i,item] of l.items.entries()){
  if(item.hiddenDay)continue;
  const {x,y,w,h,day}=item,active=day.exams.length>0,col=i%7,row=Math.floor(i/7),left=x-(col?gap/2:0),top=y-(row?gap/2:0),ww=w+(col?gap/2:0)+(col<6?gap/2:0),hh=h+(row?gap/2:0)+(row<rows-1?gap/2:0);
  const ink=active?p.on:p.muted;
  if(active)k.rect(left,top,ww,hh,p.fill);
  if(type==='topography'){
   k.rect(left,top,ww,1,p.line);k.rect(left,top,1,hh,p.line);if(active)k.rect(x,y+2,3,h-4,p.accent);
  }else if(type==='wireframe'){
   k.rect(left,top,ww,1,p.line);k.rect(left,top,1,hh,p.line);
   if(active){k.rect(x+w-10,y+4,5,5,'#1638B5');}
  }else if(type==='frequency'){
   k.rect(left,top,ww,active?2.5:1,active?p.accent:p.line);
   if(active)k.rect(x,y+5,2,h-10,p.accent);
  }else if(type==='voronoi'){
   k.rect(left,top,ww,1,p.line);if(active)k.path('M '+x+' '+y+' H '+(x+10)+' L '+x+' '+(y+10)+' Z',p.accent);
  }else{
   k.rect(left,top,ww,1,p.line);if(active)k.circle(x+w-8,y+8,3,p.accent);
  }
  if(row===rows-1)k.rect(left,top+hh-1,ww,1,p.line);
  if(col===6&&['topography','wireframe'].includes(type))k.rect(left+ww-1,top,1,hh,p.line);
  txt(k,m,dateLabel(day.date),x+pad,y+28,23,active&&type==='frequency'?p.accent:ink,w-2*pad,700);
  const used=item.blocks.reduce((sum,z)=>sum+z.h,0);
  blocks(k,item,x+pad,Math.max(y+39,y+h-pad-used),w-2*pad,ink,ink,p.line);
 }
}
function agenda(k,r,l,m,p,type){
 for(const item of l.items){
  const {x,y,w,h}=item;
  if(item.free){const fs=Math.min(14,h*.52);txt(k,m,item.label,x+4,y+fs+2,fs,p.muted,w-8);k.rect(x,y+h-1,w,1,p.line,.66);continue;}
  const dx=x+12,sx=x+item.dateW+12,sw=w-item.dateW-36,used=item.blocks.reduce((sum,z)=>sum+z.h,0),by=y+Math.max(4,(h-used)/2),ds=Math.min(24,h*.32),dateY=y+Math.max(ds+5,Math.min(h-8,by-y+ds));
  let ink=p.ink,dateInk=p.accent;
  k.rect(x,y,w,1,p.line);
  if(type==='orbit'){
   k.rect(x+2,y+4,1,h-8,p.line);k.circle(x+3,y+h*.5,3.5,p.accent);
  }else if(type==='voronoi'){
   k.rect(x+3,dateY-ds-3,item.dateW-6,ds+8,p.fill);dateInk=p.ink;
   k.rect(x+item.dateW,y+8,1,h-16,p.line);
  }else if(type==='wireframe'){
   k.rect(x,y,item.dateW,h,p.fill);dateInk=p.on;
   k.rect(x+item.dateW,y+5,1,h-10,p.line);
  }else if(type==='frequency'){
   k.rect(x,y,3,h,p.accent);
  }else{
   k.rect(x+item.dateW,y+7,1,h-14,p.line);dateInk=p.accent;
  }
  txt(k,m,item.label,dx,dateY,ds,dateInk,item.dateW-16,700);
  blocks(k,item,sx,by,sw,ink,p.muted,p.line);
 }
}
export function makeGenerativeTheme(manifest){
 const type=manifest.base,p=palette[type];if(!p||!artwork[type])throw Error('Unknown generative edition');
 return {...manifest,
 plan(r,m,plan){return layout(r,m,plan,p,type);},
 compose(r,l,k,m){artAndHeading(k,r,l,m,p,type);
  k.calendar(()=>{
   if(l.mode==='empty'){txt(k,m,'Select your examinations',l.body.x,l.body.y+32,26,p.ink,l.body.w,700);return;}
   if(l.mode==='calendar')grid(k,r,l,m,p,type);else agenda(k,r,l,m,p,type);
  });
 }
 };
}
