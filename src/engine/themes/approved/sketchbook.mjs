import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme,comicStage} from './shared.mjs';
export const makeSketchbook=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#FDFFF9',ink:'#24282A',muted:'#505451',on:'#24282A',time:'#464847',inner:'#C56B69'},
 geometry:r=>comicStage(r,{ratio:1.6,start:0.59,phone:manifest.deviceMode==='phone-lock'}),titleSize:63,
 slot(k,{x,y,w,h},active,p,l,r){
  // Construction marks: faint pencil rules, red corner registration crosses.
  if(active){k.rect(x,y,w,h,'#F0EFE6');k.rect(x,y,w,1.5,'#D34448');k.rect(x,y+h-1,w,1,'#B8B9B2');k.rect(x,y,1,h,'#B8B9B2');k.rect(x+w-1,y,1,h,'#B8B9B2');const marks=studioOption(r,'registrationMarks',1,0,1);k.rect(x+w-9,y+5,5,1,'#D34448',marks);k.rect(x+w-7,y+3,1,5,'#D34448',marks);}
  else {k.rect(x,y,w,1,'#D9D9D1');k.rect(x,y,1,10,'#D34448');}
 },
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-11,Math.min(180,a.w),1,'#D34448');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-30,a.w,1,'#B8B9B2');}
});
