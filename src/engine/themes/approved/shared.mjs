import {loadRaster} from '../../artwork.mjs';
import {dateLabel,wrap} from '../../layout.mjs';
// Art and schedule have independent layers. Layout coordinates are logical, not pixels.
export function splitStage(r,{side='right',fraction=.32,artFit='cover',align='center',inset=0}={}){
 const a=r.area, reserve=Math.min(a.w*fraction,a.w-730),w=a.w-reserve;
 const area={...a,x:side==='left'?a.x+reserve:a.x,w};
 const art=side==='left'?{x:0,y:inset,w:area.x-12,h:r.H-2*inset}:{x:area.x+w+12,y:inset,w:r.W-area.x-w-12,h:r.H-2*inset};
 return {area,art:{...art,fit:artFit,align}};
}
function fitLabel(k,measure,value,x,y,size,color,weight,width,floor=12){
 while(size>floor&&measure(value,size,weight)>width)size--;
 if(measure(value,size,weight)>width)throw Error('Caption cannot fit');
 k.text(value,x,y,size,color,weight,width);
}
export function makeArtTheme(manifest,direction){
 return {...manifest,
  async loadAssets(){return {hero:await loadRaster(new URL('../assets/approved/'+manifest.asset,import.meta.url))};},
  plan(r,measure,defaultPlan){return defaultPlan({...r,area:direction.geometry(r).area},measure);},
  compose(r,l,k,measure,assets){
   if(!assets.hero)throw Error('Approved artwork is missing');
   const {area:a,art}=direction.geometry(r),b=l.body,p=direction.palette;
   k.rect(0,0,r.W,r.H,p.bg);k.image(assets.hero,art.x,art.y,art.w,art.h,art);
   direction.frame?.(k,r,a,art,l);
   if(l.header){
    const titleSize=Math.min(direction.titleSize??76,Math.floor(l.header*.57));
    fitLabel(k,measure,r.label,a.x,a.y+titleSize,titleSize,p.ink,700,a.w,24);
    if(r.subtitle)fitLabel(k,measure,r.subtitle,a.x,a.y+titleSize+24,18,p.muted,400,a.w);
    direction.heading?.(k,r,a,l);
   }
   k.calendar(()=>{
    if(l.mode==='empty'){fitLabel(k,measure,'Select your examinations',b.x,b.y+40,28,p.ink,700,b.w);return;}
    const cw=l.items[0].w,pad=l.cellInset,gap=l.columnGap;
    ['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,j)=>fitLabel(k,measure,d,b.x+j*(cw+gap)+pad,l.headerY+23,16,p.muted,700,cw-2*pad));
    for(const item of l.items){
     if(item.hiddenDay||item.day.outsideExamRange)continue;
     const {day,x,y,w,h}=item,active=day.exams.length>0;
     direction.slot(k,item,active,p,l);
     const ink=active?p.on:p.muted;
     fitLabel(k,measure,dateLabel(day.date),x+pad,y+29,23,ink,700,w-2*pad);
     let by=y+h-pad-item.blocks.reduce((sum,block)=>sum+block.h,0);
     for(const [idx,block] of item.blocks.entries()){
      if(idx)k.rect(x+pad,by-2,w-2*pad,1,p.inner);
      let yy=by;
      for(const t of block.lines){yy+=block.size;k.text(t,x+pad,yy,block.size,ink,700,w-2*pad);yy+=block.size*.23;}
      for(const t of block.times){yy+=block.timeSize;k.text(t,x+pad,yy,block.timeSize,active?p.time:p.muted,400,w-2*pad);yy+=block.timeSize*.25;}
      k.exam(block.exam.id);by+=block.h;
     }
    }
   });
   if(l.header){direction.footer?.(k,r,a,l);fitLabel(k,measure,r.exams.length+' examination slots',a.x,a.y+a.h-8,16,p.muted,400,a.w);}
  }
 };
}
