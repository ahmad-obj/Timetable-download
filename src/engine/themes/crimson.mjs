import {studioOption} from '../studio-appearance.mjs';
import {manifest} from './crimson-manifest.mjs';
import {loadRaster} from '../artwork.mjs';
import {dateLabel,wrap} from '../layout.mjs';
const bg='#090909',ink='#F2EEE7',quiet='#ABA39C',red='#EB5149',rule='#503332',lab='#F2BBAA';
export const theme={...manifest,
 async loadAssets(){return {hero:await loadRaster(new URL('./assets/crimson-knight.jpg',import.meta.url))};},
 plan(r,measure,defaultPlan){
  // Reserve a right-hand image column; keep the 7-column weekly grid fixed.
  const a=r.area;const reserved=Math.min(a.w*.30,460);return defaultPlan({...r,area:{...a,w:a.w-reserved}},measure);
 },
 compose(r,l,k,measure,assets){
  if(!assets?.hero)throw new Error('Prototype artwork is not installed');
  const a=r.area,b=l.body,right=b.x+b.w;
  k.rect(0,0,r.W,r.H,bg);
  // Cover, right-aligned, to retain the figure at the right of a landscape source.
  k.image(assets.hero,right+24,0,r.W-right-24,r.H,{fit:'cover',align:'right'});
  k.rect(right+7,a.y,2,a.h,rule);
  if(l.header){let size=Math.min(72,l.header*.57);while(size>30&&measure(r.label,size,700)>b.w)size-=2;
   const title=wrap(r.label,b.w,size,700,measure);if(!title||title.length!==1)throw new Error('Title too long');k.text(title[0],b.x,a.y+size,size,ink,700,b.w);
   if(r.subtitle)k.text(r.subtitle,b.x,a.y+size+26,18,quiet,400,b.w);
  }
  k.calendar(()=>{if(l.mode==='calendar'){
   const cw=l.items[0].w,p=l.cellInset,g=l.columnGap;
   ['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,i)=>k.text(d,b.x+i*(cw+g)+p,l.headerY+23,16,quiet,700,cw-2*p));
   for(const item of l.items){if(item.hiddenDay)continue;const {day,x,y,w,h}=item,active=day.exams.length>0;
    k.rect(x,y,w,active?studioOption(r,'sunRule',2,0,7):1,active?red:rule);
    let date=dateLabel(day.date);let size=23;while(size>16&&measure(date,size,700)>w-2*p)size--;
    k.text(date,x+p,y+29,size,active?red:quiet,700,w-2*p);
    let by=y+39;
    for(const block of item.blocks){let yy=by;for(const t of block.lines){yy+=block.size;k.text(t,x+p,yy,block.size,ink,700,w-2*p);yy+=block.size*.23;}
     for(const t of block.times){yy+=block.timeSize;k.text(t,x+p,yy,block.timeSize,quiet,400,w-2*p);yy+=block.timeSize*.25;}k.exam(block.exam.id);by+=block.h;
    }
   }
  }else k.text('Select your examinations',b.x,b.y+40,28,quiet,400,b.w);});
  k.rect(b.x,a.y+a.h-33,b.w,1,rule);k.text(r.exams.length+' examination slots',b.x,a.y+a.h-8,16,quiet,400,b.w);
 }
};
