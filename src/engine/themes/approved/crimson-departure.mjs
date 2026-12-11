import {makeArtTheme} from './shared.mjs';
// Keep the crow-filled sky and silhouette intact in a right-hand art field.
// The calendar has its own warm dusk field, with light, readable ink rules.
export const makeDeparture=manifest=>makeArtTheme(manifest,{
 palette:{bg:'#30131B',ink:'#FFE1BA',muted:'#EBA993',on:'#FFE7C9',time:'#F4BDA4',inner:'#90524B'},titleSize:74,
 geometry(r){const a=r.area,w=Math.max(760,a.w*.58),x=a.x+w+24;return {area:{...a,w},art:{x,y:0,w:r.W-x,h:r.H,fit:'contain',align:'center'}};},
 frame(k,r,a,art){k.rect(art.x-6,0,2,r.H,'#C95A45');},
 slot(k,{x,y,w,h},active){if(active){k.rect(x,y,w,h,'#56262C');k.rect(x,y,w,2,'#F8B486');k.path(`M${x+w-17} ${y+4} l17 0 v14 Z`,'#EA7850');}else{k.rect(x,y,w,1,'#925449');}},
 heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,Math.min(145,a.w),3,'#F8B486');},
 footer(k,r,a){k.rect(a.x,a.y+a.h-31,a.w,1,'#925449');}
});
