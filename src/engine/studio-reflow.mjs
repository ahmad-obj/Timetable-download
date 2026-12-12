import {plan,fitExamBlock,CapacityError} from './layout.mjs';
import {displayName} from './names.mjs';
import {pixelMeasure} from './themes/approved/pixel-glyphs.mjs';
// Work in a new coordinate system, not a non-uniform SVG transform. Every
// box is redrawn and every name/time is measured against its new width.
export function reflowNative(r,m,native,frame,requested){
 if(native.reflow)return native.reflow(r,m,frame);
 const original=native.plan?native.plan(r,m,plan):plan(r,m);
 const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};
 if(body.w<180||body.h<100)throw new CapacityError();
 const area={x:body.x,y:80,w:body.w,h:body.h+heading+42};
 const rr={...r,area:{...body,h:body.h+42},preferences:{...r.preferences,layoutStyle:requested,composition:'schedule-only'}};
 let result;
 if(requested==='calendar'||native.id==='swiss'||original.mode==='empty')result=plan(rr,m);
 else{
  const old=original.body,items=original.items;const extent=Math.max(...items.map(i=>i.y+i.h))-old.y;
  const sx=body.w/old.w,sy=body.h/extent,measure=native.pixelType?pixelMeasure:m;
  const split=original.mode==='split-agenda'&&items.some(i=>i.column===1)&&Number.isFinite(frame.splitGap),gap=split?Math.max(.03,Math.min(.48,frame.splitGap))*body.w:0,panel=split?(body.w-gap)/2:0;
  const mapped=items.map(i=>{const w=split?panel:i.w*sx,h=i.h*sy,dateW=i.dateW==null?undefined:Math.min(i.dateW*w/i.w,w*.30);const item={...i,x:split?body.x+i.column*(panel+gap):body.x+(i.x-old.x)*sx,y:body.y+(i.y-old.y)*sy,w,h,dateW};
   if(i.free){item.h=h;if(h<19||w<110)throw new CapacityError();return item;}
   const inline=dateW!=null,ww=w-(inline?dateW+38:32),hh=h-(inline?18:40);if(ww<35||hh<22)throw new CapacityError();
   const opts={floors:{title:12,time:10},spacing:4};const labels=i.day.exams.map(e=>displayName(e,r.preferences.nameStyle));
   let min=i.day.exams.map((e,j)=>fitExamBlock(e,ww,hh,12,r,measure,{...opts,label:labels[j]}));
   if(min.some(b=>!b)||min.reduce((s,b)=>s+b.h,0)>hh){min=i.day.exams.map(e=>{for(const label of [displayName(e,'short'),e.code]){if(label){const b=fitExamBlock(e,ww,hh/i.day.exams.length,18,r,measure,{...opts,label});if(b)return b;}}return null;});}
   if(min.some(b=>!b)||min.reduce((s,b)=>s+b.h,0)>hh)throw new CapacityError();
   let rem=hh;item.blocks=min.map((b,j)=>{const rest=min.slice(j+1).reduce((s,z)=>s+z.h,0);const fit=fitExamBlock(b.exam,ww,rem-rest,frame.typeSize??28,r,measure,{...opts,label:b.label})??b;rem-=fit.h;return fit;});return item;});
  result={...original,items:mapped,body,header:0,footer:0,rowHeight:original.rowHeight*sy,panelWidth:split?panel:original.panelWidth*sx,gap:split?gap:original.gap==null?undefined:original.gap*sx};
 }
 // Native compose routines use r.area for labels as well as l.body. Art-only
 // geometry is ignored by the overlay kit. The real canvas is outside this scene.
 r.area=area;r.W=Math.max(r.W,area.x+area.w+48);r.H=Math.max(r.H,area.y+area.h+48);
 return result;
}
