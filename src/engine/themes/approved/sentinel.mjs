import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme,comicStage} from './shared.mjs';
export const makeSentinel=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#AECEDD',ink:'#102B3A',muted:'#294957',on:'#F7FCFC',time:'#D7E9EF',inner:'#6B8A99'},
 geometry:r=>comicStage(r,{ratio:1.7777777777777777,start:0.55,phone:manifest.deviceMode==='phone-lock'}),titleSize:76,
 slot(k,{x,y,w,h},active,p,l,r){
  // Classic comic-caption frames with crisp cream keyline and tiny red index tab.
  if(active){k.rect(x,y,w,h,'#102D40');k.rect(x+2,y+2,w-4,1,'#D9E8ED');k.rect(x+2,y+h-3,w-4,1,'#D9E8ED');const tab=studioOption(r,'indexTab',6,0,10);if(tab)k.rect(x+w-tab-2,y+2,tab,8,'#D71A24');}
  else {k.rect(x,y,w,1,'#7293A2');}
 },
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,Math.min(92,a.w),4,'#D71A24');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-30,a.w,1,'#7293A2');}
});
