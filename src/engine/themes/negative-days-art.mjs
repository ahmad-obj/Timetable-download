// Original monochrome coastal study. One continuous deterministic image,
// sampled on an ordered print screen. No photographs or third-party art.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const fract=x=>x-Math.floor(x);
function hash(x,y){return fract(Math.sin(x*127.1+y*311.7+17.83)*43758.5453123);}
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),a=fract(x),b=fract(y),u=a*a*(3-2*a),v=b*b*(3-2*b);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;}
function fbm(x,y){return .54*noise(x,y)+.27*noise(x*2.07+7,y*2.03-4)+.13*noise(x*4.2-2,y*4.13+9)+.06*noise(x*8.4+2,y*8.4+5);}
function ridge(x,base,amp,scale,offset){return base+amp*(fbm(x*scale+offset,3.72)-.5)+.015*Math.sin(x*17+offset);}
export function coast(u,v){
 // View across a misty bay: low cloud, distant promontories, layered water,
 // wind-blown foam and a near headland. All tones are original procedural values.
 const cloud=fbm(u*6.2+2,v*10.5+9),fine=fbm(u*47,v*52);
 let ink=.018+.34*smooth(.38,.76,cloud)*(.72+.28*Math.cos(v*11))+.045*(fine-.5);
 const horizon=.46+.006*Math.sin(u*4);
 const far=ridge(u,.365,.23,5.2,31)+.075*smooth(.45,.80,u);
 if(v>far&&v<horizon)ink=.60+.22*fbm(u*17,v*20);
 const near=ridge(u,.308,.28,4.6,8)+.20*smooth(.05,.48,u);
 if(u<.43&&v>near&&v<horizon+.022)ink=.79+.14*fbm(u*24,v*28);
 if(v>=horizon){
  const z=(v-horizon)/(1-horizon),perspective=1/(.16+z);
  const wave=Math.sin(34*Math.log(1+z*5)+4*noise(u*8,z*5)+.9*Math.sin(u*34));
  const ripple=Math.sin(90*Math.log(1+z*4)+3*noise(u*17,z*9));
  const patch=fbm(u*10,z*12),glare=Math.exp(-(((u-.72)*(.9+perspective)*2.5)**2));
  ink=.43+.34*z+.25*(patch-.5)+.16*wave+.09*ripple-.23*glare*(1-z*.6);
  if(wave>.79)ink-=.18*(.4+.6*patch);
  const beach=.77+.18*u+.075*Math.sin(u*5.9+1.7)+.11*(fbm(u*11,23)-.5);
  const headland=.54+.55*smooth(0,.40,u)+.16*(fbm(u*12,17)-.5);
  const bank=Math.min(beach,headland);
  if(v>bank){ink=.77+.15*(fbm(u*33,v*45)-.5)+.10*fine;if(v-bank<.015)ink=.42+.16*fine;}
  if(v>bank+.07&&u<.36){const grain=fbm(u*85,v*70);ink+=.15*(grain-.5);}
 }
 return clamp(ink,.005,.98);
}
const f=n=>String(Number(n.toFixed(2)));
// Round print dots rather than independent noisy pixels. All cells use the
// same global screen origin and landscape coordinates. Date knockouts and
// boundaries are respected before emitting any dot.
export function coastalScreen(cell,field,knockout,step=6){
 let path='',count=0;
 const {x,y,w,h}=cell;
 const startY=Math.ceil((y+1.4-field.y)/step),endY=Math.floor((y+h-1.4-field.y)/step);
 for(let j=startY;j<=endY;j++){
  const py=field.y+j*step,offset=(j%2)*step*.5;
  const startX=Math.ceil((x+1.4-field.x-offset)/step),endX=Math.floor((x+w-1.4-field.x-offset)/step);
  for(let i=startX;i<=endX;i++){
   const px=field.x+i*step+offset;
   const u=(px-field.x)/field.w,v=(py-field.y)/field.h;
   const shade=coast(u,v),rad=step*.55*Math.sqrt(shade);
   if(px-rad<x+1||px+rad>x+w-1||py-rad<y+1||py+rad>y+h-1)continue;
   if(px+rad>knockout.x&&px-rad<knockout.x+knockout.w&&py+rad>knockout.y&&py-rad<knockout.y+knockout.h)continue;
   // A circular mark with 2 arc segments, batched into one safe SVG path.
   if(shade<.045||rad<.3)continue;
   const a=f(rad),diam=f(rad*2);
   path+='M '+f(px-rad)+' '+f(py)+' a '+a+' '+a+' 0 1 0 '+diam+' 0 a '+a+' '+a+' 0 1 0 -'+diam+' 0 Z ';
   count++;
  }
 }
 return {path:path.trim(),count};
}
