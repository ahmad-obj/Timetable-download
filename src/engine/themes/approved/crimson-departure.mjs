import {studioOption} from '../../studio-appearance.mjs';
import {loadRaster} from '../../artwork.mjs';
import {dateLabel} from '../../layout.mjs';
import {silhouette} from './itachi-silhouette.mjs';
const ratio=2048/857,cream='#FFF2CB',ink='#211817',dim='#FFDCAC';
const rectangle=(x,y,w,h)=>`M${x} ${y} h${w} v${h} h${-w} Z`;
function artGeometry(r){const w=r.W,h=w/ratio;return {x:0,y:r.H-h,w,h,fit:'contain'};}
function geometry(r,kind){const a=r.area;if(kind==='crimson-departure')return {...a,w:Math.max(690,r.W*.43),h:a.h*.93};if(kind==='ritual-grid')return {...a,y:a.y+20,h:a.h*.77};return {...a,h:a.h*.99};}
function feather(k,x,y,s,flip=1,opacity=.88){const dx=n=>x+n*s*flip,dy=n=>y+n*s;k.path(`M${dx(0)} ${dy(0)} Q${dx(11)} ${dy(-11)} ${dx(29)} ${dy(-12)} L${dx(23)} ${dy(-6)} L${dx(31)} ${dy(-10)} Q${dx(23)} ${dy(1)} ${dx(5)} ${dy(3)} L${dx(-3)} ${dy(8)} L${dx(2)} ${dy(2)} Z`,'#231719',opacity);}
function caption(k,m,t,x,y,s,c,w,weight=700){while(s>12&&m(t,s,weight)>w)s--;k.text(t,x,y,s,c,weight,w);}
function brush(k,x,y,w,h,color,opacity=1,roughness=1){if(roughness===0){k.rect(x,y,w,h,color,opacity);return;}k.path(`M${x+4} ${y+5} L${x+w*.16} ${y+1} L${x+w*.39} ${y+4} L${x+w*.66} ${y+1} L${x+w-3} ${y+3} L${x+w} ${y+12} L${x+w-4} ${y+h*.55} L${x+w} ${y+h-5} L${x+w*.68} ${y+h-2} L${x+w*.43} ${y+h-4} L${x+4} ${y+h} L${x} ${y+h*.68} L${x+3} ${y+h*.3} Z`,color,opacity);}
export function makeDeparture(manifest){const kind=manifest.id,cut=kind==='crow-cut',ritual=kind==='ritual-grid';return {...manifest,fontFamily:'Georgia, Times New Roman, serif',
 async loadAssets(){return {hero:await loadRaster(new URL('../assets/approved/'+manifest.asset,import.meta.url))};},
 plan(r,m,defaultPlan){return defaultPlan({...r,area:geometry(r,kind)},m);},
 compose(r,l,k,m,assets){if(!assets.hero)throw Error('Approved artwork is missing');const art=artGeometry(r),a=geometry(r,kind),b=l.body;
 // The exact landscape is preserved, including the sun, torii and original crow flock.
 k.rect(0,0,r.W,r.H,'#ED4536');
 // Extend only the upper sky, smoothly approaching the original sampled red.
 if(art.y>0)k.gradientRect(0,0,r.W,art.y+.2,'#681F23','#EF4536');
 k.image(assets.hero,art.x,art.y,art.w,art.h,art);
 if(l.header){const hs=Math.min(ritual?58:70,l.header*.56);caption(k,m,r.label,a.x,a.y+hs,hs,cream,a.w);if(r.subtitle)caption(k,m,r.subtitle,a.x,a.y+hs+25,19,cream,a.w,400);k.path(`M${a.x} ${a.y+l.header-10} h${Math.min(a.w*.33,240)} l20 2 l-20 2 Z`,cream,.9);}
 const empty=l.items.filter(i=>!i.day?.exams.length&&!i.hiddenDay);
 k.calendar(()=>{
 if(l.mode==='empty'){caption(k,m,'Select your examinations',b.x,b.y+40,28,cream,b.w);return;}
 const pad=l.cellInset,cw=l.items[0].w,gap=l.columnGap;
 if(!ritual)k.rect(b.x-4,b.y-3,b.w+8,33,'#401D1C',.86);
 ['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,j)=>caption(k,m,d,b.x+j*(cw+gap)+pad,l.headerY+23,16,cream,cw-2*pad));
 for(const [i,item] of l.items.entries()){
  const {day,x,y,w,h}=item,active=day.exams.length>0;if(item.hiddenDay||(!cut&&!ritual&&day.outsideExamRange))continue;
  if(active){if(ritual||cut){brush(k,x,y,w,h,ink,cut?.91:.95,studioOption(r,'brushEdge',1,0,1));if(cut)k.path(`M${x+5} ${y+3} L${x+w*.73} ${y+2} L${x+w-5} ${y+5} L${x+w*.62} ${y+4} Z`,'#F4B17F',.8);}else {k.rect(x,y,w,h,'#361819',.94);k.rect(x,y,w,studioOption(r,'sunRule',2,0,6),'#F7AA72',.94);k.rect(x+w-1,y,1,h,'#F7AA72',.45);}}
  else if(!ritual){k.rect(x,y,w,h,'#54241F',cut?.19:.34);k.rect(x,y,w,1,'#FFD2A0',cut?.52:.48);k.rect(x+w-1,y,1,h,'#FFD2A0',.26);}
  else{k.rect(x,y,w,1,'#7C3329',.55);}
  // Empty-cell dates use a tiny dark backing; sunlight and feathers cannot reduce legibility.
  if(!active){const backing=Math.min(w-pad*2+4,Math.ceil(m(dateLabel(day.date),23,700))+10);if(cut||ritual)brush(k,x+pad-3,y+5,backing,27,'#47221D',.82);else k.rect(x+pad-2,y+6,backing,27,'#47221D',.78);}
  caption(k,m,dateLabel(day.date),x+pad,y+29,23,active?cream:dim,w-2*pad);
  if(!active){if(cut&&i%4===1&&h>60)feather(k,x+w*.72,y+h*.62,Math.min(1.15,w/95),i%2?1:-1,studioOption(r,'featherOpacity',.88,0,1));continue;}
  let by=y+h-pad-item.blocks.reduce((n,z)=>n+z.h,0);
  for(const [j,z] of item.blocks.entries()){if(j)k.rect(x+pad,by-2,w-2*pad,1,'#B87C62',.7);let yy=by;for(const t of z.lines){yy+=z.size;k.text(t,x+pad,yy,z.size,cream,700,w-2*pad);yy+=z.size*.23;}for(const t of z.times){yy+=z.timeSize;k.text(t,x+pad,yy,z.timeSize,dim,400,w-2*pad);yy+=z.timeSize*.25;}k.exam(z.exam.id);by+=z.h;}
 }
 });
 // Restore original foreground pixels only where the silhouette intersects EMPTY cells.
 // Active slots and dates remain unmasked for arbitrary cohorts, not just BCS-3J.
 if(cut&&empty.length){const outline=silhouette.map(([x,y],i)=>(i?'L':'M')+(art.x+x*art.w).toFixed(2)+' '+(art.y+y*art.h).toFixed(2)).join(' ')+' Z';
 const clear=empty.map(i=>{const gap=l.columnGap??0,captionWidth=Math.min(i.w,l.cellInset+Math.ceil(m(dateLabel(i.day.date),23,700))+14);return rectangle(i.x-gap/2,i.y+35,i.w+gap,Math.max(0,i.h-35+gap/2))+(i.w>captionWidth?rectangle(i.x+captionWidth,i.y-gap/2,i.w-captionWidth+gap/2,35+gap/2):'');}).join(' ');
 k.clip(clear,()=>k.clip(outline,()=>k.image(assets.hero,art.x,art.y,art.w,art.h,art)));
 }
 }
};}
