import {studioOption} from '../studio-appearance.mjs';
import {loadRaster} from '../artwork.mjs';
import {dateLabel,wrap} from '../layout.mjs';
// The original art remains a separate raster. All calendar marks are live SVG.
const ratios={'knight-signal.jpg':2048/1174,'gotham-eclipse.jpg':2048/1147,'crimson-ledge.jpg':1920/1080,'silent-descent.jpg':1920/1080};
export function makeGothamTheme(manifest){
 const kind=manifest.base??manifest.id,p=manifest.palette,phone=manifest.deviceMode==='phone-lock';
 function geometry(r){
  const a=r.area,W=r.W,H=r.H;
  if(phone){const y=Math.max(a.y,H*.33);const top=kind==='crimson-ledge'?0:H*.095;return {area:{...a,y,h:a.y+a.h-y},hero:{x:0,y:top,w:W,h:y-top-16,fit:kind==='crimson-ledge'?'cover':'contain',align:kind==='crimson-ledge'?'right':'center'}};}
  const heroH=kind==='silent-descent'?H*.62:H*.73,heroW=heroH*ratios[manifest.art];
  if(kind==='knight-signal'){
   const x=Math.max(a.x,heroW*.37+30);return {area:{...a,x,w:a.x+a.w-x},hero:{x:0,y:H-heroH,w:heroW,h:heroH,fit:'contain',align:'left'}};
  }
  if(kind==='gotham-eclipse'){
   const reserve=Math.min(W*.34,650),right=a.x+a.w-reserve;return {area:{...a,w:right-a.x},hero:{x:right+20,y:0,w:W-right-20,h:H,fit:'cover',align:'center'}};
  }
  const right=Math.min(a.x+a.w,W-heroW*(kind==='silent-descent'?.52:.37)-22);
  return {area:{...a,w:right-a.x},hero:{x:W-heroW,y:kind==='silent-descent'?0:H-heroH,w:heroW,h:heroH,fit:'contain',align:'right'}};
 }
 return {...manifest,
  async loadAssets(){return {hero:await loadRaster(new URL('./assets/'+manifest.art,import.meta.url))};},
  plan(r,measure,defaultPlan){return defaultPlan({...r,area:geometry(r).area},measure);},
  compose(r,l,k,measure,assets){
   if(!assets.hero)throw Error('Local artwork is not installed');
   const {area:a,hero}=geometry(r),b=l.body;
   k.rect(0,0,r.W,r.H,p.bg);k.image(assets.hero,hero.x,hero.y,hero.w,hero.h,hero);
   // The calendar field never crosses the character silhouette. The pale artwork's diagonal is retained above it.
   
   if(l.header){let s=Math.min(phone?70:80,l.header*.59);while(s>26&&measure(r.label,s,700)>a.w)s-=2;
    const lines=wrap(r.label,a.w,s,700,measure);if(!lines||lines.length!==1)throw Error('Title cannot fit');
    k.text(lines[0],a.x,a.y+s,s,p.ink,700,a.w);
    if(r.subtitle){let sub=19;while(sub>14&&measure(r.subtitle,sub,400)>a.w)sub--;k.text(r.subtitle,a.x,a.y+s+24,sub,p.muted,400,a.w);}
   }
   k.calendar(()=>{if(kind==='silent-descent')k.rect(b.x,b.y,b.w,b.h,p.bg);
   if(l.mode==='calendar'){
    const cw=l.items[0].w,i=l.cellInset,g=l.columnGap;
    ['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,j)=>k.text(d,b.x+j*(cw+g)+i,l.headerY+23,16,p.muted,700,cw-2*i));
    for(const item of l.items){if(item.hiddenDay||item.day.outsideExamRange)continue;const {day,x,y,w,h}=item,active=day.exams.length>0;
     const filled=active&&(kind==='knight-signal'||kind==='gotham-eclipse');
     const fill=p.active,ink=filled?p.on:p.ink,quiet=filled?ink:p.muted;
     if(filled){k.rect(x,y,w,h,fill);const edge=studioOption(r,'signalBorder',0,0,5);if(edge){k.rect(x,y,w,edge,p.on);k.rect(x,y+h-edge,w,edge,p.on);}}else if(active&&kind==='silent-descent'){k.rect(x,y,w,studioOption(r,'gothamRule',3,1,8),p.ink);k.rect(x+i,y+h-i,w-2*i,1,p.rule);}else if(active&&kind==='crimson-ledge'){k.rect(x,y,w,studioOption(r,'gothamRule',3,1,8),p.ink);k.rect(x,y,2,h,p.ink);}else k.rect(x,y,w,1,p.rule);
     const date=dateLabel(day.date);let ds=23;while(ds>16&&measure(date,ds,700)>w-2*i)ds--;
     k.text(date,x+i,y+29,ds,active?ink:p.muted,700,w-2*i);
     const sum=item.blocks.reduce((v,z)=>v+z.h,0);let by=y+h-i-sum;
     for(const [idx,block] of item.blocks.entries()){
      if(idx)k.rect(x+i,by-3,w-2*i,1,filled?quiet:p.rule);
      let yy=by;for(const t of block.lines){yy+=block.size;k.text(t,x+i,yy,block.size,ink,700,w-2*i);yy+=block.size*.23;}
      for(const t of block.times){yy+=block.timeSize;k.text(t,x+i,yy,block.timeSize,quiet,400,w-2*i);yy+=block.timeSize*.25;}
      k.exam(block.exam.id);by+=block.h;
     }
    }
   }else k.text('Select your examinations',b.x,b.y+40,28,p.ink,700,b.w);});
   // Keep the schedule-only variant free from heading and decorative labels; retain necessary metadata.
   if(l.header){k.rect(b.x,a.y+a.h-33,b.w,1,p.rule);k.text(r.exams.length+' examination slots',b.x,a.y+a.h-8,16,p.muted,400,b.w);}
  }
 };
}
