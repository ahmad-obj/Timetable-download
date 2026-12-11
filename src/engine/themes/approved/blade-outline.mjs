import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme,comicStage} from './shared.mjs';
export function makeBlade(manifest){const phone=manifest.deviceMode==='phone-lock';return makeArtTheme(manifest,{
 palette:{bg:'#000000',ink:'#F5F5F5',muted:'#B6B6B6',on:'#FFFFFF',time:'#D0D0D0',inner:'#5B5B5B'},titleSize:70,
 geometry(r){const a=r.area;if(phone){const y=Math.max(a.y,r.H*.34),h=y-20;return {area:{...a,y,h:a.y+a.h-y},art:{x:r.W-h*(2048/1151),y:0,w:h*(2048/1151),h,fit:'contain',align:'right'}};}return comicStage(r,{ratio:2048/1151,start:.60});},
 slot(k,{x,y,w,h},active,p,l,r){const tip=studioOption(r,'bladeTip',13,5,23);if(active){k.rect(x,y,w,h,'#171717');k.path(`M${x} ${y+2} L${x+w-tip} ${y+2} L${x+w} ${y+6} L${x+w-tip} ${y+4} H${x} Z`,'#F1F1F1');k.rect(x+2,y+h-3,w-4,1,'#5B5B5B');}else{k.path(`M${x} ${y} H${x+w-10} L${x+w} ${y+2} H${x} Z`,'#505050');}},
 heading(k,r,a,l){k.path(`M${a.x} ${a.y+l.header-13} H${a.x+Math.min(165,a.w-16)} l16 3 l-16 1 H${a.x} Z`,'#F5F5F5');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-31,a.w,1,'#505050');}
});}
