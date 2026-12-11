import {makeArtTheme} from './shared.mjs';
export function makeBlade(manifest){const phone=manifest.deviceMode==='phone-lock';return makeArtTheme(manifest,{
 palette:{bg:'#000000',ink:'#F5F5F5',muted:'#B6B6B6',on:'#FFFFFF',time:'#D0D0D0',inner:'#5B5B5B'},titleSize:70,
 geometry(r){const a=r.area;if(phone){const y=Math.max(a.y,r.H*.32);return {area:{...a,y,h:a.y+a.h-y},art:{x:0,y:r.H*.035,w:r.W,h:y-r.H*.035-22,fit:'contain',align:'center'}};}const w=Math.max(760,a.w*.60),x=a.x+w+20;return {area:{...a,w},art:{x,y:0,w:r.W-x,h:r.H,fit:'contain',align:'center'}};},
 slot(k,{x,y,w,h},active){if(active){k.rect(x,y,w,h,'#171717');k.path(`M${x} ${y+2} L${x+w-13} ${y+2} L${x+w} ${y+6} L${x+w-13} ${y+4} H${x} Z`,'#F1F1F1');k.rect(x+2,y+h-3,w-4,1,'#5B5B5B');}else{k.path(`M${x} ${y} H${x+w-10} L${x+w} ${y+2} H${x} Z`,'#505050');}},
 heading(k,r,a,l){k.path(`M${a.x} ${a.y+l.header-13} H${a.x+Math.min(165,a.w-16)} l16 3 l-16 1 H${a.x} Z`,'#F5F5F5');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-31,a.w,1,'#505050');}
});}
