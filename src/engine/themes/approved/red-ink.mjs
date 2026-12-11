import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme,comicStage} from './shared.mjs';
export const makeRedInk=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#D03143',ink:'#FFF4E9',muted:'#FFE2DA',on:'#FFFFFF',time:'#F9D8D7',inner:'#8C5B63'},
 geometry:r=>comicStage(r,{ratio:1.7777777777777777,start:0.675,phone:manifest.deviceMode==='phone-lock'}),titleSize:80,
 slot(k,{x,y,w,h},active,p,l,r){
  // Offset ink shadow and a cut-corner caption shape, not a generic card.
  if(active){const off=studioOption(r,'inkOffset',3,0,9),cut=studioOption(r,'cornerCut',8,2,15);if(off)k.rect(x+off,y+off,w-off,h-off,'#852133');k.path(`M ${x} ${y} h ${w-cut} l ${cut} ${cut} v ${h-cut-3} h ${-w} Z`,'#181519');k.rect(x,y,4,h-3,'#F8D0C8');}
  else {k.rect(x,y,w,1,'#8C2536');k.rect(x,y,1,17,'#8C2536');}
 },
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,3,'#171317');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-30,a.w,2,'#171317');}
});
