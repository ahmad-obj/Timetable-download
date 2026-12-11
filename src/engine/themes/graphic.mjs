import {studioOption} from '../studio-appearance.mjs';
import {makePrintEdition} from './print-editions.mjs';
import {dateLabel,wrap} from '../layout.mjs';
const palettes={cobalt:{bg:'#243ACB',ink:'#FFFFFF',muted:'#CCD5FF',rule:'#1C2D9F',fill:'#FFFFFF',on:'#15255F',quiet:'#344785'},redline:{bg:'#F4ECDD',ink:'#161513',muted:'#5A5045',rule:'#BFB4A1',fill:'#161513',on:'#FFFFFF',quiet:'#E0D4C1'},solar:{bg:'#101D25',ink:'#F4DFB1',muted:'#ADBEBD',rule:'#34444A',fill:'#E5BA70',on:'#182529',quiet:'#394447'}};
export function makeGraphicTheme(manifest){
 if(['brutalism','modernist'].includes(manifest.base))return makePrintEdition(manifest);
 const type=manifest.base,p=palettes[type],phone=manifest.deviceMode==='phone-lock';
 if(!p)throw Error('Unsupported graphic edition: '+manifest.id);
 function geometry(r){const a=r.area;if(type==='solar'&&!phone){const reserve=Math.min(r.W*.26,420);return {...a,w:a.w-reserve};}return a;}
 return {...manifest,
 plan(r,measure,defaultPlan){return defaultPlan({...r,area:geometry(r)},measure);},
 compose(r,l,k,measure){const a=geometry(r),b=l.body;
  k.rect(0,0,r.W,r.H,p.bg);
  if(type==='solar'){
   const rad=phone?Math.min(r.W*.19,r.H*.09):Math.min(r.W*.13,r.H*.19),cx=phone?r.W*.87:r.W-rad-30,cy=phone?r.H*.145:r.H*.39;
   k.circle(cx,cy,rad,'#E5BA70');
   // A stepped woodcut horizon, kept outside the default calendar field.
   const x=phone?0:b.x+b.w+18,y=phone?Math.min(r.area.y-12,cy+rad*.7):cy+rad*.20,w=r.W-x;
   for(let j=0;j<5;j++){const yy=y+j*(phone?12:24);k.rect(x,yy,w,phone?5:9,j%2?'#31414A':'#101D25');}
   if(!phone){const bottom=r.H-36;for(let i=0;i<7;i++){const yy=bottom-i*19;k.rect(x,yy,w,2,'#34444A');}}
  }
  if(type==='redline'){k.rect(0,0,r.W,13,'#B52722');k.rect(r.W-17,0,17,r.H,'#B52722');}
  if(l.header){let sz=Math.min(type==='redline'?86:76,l.header*.57);while(sz>28&&measure(r.label,sz,700)>a.w)sz--;const line=wrap(r.label,a.w,sz,700,measure);if(!line||line.length!==1)throw Error('Title too long');k.text(line[0],a.x,a.y+sz,sz,p.ink,700,a.w);if(r.subtitle){let n=20;while(n>14&&measure(r.subtitle,n,400)>a.w)n--;k.text(r.subtitle,a.x,a.y+sz+24,n,p.muted,400,a.w);}}
  k.calendar(()=>{
   if(l.mode==='empty'){k.text('Select your examinations',b.x,b.y+42,28,p.ink,700,b.w);return;}
   const cw=l.items[0].w,pad=l.cellInset,gap=l.columnGap;
   ['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,i)=>k.text(d,b.x+i*(cw+gap)+pad,l.headerY+23,16,p.muted,700,cw-2*pad));
   for(const item of l.items){if(item.hiddenDay||item.day.outsideExamRange)continue;const {day,x,y,w,h}=item,active=day.exams.length>0,ink=active?p.on:p.muted;
    if(type==='cobalt')k.rect(x,y,w,h,active?p.fill:p.rule,active?1:studioOption(r,'quietFill',1,0,1));
    if(type==='redline'){if(active){k.rect(x,y,w,h,p.fill);k.rect(x,y,w,studioOption(r,'sunRule',4,0,8),'#B52722');}else k.rect(x,y,w,1,p.rule);}
    if(type==='solar'){if(active)k.rect(x,y,w,h,p.fill);else {const rule=studioOption(r,'sunRule',1,0,5);k.rect(x,y,w,rule,p.rule);k.rect(x,y,rule,h,p.rule);}}
    const date=dateLabel(day.date);let ds=24;while(ds>14&&measure(date,ds,700)>w-2*pad)ds--;k.text(date,x+pad,y+29,ds,ink,700,w-2*pad);
    let by=y+h-pad-item.blocks.reduce((n,z)=>n+z.h,0);
    for(const [idx,block] of item.blocks.entries()){
     if(idx)k.rect(x+pad,by-2,w-2*pad,1,active?p.quiet:p.rule);
     let yy=by;for(const t of block.lines){yy+=block.size;k.text(t,x+pad,yy,block.size,ink,700,w-2*pad);yy+=block.size*.23;}
     for(const t of block.times){yy+=block.timeSize;k.text(t,x+pad,yy,block.timeSize,ink,400,w-2*pad);yy+=block.timeSize*.25;}
     k.exam(block.exam.id);by+=block.h;
    }
   }
  });
  if(l.header){k.rect(a.x,a.y+a.h-32,a.w,1,p.rule);k.text(r.exams.length+' examination slots',a.x,a.y+a.h-8,16,p.muted,400,a.w);}
 }
 };
}
