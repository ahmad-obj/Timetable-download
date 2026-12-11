import {dateLabel,CapacityError} from '../layout.mjs';
const palettes={
 'paper-ink':{bg:'#F5F0E6',ink:'#292722',muted:'#635C51',line:'#C6BAA8',fill:'#EAE1D0',on:'#292722',accent:'#72573A'},
 monochrome:{bg:'#000000',ink:'#FFFFFF',muted:'#A6A6A6',line:'#414141',fill:'#FFFFFF',on:'#090909',accent:'#FFFFFF'},
 matcha:{bg:'#E8EBDD',ink:'#223B2B',muted:'#4D654F',line:'#A4B49A',fill:'#C4D7B7',on:'#203D2B',accent:'#385B40'},
 espresso:{bg:'#2A1C17',ink:'#F4E4CE',muted:'#C9AE98',line:'#6A4E3E',fill:'#F0D8B9',on:'#382319',accent:'#C88B59'},
 frost:{bg:'#E4EFF6',ink:'#183747',muted:'#405F71',line:'#9CBBC9',fill:'#F6FBFF',on:'#183747',accent:'#39748F'}
};
const days=['MON','TUE','WED','THU','FRI','SAT','SUN'];
function fit(k,m,s,x,y,size,c,weight,w,min=10){
 if(!s)return;while(size>min&&m(s,size,weight)>w)size--;
 if(m(s,size,weight)>w)throw new CapacityError();k.text(s,x,y,size,c,weight,w);
}
function blocks(k,item,x,y,w,ink,rule){
 for(const [i,z] of item.blocks.entries()){
  if(i)k.rect(x,y-2,w,1,rule,.65);
  let yy=y;
  for(const s of z.lines){yy+=z.size;k.text(s,x,yy,z.size,ink,700,w);yy+=z.size*.23;}
  for(const s of z.times){yy+=z.timeSize;k.text(s,x,yy,z.timeSize,ink,400,w);yy+=z.timeSize*.25;}
  k.exam(z.exam.id);y+=z.h;
 }
}
function backdrop(k,r,p,t,phone){
 const {W,H,area:a}=r;
 k.rect(0,0,W,H,p.bg);
 if(t==='paper-ink'){
  k.rect(18,18,W-36,1,p.line);k.rect(18,H-19,W-36,1,p.line);
  k.rect(18,18,1,H-36,p.line);k.rect(W-19,18,1,H-36,p.line);
  k.rect(a.x-13,a.y,2,a.h,p.line);
 }else if(t==='monochrome'){
  k.rect(0,phone?H*.18:0,phone?W*.32:W*.18,phone?5:9,p.ink);
 }else if(t==='matcha'){
  const top=phone?H*.17:Math.min(H*.14,110);
  k.path('M 0 0 L '+W+' 0 L '+W+' '+top+' Q '+W*.52+' '+top*1.55+' 0 '+top*.55+' Z','#B7C9A9',.82);
  k.path('M 0 '+H+' L 0 '+H*.91+' Q '+W*.42+' '+H*.95+' '+W+' '+H*.87+' L '+W+' '+H+' Z','#D2DCC7');
 }else if(t==='espresso'){
  if(phone||W<H){k.rect(0,0,W,H*.19,'#493126');k.rect(0,H*.94,W,H*.06,'#493126');}
  else{k.rect(0,0,W*.21,H,'#493126');k.rect(W*.21,0,3,H,'#78513C');}
 }else{
  k.gradientRect(0,0,W,H,'#F4FAFD','#C5DAE7');
  k.path('M 0 '+H*.09+' L '+W*.86+' 0 L '+W+' 0 L '+W+' '+H*.32+' L 0 '+H*.55+' Z','#FFFFFF',.54);
  k.path('M 0 '+H*.79+' L '+W+' '+H*.51+' L '+W+' '+H+' L 0 '+H+' Z','#B4D2E2',.48);
  k.rect(a.x-14,a.y-14,a.w+28,a.h+28,'#F8FCFF',.58);
 }
}
function surface(k,p,t,x,y,w,h,active,agenda){
 if(t==='paper-ink'){
  if(active&&agenda)k.rect(x,y,w,h,p.fill,.45);
  k.rect(x,y,w,active?2:1,active?p.accent:p.line);
  if(active)k.rect(x,y,3,h,p.accent);
 }else if(t==='monochrome'){
  if(active)k.rect(x,y,w,h,p.fill);
  else{k.rect(x,y,w,1,p.line);k.rect(x,y,1,h,p.line);}
 }else if(t==='matcha'){
  k.rect(x,y,w,h,active?p.fill:'#F3F5EA',active?1:.76);
  if(active)k.rect(x,y,w,4,p.accent);
 }else if(t==='espresso'){
  if(active){k.rect(x,y,w,h,p.fill);k.rect(x,y,4,h,p.accent);}
  else k.rect(x,y,w,1,p.line);
 }else{
  k.rect(x,y,w,h,active?p.fill:'#F0F7FA',active?1:.78);
  k.rect(x,y,w,1,'#FFFFFF');k.rect(x,y,1,h,'#FFFFFF');
  k.rect(x,y+h-1,w,1,p.line,.75);
  if(active)k.rect(x,y,3,h,p.accent);
 }
}
export function makeEssentialTheme(manifest){
 const t=manifest.base,p=palettes[t],phone=manifest.deviceMode==='phone-lock';
 if(!p)throw new Error('Unknown essential theme');
 return {...manifest,...(t==='paper-ink'||t==='espresso'?{fontFamily:'Georgia, Times New Roman, serif'}:{}),
 plan(r,m,defaultPlan){
  if(r.preferences.layoutStyle!=='auto')return defaultPlan(r,m);
  const wide=r.area.w/r.area.h>1.15;
  const preferred=(t==='paper-ink'||t==='espresso')?(wide?'split-agenda':'agenda'):'calendar';
  try{return defaultPlan({...r,preferences:{...r.preferences,layoutStyle:preferred}},m);}
  catch(e){if(!(e instanceof CapacityError))throw e;return defaultPlan(r,m);}
 },
 compose(r,l,k,m){
  const a=r.area,b=l.body;
  backdrop(k,r,p,t,phone);
  if(l.header){
   const h=l.header,size=Math.min(t==='monochrome'?68:58,h*.53);
   let tx=a.x,tw=a.w;
   if(t==='espresso'&&!phone&&r.W>r.H&&a.w>1000){tx+=Math.min(a.w*.20,220);tw=a.w-(tx-a.x);}
   if(t==='frost'){k.rect(a.x,a.y,a.w,h-12,'#FFFFFF',.72);tx+=14;tw-=28;}
   if(t==='monochrome'){k.rect(a.x,a.y,7,h-14,p.ink);tx+=20;tw-=20;}
   fit(k,m,r.label,tx,a.y+size+3,size,p.ink,700,tw,20);
   if(r.subtitle)fit(k,m,r.subtitle,tx,a.y+size+Math.min(27,h*.27),Math.min(20,h*.2),p.muted,400,tw);
   if(t==='paper-ink'||t==='espresso')k.rect(a.x,b.y-9,a.w,1,p.line);
   if(t==='matcha')k.rect(a.x,b.y-9,Math.min(a.w*.22,180),3,p.accent);
  }
  k.calendar(()=>{
   if(l.mode==='empty'){fit(k,m,'Select your examinations',b.x,b.y+32,26,p.ink,700,b.w);return;}
   if(l.mode==='calendar'){
    const pad=l.cellInset,cw=l.items[0].w,gap=l.columnGap;
    days.forEach((d,i)=>fit(k,m,d,b.x+i*(cw+gap)+pad,l.headerY+23,16,p.muted,700,cw-2*pad));
    for(const item of l.items){
     if(item.hiddenDay)continue;
     const {day,x,y,w,h}=item,active=day.exams.length>0;
     surface(k,p,t,x,y,w,h,active,false);
     const ink=active?p.on:p.muted;
     fit(k,m,dateLabel(day.date),x+pad,y+29,t==='monochrome'?28:23,ink,700,w-2*pad);
     blocks(k,item,x+pad,y+39,w-2*pad,ink,p.line);
    }
   }else{
    for(const item of l.items){
     const {x,y,w,h}=item;
     if(item.free){const sz=Math.min(16,h*.55);fit(k,m,item.label,x+2,y+sz+2,sz,p.muted,400,w-4,8);k.rect(x,y+h-1,w,1,p.line);continue;}
     surface(k,p,t,x,y,w,h,true,true);
     fit(k,m,item.label,x+12,y+28,Math.min(24,h*.35),p.on,700,item.dateW-16,10);
     k.rect(x+item.dateW,y+6,1,Math.max(0,h-12),p.line,.8);
     blocks(k,item,x+item.dateW+12,y+4,w-item.dateW-36,p.on,p.line);
    }
   }
  });
 }
 };
}
