// All artwork is deterministic, original SVG geometry. No image assets or random runtime state.
const TAU=Math.PI*2,round=v=>Math.round(v*100)/100;
const polygon=pts=>'M '+pts.map(([x,y])=>round(x)+' '+round(y)).join(' L ')+' Z';
const clipBox=(k,b,draw)=>k.clip(polygon([[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]]),draw);
function stroke(k,pts,width,color,opacity=1,closed=false){
 // A ribbon approximates a constant-width plotted line, within the scene's safe path API.
 if(pts.length<2)return;const a=[],b=[];
 for(let i=0;i<pts.length;i++){
  const prev=pts[closed?(i-1+pts.length)%pts.length:Math.max(0,i-1)],next=pts[closed?(i+1)%pts.length:Math.min(pts.length-1,i+1)];
  const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1,ox=-dy/len*width/2,oy=dx/len*width/2;
  a.push([pts[i][0]+ox,pts[i][1]+oy]);b.push([pts[i][0]-ox,pts[i][1]-oy]);
 }
 if(closed){k.path(polygon(a)+ ' '+polygon(b.reverse()),color,opacity);}else k.path(polygon([...a,...b.reverse()]),color,opacity);
}
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function topography(k,b){
 const {x,y,w,h}=b;k.rect(x,y,w,h,'#E1CDA6');
 clipBox(k,b,()=>{
  // Level sets of F(r,theta)=r/(1 + harmonic angular variation), warped into an elongated map.
  for(const [cx,cy,stretch,phase] of [[x+w*.39,y+h*.57,1.16,.4],[x+w*1.13,y+h*.04,.86,2.2]]){
   for(let i=1;i<=25;i++){
    const radius=i*Math.min(w,h)*.033;
    const pts=Array.from({length:80},(_,j)=>{const t=j/80*TAU,rr=radius*(1+.16*Math.cos(3*t+phase)+.085*Math.sin(5*t+phase)+.08*Math.cos(2*t-phase));return [cx+rr*Math.cos(t)*stretch,cy+rr*Math.sin(t)/stretch];});
    stroke(k,pts,i%5===0?2.3:.9,i%5===0?'#925432':'#A98C59',.91,true);
   }
  }
  const q=Math.min(w,h)*.035;
  for(const [px,py] of [[x+w*.39,y+h*.57],[x+w*.82,y+h*.18]]){k.rect(px-q,py-.7,q*2,1.4,'#71462E');k.rect(px-.7,py-q,1.4,q*2,'#71462E');k.circle(px,py,2.5,'#71462E');}
 });
}
export function orbit(k,b){
 const {x,y,w,h}=b,cx=x+w*.51,cy=y+h*.52,u=Math.min(w,h);k.rect(x,y,w,h,'#101D35');
 clipBox(k,b,()=>{
  // Kepler-style elliptical trajectories with a shared focus; controlled rotated planes.
  for(let j=0;j<7;j++){
   const angle=-.68+j*.225,major=u*(.26+j*.032),minor=major*(.42+j*.043),focus=Math.sqrt(major*major-minor*minor)*.32;
   const point=t=>{const a=t*TAU,xx=major*Math.cos(a)-focus,yy=minor*Math.sin(a);return [cx+xx*Math.cos(angle)-yy*Math.sin(angle),cy+xx*Math.sin(angle)+yy*Math.cos(angle)];};
   stroke(k,Array.from({length:96},(_,i)=>point(i/96)),j===3?2.3:1.1,j===3?'#E6B876':'#AABDD6',.93,true);
   if(j%2===0){const [px,py]=point(.10+j*.113);k.circle(px,py,j===4?6:3.8,j===4?'#E6B876':'#E8E7D7');}
  }
  k.circle(cx,cy,u*.047,'#E6B876');k.circle(cx,cy,u*.023,'#101D35');
  for(let j=0;j<5;j++){k.rect(x+w*.07+j*9,y+h*.92,4,1.4,'#7890B2');}
 });
}
export function wireframe(k,b){
 const {x,y,w,h}=b;k.rect(x,y,w,h,'#1638B5');
 clipBox(k,b,()=>{
  // Orthographic projection of z = damped sinusoidal ridges on a 2D parameter grid.
  const project=(u,v)=>{const z=.23*Math.sin(5.2*u+1.3)*Math.cos(3.7*v-.6)*Math.exp(-.42*(u*u+v*v));return [x+w*(.50+.36*(u-v*.72)),y+h*(.57+.19*(u+v)-.94*z)];};
  for(let i=0;i<=22;i++){
   const u=-1+2*i/22;
   stroke(k,sample(52,t=>project(u,2*t-1)),i%5===0?1.9:.85,i%5===0?'#ECF4FF':'#91ACEE',.92);
   stroke(k,sample(52,t=>project(2*t-1,u)),i%5===0?1.9:.85,i%5===0?'#ECF4FF':'#91ACEE',.84);
  }
  const origin=[x+w*.11,y+h*.85],len=Math.min(w,h)*.11;
  for(const [dx,dy] of [[len,0],[-len*.43,-len*.4],[0,-len]])stroke(k,[origin,[origin[0]+dx,origin[1]+dy]],1.7,'#D8E6FF');
 });
}
function halfPlane(poly,a,b,c){
 const result=[];for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],f=a*p[0]+b*p[1]-c,g=a*q[0]+b*q[1]-c,inside=f<=1e-9,next=g<=1e-9;
  if(inside)result.push(p);if(inside!==next){const t=f/(f-g);result.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}
 }return result;
}
export function voronoi(k,b){
 const {x,y,w,h}=b;k.rect(x,y,w,h,'#252E30');
 // Exact Euclidean nearest-site regions via successive perpendicular-bisector clipping.
 const seeds=[[.07,.08],[.36,.12],[.78,.07],[.94,.29],[.56,.33],[.18,.35],[.04,.64],[.36,.59],[.72,.62],[.96,.79],[.48,.88],[.10,.96],[.77,.98]].map(([u,v])=>[x+u*w,y+v*h]);
 const colors=['#B9A17D','#DACBB2','#798E8A','#D0B6A0','#4C6C70','#A0ABA0','#D6D8C5','#B78D77','#77999B','#D6C5AC','#B0B6A3','#566A65','#C0A18A'];
 for(const [i,p] of seeds.entries()){
  let poly=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  for(const q of seeds){if(q===p)continue;poly=halfPlane(poly,2*(q[0]-p[0]),2*(q[1]-p[1]),q[0]**2+q[1]**2-p[0]**2-p[1]**2);if(!poly.length)break;}
  if(poly.length){const inset=poly.map(([u,v])=>[p[0]+(u-p[0])*.982,p[1]+(v-p[1])*.982]);k.path(polygon(inset),colors[i]);k.circle(p[0],p[1],2.4,'#293B38');}
 }
}
export function frequency(k,b){
 const {x,y,w,h}=b;k.rect(x,y,w,h,'#F2EADD');
 clipBox(k,b,()=>{
  // Phase-modulated sinusoidal line families; changing spacing produces optical rhythm.
  for(let i=-5;i<40;i++){
   const base=i/32,pts=sample(100,t=>[x+w*t,y+h*(base+.105*Math.sin(TAU*(1.05*t+.21*base))+.048*Math.sin(TAU*(2.4*t-.35*base)))]);
   stroke(k,pts,i%6===0?3.2:1.5,i%6===0?'#C44A31':'#292B28',.94);
  }
 });
}
export const artwork={topography,orbit,wireframe,voronoi,frequency};
