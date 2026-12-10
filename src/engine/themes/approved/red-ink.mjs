import {makeArtTheme,splitStage} from './shared.mjs';
export const makeRedInk=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#CC2944',ink:'#FFF4E9',muted:'#FFE2DA',on:'#FFFFFF',time:'#F9D8D7',inner:'#8C5B63'},
 geometry:r=>splitStage(r,{fraction:.33,align:'right'}),titleSize:80,
 frame(k,r,a){k.rect(0,0,r.W,9,'#171317');k.rect(a.x+a.w+3,0,3,r.H,'#171317');},
 slot(k,{x,y,w,h},active){
  // Offset ink shadow and a cut-corner caption shape, not a generic card.
  if(active){k.rect(x+3,y+3,w-3,h-3,'#852133');k.path(`M ${x} ${y} h ${w-8} l 8 8 v ${h-11} h ${-w} Z`,'#181519');k.rect(x,y,4,h-3,'#F8D0C8');}
  else {k.rect(x,y,w,1,'#8C2536');k.rect(x,y,1,17,'#8C2536');}
 },
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,3,'#171317');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-30,a.w,2,'#171317');}
});
