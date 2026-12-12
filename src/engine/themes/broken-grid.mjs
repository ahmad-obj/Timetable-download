import {manifest} from './broken-grid-manifest.mjs';
import {displayOutline,drawOutline} from './playbill-outlines.mjs';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F1EFE6',ink:'#151512',muted:'#5C5A53',rule:'#A39F94',grey:'#D5D1C7'};
const mf=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}),wf=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const utc=d=>new Date(d+'T00:00:00Z'),month=d=>mf.format(utc(d)).toUpperCase(),week=d=>wf.format(utc(d)).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,rescue){
 const req=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),preferred=r.preferences.nameStyle==='compact'&&flag(e)?short:req;
 for(const v of [...new Set(rescue?[preferred,short,...(e.code&&e.code!=='MANUAL'?[e.code]:[])]:[preferred])]){
  const label=(r.preferences.nameStyle==='compact'?v.replace(/\s+-\s+(lab)\b/gi,' $1'):v)+(flag(e)&&!v.includes(e.code)?' · '+e.code:'')+(flag(e)?' *':'')+(warn(e)?' †':'');
  const z=fitExamBlock(e,w,h,29,r,m,{label,floors:{title:16,time:13},spacing:5});if(z)return {...z,shortened:v!==req};
 }return null;
}
function planNative(r,m){
 const a=r.area,full=r.preferences.composition==='full',days=r.days.filter(d=>d.exams.length),n=days.length,footer=note(r)?33:0;
 if(!n)return {mode:'empty',header:full?100:0,body:{...a},footer:0,items:[]};
 for(const rescue of [false,true])for(const header of full?[Math.min(290,a.h*.32),Math.min(220,a.h*.24),140]:[0]){
  const body={x:a.x,y:a.y+header,w:a.w,h:a.h-header},cols=body.w>=720&&n>1?2:1,gap=cols===2?Math.min(65,body.w*.045):0,cw=(body.w-gap)/cols;
  const stagger=cols===2&&n>3?Math.min(35,body.h*.06):0;
  // Keep whole dates together, read left column then right, never duplicate.
  const split=cols===2?Math.ceil(n/2):n,groups=[days.slice(0,split),days.slice(split)].filter(g=>g.length);
  const rows=Math.max(...groups.map(g=>g.length)),rh=Math.min(210,(body.h-footer-stagger)/rows);
  if(cw<260||rh<75)continue;
  const rail=Math.min(144,Math.max(83,cw*.19)),sw=cw-rail-18,ds=Math.min(46,Math.floor(rh*.36)),ms=Math.min(14,Math.floor(rh*.15));
  if(sw<145||ms<10)continue;
  const items=[];let ok=true;
  for(const [col,g] of groups.entries())for(const [row,day] of g.entries()){
   const x=body.x+col*(cw+gap),y=body.y+col*stagger+row*rh;
   const blocks=day.exams.map(e=>fit(e,r,m,sw,(rh-16)/day.exams.length,rescue));
   if(blocks.some(b=>!b)||m(month(day.date),ms,700)>rail-8||m(week(day.date),ms,400)>rail-8){ok=false;break;}
   items.push({x,y,w:cw,h:rh,day,blocks,col,row,rail,sw,ds,ms});
  }
  if(ok&&items.length===n)return {mode:'split-agenda',header,footer,body,items,columns:cols,rowHeight:rh,stagger,gap};
 }throw new CapacityError();
}
const f=n=>Number(n.toFixed(3));
const rectPath=(x,y,w,h)=>'M '+f(x)+' '+f(y)+' H '+f(x+w)+' V '+f(y+h)+' H '+f(x)+' Z';
function text(k,m,v,x,y,w,size,c,weight=400,align='left'){if(!v)return;while(size>12&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);}
function masthead(r,l,k,m){
 const a=r.area,h=l.header,w=a.w*.62,first=r.exams[0].date,last=r.exams.at(-1).date,yr=first.slice(0,4)===last.slice(0,4)?first.slice(0,4):first.slice(2,4)+'/'+last.slice(2,4);
 const art={x:a.x,y:a.y,w,h:h-28};
 // One continuous year silhouette, broken into three offset film strips.
 const g=displayOutline(yr,1,0),s=Math.min(art.w*1.16/(g.right-g.left),art.h*1.48/(g.bottom-g.top)),fh=(g.bottom-g.top)*s,fit={g,scale:s};
 const strips=[{y:0,h:.38,dx:-.035,ink:P.ink,bg:P.paper},{y:.38,h:.25,dx:.065,ink:P.paper,bg:P.ink},{y:.63,h:.37,dx:-.016,ink:P.ink,bg:P.paper}];
 for(const z of strips){const sy=art.y+art.h*z.y,sh=art.h*z.h;
  k.rect(art.x,sy,art.w,sh,z.bg);
  k.clip(rectPath(art.x,sy,art.w,sh),()=>drawOutline(k,fit,art.x+art.w*z.dx,art.y-(fh-art.h)*.48,0,fh,z.ink));
 }
 // Original screened wedge across the outer edge; confined to the art.
 const sx=art.x+art.w*.79,sy=art.y,sw=art.w*.21,step=5.5;let d='';
 for(let y=0;y<art.h-step;y+=step)for(let x=0;x<sw-step;x+=step){const t=x/sw-y/art.h*.82;if(t<.02)continue;const rad=step*(.12+.31*Math.min(1,t));const px=sx+x+step/2,py=sy+y+step/2;d+='M '+f(px-rad)+' '+f(py)+' a '+f(rad)+' '+f(rad)+' 0 1 0 '+f(rad*2)+' 0 a '+f(rad)+' '+f(rad)+' 0 1 0 -'+f(rad*2)+' 0 Z ';}
 if(d)k.glyphPath(d.trim(),P.grey);
 const tx=a.x+w+35,tw=a.w-w-35,fs=Math.min(46,h*.28);
 text(k,m,r.label,tx,a.y+fs+4,tw,fs,P.ink,700);
 if(r.subtitle)text(k,m,r.subtitle,tx,a.y+fs+31,tw,17,P.muted,700);
 const range=month(first)===month(last)?month(first):month(first)+' / '+month(last);
 text(k,m,range,tx,a.y+h-45,tw,Math.min(24,h*.15),P.ink,700);
 k.rect(tx,a.y+h-28,tw,3,P.ink);
}
export const theme={...manifest,includeBodyHeight:true,plan:planNative,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<280||body.h<140)throw new CapacityError();const l=planNative({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){if(r.exams.length)masthead(r,l,k,m);else text(k,m,r.label,a.x,a.y+40,a.w,35,P.ink,700);}
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+l.header+36,b.w,26,P.ink,700);return;}
   for(const i of l.items){
    const {x,y,w,h,day,blocks,rail,sw,ds,ms}=i;
    k.rect(x,y,w,i.row===0?3:1,P.ink);
    text(k,m,day.date.slice(-2),x,y+ds+7,rail-8,ds,P.ink,700);
    text(k,m,month(day.date),x,y+ds+ms+14,rail-8,ms,P.ink,700);
    if(h>=105)text(k,m,week(day.date),x,y+ds+ms*2+20,rail-8,ms,P.muted);
    let yy=y+Math.max(7,(h-blocks.reduce((n,z)=>n+z.h,0))/2);
    for(const z of blocks){for(const v of z.lines){yy+=z.size;k.text(v,x+rail,yy,z.size,P.ink,700,sw);yy+=z.size*.23;}
     for(const v of z.times){yy+=z.timeSize;k.text(v,x+rail,yy,z.timeSize,P.muted,400,sw);yy+=z.timeSize*.25;}
     yy+=5;k.exam(z.exam.id);
    }
   }
   for(let c=0;c<l.columns;c++){const i=l.items.filter(i=>i.col===c).at(-1);if(i)k.rect(i.x,i.y+i.h,i.w,3,P.ink);}
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,13,P.muted,400,'right');
  });
 }
};
