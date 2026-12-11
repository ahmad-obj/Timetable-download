import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme} from './shared.mjs';
export const makeWinter=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#080B1C',ink:'#F1F7FF',muted:'#A7C2E7',on:'#ECF6FF',time:'#C2D9F3',inner:'#4C719B'},titleSize:67,
 geometry(r){const a=r.area,w=Math.max(730,a.w*.62);return {area:{...a,w},art:{x:a.x+w+12,y:0,w:r.W-a.x-w-12,h:r.H,fit:'cover',align:'center'}};},
 slot(k,{x,y,w,h},active,p,l,r){if(active){k.rect(x,y,w,h,'#182A4C');k.rect(x,y,w,studioOption(r,'neonEdge',2,0,6),'#A6C9FF');k.rect(x+w-2,y,2,h,'#466E9F');}else{k.rect(x,y,w,1,'#2B456D');k.rect(x,y,1,8,'#A6C9FF');}},
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,a.w,1,'#769CC9');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-31,a.w,1,'#2B456D');}
});
