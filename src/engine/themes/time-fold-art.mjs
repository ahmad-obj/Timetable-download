// Original folded ribbon: one interval per consecutive occupied date pair.
// Width is a square-root-compressed function of calendar days, not a linear time axis.
export function foldIntervals(dates){
 const sorted=[...new Set(dates)].sort();
 return sorted.slice(1).map((to,i)=>{const from=sorted[i],days=Math.round((Date.parse(to+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000);return {from,to,free:days-1,weight:Math.sqrt(Math.min(31,days))};});
}
const f=n=>Number(n.toFixed(3));
export function drawFolds(k,dates,box){
 const intervals=foldIntervals(dates),segments=intervals.length?intervals:[{free:0,weight:1}],sum=segments.reduce((n,z)=>n+z.weight,0);
 // Two opposing ribbons with six continuous bands. Alternating faceted
 // peaks make the compression legible even at thumbnail scale.
 const colors=['#A92F29','#D05B4A','#E2A4A2','#F5C9BA','#D48887','#B83C30'];
 let x=box.x;const h=box.h,labels=[];
 for(const [i,z] of segments.entries()){
  const w=box.w*z.weight/sum,amp=.31+.16*Math.min(1,z.free/5),shoulder=.24+(i%2)*.12;
  for(const row of [0,1]){
   const center=box.y+h*(row===0?.225:.775),a=h*.43;
   const profile=[[0,.095],[shoulder,amp],[.57,amp*(i%2?.72:1)],[.80,.18],[1,.095]];
   const pts=row===0?profile:profile.slice().reverse().map(([p,q])=>[1-p,q*(i%2?1:.78)]);
   for(let b=0;b<6;b++){
    const t=b/6*2-1,u=(b+1)/6*2-1,flip=row===0?1:-1;
    const ring=[...pts.map(([p,q])=>[x+w*p,center+q*a*t*flip]),...pts.slice().reverse().map(([p,q])=>[x+w*p,center+q*a*u*flip])];
    k.path('M '+ring.map(([px,py])=>f(px)+' '+f(py)).join(' L ')+' Z',colors[row===0?b:5-b]);
   }
   // One narrow dark fold and highlight; no gradients or raster dependency.
   const q=pts[1],p=pts[2];const px=x+w*q[0],nx=x+w*p[0];
   k.path('M '+f(px)+' '+f(center-q[1]*a)+' L '+f(nx)+' '+f(center-p[1]*a)+' L '+f(nx)+' '+f(center+p[1]*a)+' Z','#96372F',.16);
  }
  if(intervals.length)labels.push({x:x+w/2,y:box.y+h*.5,w,free:z.free});
  x+=w;
 }
 return {intervals,labels};
}
