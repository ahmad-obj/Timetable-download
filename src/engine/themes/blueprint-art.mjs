// Original vector photogram. No photographic or external font assets.
const f=n=>Number(n.toFixed(3));
const point=(x,y)=>f(x)+' '+f(y);
function frond(k,box,ox,oy,angle,len,ink,opacity){
 const {x,y,w,h}=box,scale=Math.min(w,h*.55),c=Math.cos(angle),s=Math.sin(angle);
 const map=(u,v)=>point(x+w*ox+scale*(u*c-v*s),y+h*oy+scale*(u*s+v*c));
 const L=len,curve=t=>.10*t*t;
 let path='M '+map(-.009,0)+' Q '+map(.04,-L*.47)+' '+map(curve(1),-L)+' Q '+map(.055,-L*.47)+' '+map(.009,0)+' Z ';
 for(let i=0;i<14;i++){
  const t=.12+i*.058,cy=-L*t,cx=curve(t),width=.28*Math.sin(Math.PI*(t*.92+.04))*(1-t*.40);
  for(const side of [-1,1]){
   const cy2=cy+(side===1?.012:0),u=side*width,v=-.14*(1-t)-.025;
   path+='M '+map(cx,cy2)+' Q '+map(cx+u*.54,cy2+v*.06)+' '+map(cx+u,cy2+v)+' Q '+map(cx+u*.44,cy2+v-.026)+' '+map(cx,cy2-.019)+' Z ';
  }
 }
 k.path(path.trim(),ink,opacity);
}
export function exposure(k,box){
 const {x,y,w,h}=box;k.rect(x,y,w,h,'#103F6A');
 k.gradientRect(x,y,w,h,'#185D8B','#103C67');
 // Soft diagonal exposure traces with nested transparent bands.
 for(let i=0;i<11;i++){const d=i*2.1;const p='M '+point(x,y+h*.18+d)+' Q '+point(x+w*.44,y+h*.23+d)+' '+point(x+w,y+h*.61+d)+' L '+point(x+w,y+h*.64+d)+' Q '+point(x+w*.45,y+h*.27+d)+' '+point(x,y+h*.21+d)+' Z';k.path(p,'#8BBCCF',.025);}
 // Fine stochastic paper grain, generated in one bounded path.
 let d='',seed=1831;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<850;i++){const px=x+3+rand()*(w-6),py=y+3+rand()*(h-6),z=.25+rand()*.7;d+='M '+point(px,py)+' h '+f(z)+' v '+f(z)+' h -'+f(z)+' Z ';}
 k.path(d.trim(),'#E0E6D9',.14);
 // Layered contact shadows, then sharper exposed leaf silhouettes.
 frond(k,box,.30,.94,-.29,1.60,'#A0C9D0',.40);
 frond(k,box,.65,.90,.33,1.53,'#B8D8D7',.53);
 frond(k,box,.42,.92,-.08,1.83,'#F0F1DF',.93);
 k.rect(x+6,y+6,w-12,1,'#E5EADB',.45);k.rect(x+6,y+h-7,w-12,1,'#E5EADB',.45);
 k.rect(x+6,y+6,1,h-12,'#E5EADB',.45);k.rect(x+w-7,y+6,1,h-12,'#E5EADB',.45);
}
