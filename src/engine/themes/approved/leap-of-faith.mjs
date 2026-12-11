import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme} from './shared.mjs';
export function makeLeap(manifest){const phone=manifest.deviceMode==='phone-lock';return makeArtTheme(manifest,{
 palette:{bg:'#091A35',ink:'#E4F1FF',muted:'#AECBE5',on:'#F5F8FF',time:'#BCD3F2',inner:'#506F96'},titleSize:70,
 geometry(r){const a=r.area;if(phone){const y=Math.max(a.y,r.H*.31);return {area:{...a,y,h:a.y+a.h-y},art:{x:0,y:0,w:r.W,h:y-18,fit:'cover',align:'center'}};}const reserve=Math.min(a.w*.31,a.w-730),w=a.w-reserve;return {area:{...a,w},art:{x:a.x+w+18,y:0,w:r.W-a.x-w-18,h:r.H,fit:'cover',align:'center'}};},
 slot(k,{x,y,w,h},active,p,l,r){if(active){k.rect(x,y,w,h,'#16365E');k.rect(x,y,3,h,'#8AAFE8');const tab=studioOption(r,'indexTab',11,0,18);if(tab)k.rect(x+w-tab,y,tab,3,'#E65778');}else{k.rect(x,y,w,1,'#466487');}},
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,Math.min(a.w*.22,125),3,'#E65778');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-31,a.w,1,'#466487');}
});}
