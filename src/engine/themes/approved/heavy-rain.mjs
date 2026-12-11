import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme,splitStage} from './shared.mjs';
// Original: substantial but quiet matte panels, all exams treated equally.
const original={
 palette:{bg:'#10212C',ink:'#E5EEF2',muted:'#A3BBC8',on:'#E5EEF2',time:'#B8D0DB',inner:'#526B78'},
 geometry:r=>splitStage(r,{fraction:.36,align:'center'}),
 titleSize:68,
 frame(k,r,a){k.rect(a.x+a.w+4,0,2,r.H,'#415A68');},
 slot(k,{x,y,w,h},active,p,l,r){if(active){k.rect(x,y,w,h,'#1B3544');k.rect(x,y,w,studioOption(r,'sunRule',2,0,6),'#8DAEBE');}else k.rect(x,y,w,1,'#38505D');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-30,a.w,1,'#38505D');}
};
// Signature: rain-inspired slanted hairlines and no filled day boxes.
// Full and schedule-only use the same bespoke visual language; the latter has no title/footer.
const signature={
 palette:{bg:'#0B1821',ink:'#EAF3F7',muted:'#9FB6C6',on:'#F1F6F8',time:'#B5CCD8',inner:'#4A626F'},
 geometry:r=>splitStage(r,{fraction:.34,align:'center'}),
 titleSize:62,
 frame(k,r,a,art,l){if(l.header){const x=a.x+a.w+4;for(let j=0;j<9;j++)k.path(`M ${x} ${j*r.H/9} l 1 -4 l 0 42 l -1 4 Z`,'#557685');}},
 slot(k,{x,y,w,h},active,p,l,r){
  // Short angled streaks leave the whole-word text field unobstructed.
  const stroke=active?'#A5C0CC':'#405966';
  const options=r?.preferences.studioAppearance??{},slant=Number.isFinite(options.rainAngle)?Math.max(-8,Math.min(8,options.rainAngle)):-2,count=Number.isFinite(options.rainDensity)?Math.max(1,Math.min(3,Math.round(options.rainDensity))):1;
  for(let j=0;j<count;j++){const sx=x+2+j*1.6;k.path(`M ${sx} ${y} l 1 0 l ${slant} 31 l -1 0 Z`,stroke);k.path(`M ${sx} ${y+h-25} l 1 0 l ${slant} 25 l -1 0 Z`,stroke);}
  if(active)k.rect(x+5,y,w-5,1,'#6C8C9A');
 },
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-15,Math.min(a.w*.15,118),1,'#A5C0CC');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-30,Math.min(a.w*.16,120),1,'#557685');}
};
export const makeHeavyRain=manifest=>makeArtTheme(manifest,manifest.id==='heavy-rain-signature'?signature:original);
