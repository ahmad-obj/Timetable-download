import {studioOption} from '../../studio-appearance.mjs';
import {makeArtTheme} from './shared.mjs';
// A separate black ink field continues the composition instead of cropping the
// figure to make room. White keylines join the paper and ink visual language.
export const makeShrine=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#080808',ink:'#F5F3ED',muted:'#BEBBB5',on:'#F8F5EF',time:'#CCC8C0',inner:'#77736E'},titleSize:68,
 geometry(r){const a=r.area,w=Math.max(760,Math.min(a.w*.60,a.w-340)),x=a.x+w+34;return {area:{...a,w},art:{x,y:0,w:r.W-x,h:r.H,fit:'contain',align:'center'}};},
 frame(k,r,a,art){k.rect(art.x-14,0,3,r.H,'#F5F3ED');k.rect(art.x-8,0,1,r.H,'#77736E');},
 slot(k,{x,y,w,h},active,p,l,r){if(active){const c=studioOption(r,'cornerCut',9,2,18);k.path(`M${x} ${y} H${x+w-c} L${x+w} ${y+c} V${y+h} H${x} Z`,'#333231');k.rect(x,y,3,h,'#F5F3ED');k.rect(x+7,y+5,w-18,1,'#77736E');}else {k.rect(x,y,w,1,'#53504C');k.rect(x,y,1,14,'#A6A19A');}},
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,a.w,2,'#F5F3ED');k.rect(a.x,a.y+l.header-8,Math.min(a.w*.20,120),1,'#BEBBB5');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-31,a.w,1,'#53504C');}
});
