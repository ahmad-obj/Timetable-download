import {dateLabel,CapacityError} from '../layout.mjs';
const themes={
 'paper-ink':{bg:'#F3EDE0',ink:'#24201B',muted:'#63594C',line:'#B3A796',accent:'#9C392D',fill:'#E7DCC8',on:'#24201B'},
 monochrome:{bg:'#050505',ink:'#FAFAFA',muted:'#A5A5A5',line:'#686868',accent:'#FAFAFA',fill:'#FAFAFA',on:'#050505'},
 matcha:{bg:'#EDEBDD',ink:'#243C2C',muted:'#4B6149',line:'#9DA98A',accent:'#315B3B',fill:'#D1DCC0',on:'#243C2C'},
 espresso:{bg:'#291B17',ink:'#F4E8D5',muted:'#C8B39E',line:'#876A53',accent:'#D0A675',fill:'#F1DFBF',on:'#321E16'},
 frost:{bg:'#D8E9F0',ink:'#163C50',muted:'#426376',line:'#88A9BB',accent:'#23617D',fill:'#F6FAFC',on:'#163C50'}
};
const weekdays=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const serif='Georgia, Times New Roman, serif';
const cap=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
function text(k,m,value,x,y,size,c,w,weight=400,min=10){
 if(!value)return;
 size=Math.floor(size);
 while(size>min&&m(value,size,weight)>w)size--;
 if(m(value,size,weight)>w)throw new CapacityError();
 k.text(value,x,y,size,c,weight,w);
}
function right(k,m,value,x,y,size,c,w,weight=400){
 while(size>10&&m(value,size,weight)>w)size--;
 text(k,m,value,x-m(value,size,weight),y,size,c,w,weight);
}
function dateRange(r){
 if(!r.exams.length)return '';
 const first=r.exams[0].date,last=r.exams.at(-1).date;
 return first===last?dateLabel(first):dateLabel(first)+' — '+dateLabel(last);
}
function rangeText(k,m,r,x,y,w,size,color){text(k,m,dateRange(r),x,y,size,color,w,700);}
function ring(k,cx,cy,rad,thick,ink,bg){if(rad<=thick)return;k.circle(cx,cy,rad,ink);k.circle(cx,cy,rad-thick,bg);}
function blocks(k,item,x,y,w,ink,time,rule){
 for(const [i,b] of item.blocks.entries()){
  if(i)k.rect(x,y-2,w,1,rule,.55);
  let yy=y;
  for(const s of b.lines){yy+=b.size;k.text(s,x,yy,b.size,ink,700,w);yy+=b.size*.23;}
  for(const s of b.times){yy+=b.timeSize;k.text(s,x,yy,b.timeSize,time,400,w);yy+=b.timeSize*.25;}
  k.exam(b.exam.id);y+=b.h;
 }
}
function fullPlan(r,m,defaultPlan,type){
 const a=r.area,wide=a.w/a.h>1.45,full=r.preferences.composition==='full',requested=r.preferences.layoutStyle;
 if(!full||requested!=='auto'){
  if(requested==='auto'&&['monochrome','espresso'].includes(type)){
   try{return defaultPlan({...r,preferences:{...r.preferences,layoutStyle:wide?'split-agenda':'agenda'}},m);}catch(e){if(!(e instanceof CapacityError))throw e;}
  }
  return defaultPlan(r,m);
 }
 // Keep the poster stage separate from the editable schedule. A narrow/dense
 // schedule may reclaim the stage rather than lose a course or violate a floor.
 if(wide&&['monochrome','matcha','espresso'].includes(type)){
  const left=type!=='espresso',fraction=type==='matcha'?.27:type==='espresso'?.35:.30;
  for(const f of [fraction,fraction*.78]){
   const sw=Math.round(a.w*f),gap=32,w=a.w-sw-gap;
   const area={...a,x:left?a.x+sw+gap:a.x,w};
   const modes=type==='matcha'?['calendar','auto']:['agenda','split-agenda','auto'];
   for(const mode of modes)try{
    const l=defaultPlan({...r,area,preferences:{...r.preferences,composition:'schedule-only',layoutStyle:mode}},m);
    return {...l,header:1,poster:{x:left?a.x:a.x+w+gap,y:a.y,w:sw,h:a.h,left}};
   }catch(e){if(!(e instanceof CapacityError))throw e;}
  }
 }
 // A larger editorial header is earned only if the actual schedule still fits.
 const extras=type==='paper-ink'?[64,32,0]:type==='frost'?[40,16,0]:[32,0];
 for(const extra of extras)try{
  const area={...a,y:a.y+extra,h:a.h-extra};
  const mode=['monochrome','espresso'].includes(type)?(wide?'split-agenda':'agenda'):'calendar';
  let l;
  try{l=defaultPlan({...r,area,preferences:{...r.preferences,layoutStyle:mode}},m);}
  catch(e){if(!(e instanceof CapacityError))throw e;l=defaultPlan({...r,area},m);}
  return {...l,header:l.header+extra};
 }catch(e){if(!(e instanceof CapacityError)||extra===0)throw e;}
}
function paperArt(k,r,p){
 const {W,H,area:a}=r;k.rect(0,0,W,H,p.bg);
 // Narrow printer's edge, red registration line and clean paper field.
 k.rect(0,0,Math.max(4,W*.004),H,p.accent);
 k.rect(a.x-17,a.y-12,1,a.h+24,p.line);
 k.rect(a.x,a.y+a.h-4,a.w,1,p.line);
}
function monoArt(k,r,p){
 k.rect(0,0,r.W,r.H,p.bg);
 // A hard crop at the canvas edge, not a floating decoration.
 k.rect(0,0,r.W*.135,6,p.ink);
}
function matchaArt(k,r,p,l){
 const {W,H}=r;k.rect(0,0,W,H,p.bg);
 if(l.poster){
  const s=l.poster,cx=s.x+s.w*.48,cy=s.y+s.h*.67,rad=Math.min(s.w*.47,s.h*.23);
  k.circle(cx,cy,rad,'#587B49');
  k.clip('M '+(cx-rad)+' '+(cy-rad)+' H '+cx+' V '+(cy+rad)+' H '+(cx-rad)+' Z',()=>k.circle(cx,cy,rad,'#B1C18F'));
  k.circle(cx+rad*.46,cy-rad*.55,rad*.54,'#D8D6A4');
  k.rect(s.x,s.y+s.h*.87,s.w,3,p.accent);
 }else{
  const d=Math.min(W*.16,H*.075),cx=W-d*.2,cy=H*.08;
  k.circle(cx,cy,d,'#B1C18F');k.circle(cx-d*.7,cy-d*.45,d*.65,'#D8D6A4');
  k.rect(0,H-8,W,8,p.accent);
 }
}
function espressoArt(k,r,p,l){
 const {W,H}=r;k.rect(0,0,W,H,p.bg);
 if(l.poster){
  const s=l.poster,x=s.x,y=s.y+s.h*.40,w=s.w,h=s.h*.52;
  // Interleaved warm ink fields, like an abstract two-colour print.
  // The boundaries are one coherent curved composition, not an icon.
  k.rect(x,y,w,h,'#493027');
  k.path('M '+x+' '+(y+h)+' V '+(y+h*.47)+' C '+(x+w*.34)+' '+(y+h*.48)+' '+(x+w*.48)+' '+(y+h*.04)+' '+(x+w)+' '+(y+h*.09)+' V '+(y+h)+' Z','#A97954');
  k.path('M '+x+' '+(y+h)+' V '+(y+h*.77)+' C '+(x+w*.54)+' '+(y+h*.79)+' '+(x+w*.48)+' '+(y+h*.33)+' '+(x+w)+' '+(y+h*.34)+' V '+(y+h)+' Z','#DFC29A');
  k.path('M '+(x+w*.20)+' '+(y+h)+' C '+(x+w*.48)+' '+(y+h*.83)+' '+(x+w*.78)+' '+(y+h*.65)+' '+(x+w)+' '+(y+h*.63)+' V '+(y+h)+' Z','#C59D70');
  k.rect(x,y+h+10,w,1,p.line);
 }else{
  k.rect(0,0,W,H*.015,'#B58B62');
  k.rect(W*.93,H*.86,W*.07,H*.14,'#B58B62');
 }
}
function frostArt(k,r,p,l){
 const {W,H,area:a}=r;k.gradientRect(0,0,W,H,'#EDF5F7','#AFCBD9');
 // Two architectural planes and a precise central field; not rounded UI glass.
 k.path('M 0 0 H '+(W*.64)+' L 0 '+(H*.49)+' Z','#FFFFFF',.76);
 k.path('M '+(W*.68)+' 0 H '+W+' V '+H+' L '+(W*.37)+' '+H+' Z','#84B0C7',.43);
 k.path('M 0 '+(H*.73)+' L '+W+' '+(H*.42)+' V '+H+' H 0 Z','#F7FCFF',.55);
 const x=a.x-12,y=a.y-12,w=a.w+24,h=a.h+24;
 k.rect(x,y,w,h,'#F7FCFF',.70);
 k.rect(x,y,w,2,'#FFFFFF');k.rect(x,y,2,h,'#FFFFFF');
 k.rect(x+w-1,y,1,h,p.line);k.rect(x,y+h-1,w,1,p.line);
}
function posterHeading(k,r,l,m,p,type){
 const s=l.poster,a=r.area,b=l.body;
 if(s){
  const x=s.x,y=s.y,w=s.w-16,h=s.h;
  // Actual label remains present as a single SVG text node for accessibility,
  // selection and the existing composition contract.
  if(type==='monochrome'){
   text(k,m,r.label,x,y+Math.min(100,w*.24),Math.min(100,w*.24),p.ink,w,700,20);
   if(r.subtitle)text(k,m,r.subtitle,x,y+Math.min(100,w*.24)+32,20,p.muted,w);
   k.rect(x,y+h*.34,w,2,p.ink);
   if(r.exams.length){
    const n=String(r.exams.length).padStart(2,'0'),sz=Math.min(w*.70,h*.33);
    text(k,m,n,x,y+h*.67,sz,p.ink,w,700,20);
    text(k,m,'EXAMS',x,y+h*.73,18,p.muted,w,700);
    rangeText(k,m,r,x,y+h*.87,w,24,p.ink);
   }
  }else{
   const sz=Math.min(type==='espresso'?84:74,w*.20);
   text(k,m,r.label,x,y+sz,sz,p.ink,w,700,20);
   if(r.subtitle)text(k,m,r.subtitle,x,y+sz+28,19,p.muted,w);
   k.rect(x,y+sz+45,w,1,p.line);
   rangeText(k,m,r,x,y+sz+80,w,22,p.accent);
  }
  if(type==='monochrome')k.rect(s.x+s.w+15,a.y,1,a.h,p.line);
  else if(type==='espresso')k.rect(s.x-16,a.y,1,a.h,p.line);
  return;
 }
 const h=l.header,x=a.x,y=a.y,w=a.w,sz=Math.min(type==='paper-ink'?94:type==='frost'?78:72,h*.53);
 const titleWidth=w*(w>1050?.62:1);
 text(k,m,r.label,x,y+sz+2,sz,p.ink,titleWidth,700,20);
 if(r.subtitle)text(k,m,r.subtitle,x,y+sz+Math.min(29,h*.28),Math.min(20,h*.2),p.muted,titleWidth);
 if(w>1050&&r.exams.length){
  const range=dateRange(r);
  right(k,m,range,x+w,y+sz+2,29,p.ink,w*.34,700);
 }
 k.rect(x,b.y-9,w,type==='paper-ink'?2:1,type==='paper-ink'?p.accent:p.line);
}
function calendar(k,r,l,m,p,type){
 const b=l.body,pad=l.cellInset,cw=l.items[0].w,gap=l.columnGap,items=l.items;
 const cols=7,rows=items.length/7;
 // Continuous ruled print grids, open ink lines, and one unified architectural pane.
 if(type==='frost')k.rect(b.x,b.y,b.w,34,'#C3DDE9');
 weekdays.forEach((d,i)=>text(k,m,d,b.x+i*(cw+gap)+pad,l.headerY+23,16,p.muted,cw-2*pad,700));
 for(const [i,item] of items.entries()){
  if(item.hiddenDay)continue;
  const {day,x,y,w,h}=item,active=day.exams.length>0,col=i%cols,row=Math.floor(i/cols);
  const left=x-(col?gap/2:0),top=y-(row?gap/2:0),ww=w+(col?gap/2:0)+(col<6?gap/2:0),hh=h+(row?gap/2:0)+(row<rows-1?gap/2:0);
  let ink=active?p.ink:p.muted,time=ink;
  if(type==='paper-ink'){
   if(active){k.rect(left,top,ww,hh,p.fill);k.rect(left,top,ww,3,p.accent);}
   k.rect(left,top,ww,1,p.line);k.rect(left,top,1,hh,p.line);
   if(col===6)k.rect(left+ww-1,top,1,hh,p.line);
   if(row===rows-1)k.rect(left,top+hh-1,ww,1,p.line);
  }else if(type==='matcha'){
   if(active){k.rect(left,top,ww,hh,p.fill);k.rect(x,y+3,3,h-6,p.accent);}
   k.rect(left,top,ww,1,p.line);if(col===0)k.rect(left,top,1,hh,p.line);
  }else if(type==='monochrome'){
   if(active){k.rect(left,top,ww,hh,p.fill);ink=p.on;time=p.on;}
   k.rect(left,top,ww,1,p.line);k.rect(left,top,1,hh,p.line);
  }else if(type==='espresso'){
   if(active){k.rect(left,top,ww,hh,p.fill);ink=p.on;time=p.on;}
   k.rect(left,top,ww,1,p.line);
  }else{
   if(active){k.rect(left,top,ww,hh,p.fill);k.rect(left,top,ww,4,p.accent);}
   k.rect(left,top,ww,1,p.line);k.rect(left,top,1,hh,'#FFFFFF');
   if(col===6)k.rect(left+ww-1,top,1,hh,p.line);
  }
  const ds=type==='paper-ink'?29:type==='monochrome'?28:24;
  text(k,m,dateLabel(day.date),x+pad,y+29,ds,active&&type==='paper-ink'?p.accent:ink,w-2*pad,700);
  // Anchor a single exam to the bottom of the cell, as in the prior print editions.
  const used=item.blocks.reduce((sum,z)=>sum+z.h,0);
  const by=type==='paper-ink'||type==='frost'?Math.max(y+39,y+h-pad-used):y+39;
  blocks(k,item,x+pad,by,w-2*pad,ink,time,p.line);
 }
}
function agenda(k,r,l,m,p,type){
 for(const item of l.items){
  const {x,y,w,h}=item;
  if(item.free){
   const sz=Math.min(14,h*.52);
   k.rect(x,y+h-1,w,1,p.line,.65);
   text(k,m,item.label,x+4,y+sz+2,sz,p.muted,w-8);
   continue;
  }
  let ink=p.ink,time=p.muted,di=p.accent;
  const dateX=x+12,subjectX=x+item.dateW+12,subjectW=w-item.dateW-36;
  const used=item.blocks.reduce((sum,z)=>sum+z.h,0),by=y+Math.max(4,(h-used)/2),ds=Math.min(28,h*.38),dateY=y+Math.max(ds+5,Math.min(h-8,by-y+ds));
  // Each agenda speaks a different graphic language, not a universal card.
  if(type==='paper-ink'){
   k.rect(x,y,w,1,p.line);k.rect(x,y,3,h,p.accent);
   di=p.accent;
  }else if(type==='monochrome'){
   k.rect(x,y,w,1,p.line);
   k.rect(x+3,dateY-ds-3,item.dateW-6,ds+8,p.fill);di=p.on;ink=p.ink;time=p.muted;
  }else if(type==='matcha'){
   k.rect(x,y,w,1,p.line);k.rect(x,y,item.dateW,h,p.fill);
   k.rect(x,y,3,h,p.accent);di=p.ink;
  }else if(type==='espresso'){
   k.rect(x,y,w,1,p.line);di=p.accent;
   k.rect(x+item.dateW,y+8,1,h-16,p.line);
  }else{
   k.rect(x,y,w,h,p.fill,.96);k.rect(x,y,w,1,'#FFFFFF');
   k.rect(x,y,3,h,p.accent);k.rect(x+item.dateW,y+8,1,h-16,p.line);
  }
  text(k,m,item.label,dateX,dateY,ds,di,item.dateW-16,700);
  blocks(k,item,subjectX,by,subjectW,ink,time,p.line);
 }
}
export function makeEssentialTheme(manifest){
 const type=manifest.base,p=themes[type];
 if(!p)throw new Error('Unknown essential theme');
 return {...manifest,...(['paper-ink','espresso'].includes(type)?{fontFamily:serif}:{}),
 plan(r,m,defaultPlan){return fullPlan(r,m,defaultPlan,type);},
 compose(r,l,k,m){
  if(type==='paper-ink')paperArt(k,r,p);
  else if(type==='monochrome')monoArt(k,r,p);
  else if(type==='matcha')matchaArt(k,r,p,l);
  else if(type==='espresso')espressoArt(k,r,p,l);
  else frostArt(k,r,p,l);
  if(l.header)posterHeading(k,r,l,m,p,type);
  k.calendar(()=>{
   if(l.mode==='empty'){text(k,m,'Select your examinations',l.body.x,l.body.y+32,26,p.ink,l.body.w,700);return;}
   if(l.mode==='calendar')calendar(k,r,l,m,p,type);else agenda(k,r,l,m,p,type);
  });
 }
 };
}
