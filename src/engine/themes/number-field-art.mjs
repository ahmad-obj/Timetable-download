import {displayOutline} from './playbill-outlines.mjs';
import {modularGlyphs} from './grid-type-glyphs.mjs';
// Original deterministic numeric field. The macro contour is a real display
// numeral outline; each micro glyph is a selected exam day digit.
function flatten(g,s){
 const rings=[];let ring=[],last=[0,0],first=[0,0];
 const map=([x,y])=>[(x-g.left)*s,(y-g.top)*s];
 for(const [op,pts] of g.ops){
  if(op===0){if(ring.length)rings.push(ring);last=map(pts[0]);first=last;ring=[last];}
  else if(op===1){last=map(pts[0]);ring.push(last);}
  else if(op===2||op===3){
   const p=pts.map(map),a=last;
   const steps=Math.max(8,Math.ceil(p.reduce((n,q,i)=>n+Math.hypot(q[0]-(i?p[i-1]:a)[0],q[1]-(i?p[i-1]:a)[1]),0)/8));
   for(let j=1;j<=steps;j++){const t=j/steps,u=1-t;ring.push(op===2?[u*u*a[0]+2*u*t*p[0][0]+t*t*p[1][0],u*u*a[1]+2*u*t*p[0][1]+t*t*p[1][1]]:[u*u*u*a[0]+3*u*u*t*p[0][0]+3*u*t*t*p[1][0]+t*t*t*p[2][0],u*u*u*a[1]+3*u*u*t*p[0][1]+3*u*t*t*p[1][1]+t*t*t*p[2][1]]);}
   last=p.at(-1);
  }else if(op===4){if(ring.length){ring.push(first);rings.push(ring);}ring=[];last=first;}
 }
 if(ring.length)rings.push(ring);return rings;
}
function inside(rings,x,y){let hit=false;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[c,d]=r[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;}
export function fieldRecipe(count,dates,box){
 if(!Number.isInteger(count)||count<1||!dates.length)throw Error('Invalid Number Field input');
 const value=String(count).padStart(2,'0'),g=displayOutline(value,1,0);
 const s=Math.min(box.w/(g.right-g.left),box.h/(g.bottom-g.top));
 const w=(g.right-g.left)*s,h=(g.bottom-g.top)*s,x=box.x+(box.w-w)/2,y=box.y+(box.h-h)/2;
 const rings=flatten(g,s),step=Math.max(8,Math.min(w,h)/39,Math.sqrt(w*h/2800)),micro=step*.79;
 const pool=[...dates.map(d=>d.slice(-2)).join('')],rows=[];
 for(let row=0;row<Math.floor(h/step);row++){
  let str='';const cy=(row+.5)*step;
  for(let col=0;col<Math.floor(w/step);col++){
   const cx=(col+.5+(row%2)*.35)*step;
   const samples=[[0,0],[-.29,-.32],[.29,-.32],[-.29,.32],[.29,.32]];
   const n=samples.filter(([a,b])=>inside(rings,cx+a*step,cy+b*step)).length;
   if(n<2||cx+micro*.5>w){str+=' ';continue;}
   let seed=Math.imul(row+1,0x9e3779b1)^Math.imul(col+1,0x85ebca6b);seed=Math.imul(seed^(seed>>>16),0x7feb352d);seed=Math.imul(seed^(seed>>>15),0x846ca68b);const digit=pool[((seed^(seed>>>16))>>>0)%pool.length];str+=n>=4?digit:String.fromCharCode(65+Number(digit));
  }
  rows.push(str);
 }
 return {value,x,y,step,micro,rows};
}
const f=n=>Number(n.toFixed(3));
export function fieldPaths(recipe){
 const {x,y,step,micro,rows}=recipe,cache=Array.from({length:10},(_,i)=>modularGlyphs(String(i),micro,micro)),paths=['',''];let count=0;
 for(const [row,str] of rows.entries())for(const [col,c] of [...str].entries()){
  if(c===' ')continue;const edge=c>='A',d=edge?c.charCodeAt(0)-65:Number(c),g=cache[d];
  const gx=x+(col+.5+(row%2)*.35)*step-g.width/2,gy=y+(row+.5)*step-g.height/2;
  paths[Number(edge)]+=g.paths.map(r=>'M '+r.map(([u,v])=>f(gx+u*g.scale)+' '+f(gy+v*g.scale)).join(' L ')+' Z').join(' ')+' ';count++;
 }
 return {solid:paths[0].trim(),edge:paths[1].trim(),count};
}
