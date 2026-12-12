import {manifest} from './ink-register-manifest.mjs';
import {displayOutline,drawOutline} from './playbill-outlines.mjs';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F1EDE1',ink:'#1D2425',cyan:'#0088A5',light:'#B9D5D5',muted:'#596465',rule:'#AAAFA8'};
const mf=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}),wf=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const month=d=>mf.format(new Date(d+'T00:00:00Z')).toUpperCase(),week=d=>wf.format(new Date(d+'T00:00:00Z')).toUpperCase();
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,rescue){
 const req=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),preferred=r.preferences.nameStyle==='compact'&&flag(e)?short:req;
 for(const v of [...new Set(rescue?[preferred,short,...(e.code&&e.code!=='MANUAL'?[e.code]:[])]:[preferred])]){
  const label=(r.preferences.nameStyle==='compact'?v.replace(/\s+-\s+(lab)\b/gi,' $1'):v)+(flag(e)&&!v.includes(e.code)?' · '+e.code:'')+(flag(e)?' *':'')+(warn(e)?' †':'');
  const z=fitExamBlock(e,w,h,28,r,m,{label,floors:rescue?{title:14,time:12}:{title:16,time:13},spacing:5});if(z)return {...z,shortened:v!==req};
 }return null;
}
function byMonth(days){const out=[];for(const d of days){const key=d.date.slice(0,7);if(out.at(-1)?.key!==key)out.push({key,days:[]});out.at(-1).days.push(d);}return out;}
function nativePlan(r,m){
 const a=r.area,full=r.preferences.composition==='full',days=r.days.filter(d=>d.exams.length),n=days.length,footer=note(r)?32:0;
 if(!n)return {mode:'empty',header:full?80:0,footer:0,body:{...a},items:[],panels:[]};
 const months=byMonth(days);
 for(const rescue of [false,true])for(const header of full?[Math.min(232,a.h*.26),Math.min(176,a.h*.20),110]:[0]){
  const body={x:a.x,y:a.y+header,w:a.w,h:a.h-header},wide=body.w>=720&&n>1;
  const balanced=[days.slice(0,Math.ceil(n/2)),days.slice(Math.ceil(n/2))];
  const candidates=wide?[...(months.length===2?[months.map(g=>g.days)]:[]),balanced,[days]]:[[days]];
  for(const groups of candidates){
   const gap=groups.length===2?Math.min(48,body.w*.035):0,usable=body.w-gap;
   const fraction=groups.length===1?1:Math.max(.40,Math.min(.60,Math.sqrt(groups[0].length)/(Math.sqrt(groups[0].length)+Math.sqrt(groups[1].length))));
   const widths=groups.length===1?[usable]:[usable*fraction,usable*(1-fraction)];
   const ph=42,rows=Math.max(...groups.map(g=>g.length)),rh=Math.min(188,(body.h-footer-ph)/rows);
   if(rh<73)continue;
   const panels=[],items=[];let x=body.x,ok=true;
   for(const [col,group] of groups.entries()){
    const w=widths[col],rail=Math.min(136,Math.max(80,w*.195)),sw=w-rail-15,ds=Math.min(42,Math.floor(rh*.34)),ms=12;
    if(sw<135){ok=false;break;}
    const first=month(group[0].date),last=month(group.at(-1).date),label=first===last?first:first+' / '+last;
    if(m(label,14,700)>w-8){ok=false;break;}
    panels.push({x,w,y:body.y,label,year:group.at(-1).date.slice(0,4),count:group.length});
    for(const [row,day] of group.entries()){
     const y=body.y+ph+row*rh;
     const blocks=day.exams.map(e=>fit(e,r,m,sw,(rh-14)/day.exams.length,rescue));
     if(blocks.some(b=>!b)||m(month(day.date),ms,700)>rail-7){ok=false;break;}
     items.push({x,y,w,h:rh,day,blocks,col,row,rail,sw,ds,ms});
    }
    if(!ok)break;x+=w+gap;
   }
   if(ok&&items.length===n)return {mode:'split-agenda',header,footer,body,items,panels,columns:groups.length,rowHeight:rh,panelHead:ph,gap};
  }
 }throw new CapacityError();
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left'){if(!v)return;while(size>10&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);}
function register(k,value,x,y,w,h,reverse=false,ghost=false){
 const g=displayOutline(value,1,0);if(!g)return;
 const s=Math.min((w-8)/(g.right-g.left),(h-8)/(g.bottom-g.top)),fit={g,scale:s},hh=(g.bottom-g.top)*s;
 drawOutline(k,fit,x+5,y+4,0,hh,ghost?P.cyan:reverse?P.ink:P.cyan);
 drawOutline(k,fit,x,y,0,hh,ghost?P.light:reverse?P.cyan:P.ink);
}
function target(k,x,y){
 k.circle(x,y,8,P.cyan);k.circle(x,y,5.5,P.paper);k.rect(x-13,y-.6,26,1.2,P.ink);k.rect(x-.6,y-13,1.2,26,P.ink);
}
export const theme={...manifest,includeBodyHeight:true,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<280||body.h<140)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){
   text(k,m,r.label,a.x,a.y+33,a.w*.58,31,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,a.x+a.w*.60,a.y+33,a.w*.37,17,P.muted,700,'right');
   target(k,a.x+a.w-13,a.y+21);
   k.rect(a.x,a.y+48,a.w,1,P.rule);
   if(l.panels.length===2){const seam=l.panels[0].x+l.panels[0].w+l.gap/2;k.rect(seam-1,a.y+52,1,a.h-52-l.footer,P.rule,.55);k.rect(seam+1,a.y+52,1,a.h-52-l.footer,'#FAF7EE',.8);}
   for(const [i,p] of l.panels.entries()){
    const dates=l.items.filter(z=>z.col===i).map(z=>z.day.date),first=dates[0].slice(0,7),last=dates.at(-1).slice(0,7);
    const label=first===last?month(dates[0]).slice(0,3):month(dates[0]).slice(0,3)+' / '+month(dates.at(-1)).slice(0,3);
    const ht=l.header-64;
    register(k,label,p.x,a.y+58,p.w-10,ht,i%2===1);
    // Spare lower page space carries a decorative year impression, only in full mode.
    const bottom=b.y+l.panelHead+p.count*l.rowHeight,space=b.y+b.h-l.footer-bottom;
    if(space>180&&first===last){const ht=Math.min(space-42,232),g=displayOutline(p.year,1,0),s=Math.min((p.w-16)/(g.right-g.left),(ht-8)/(g.bottom-g.top)),actualH=(g.bottom-g.top)*s;register(k,p.year,p.x+4,bottom+(space-actualH)/2,p.w-8,ht,true,true);}
   }
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+l.header+38,b.w,26,P.ink,700);return;}
   for(const p of l.panels){k.rect(p.x,p.y,p.w,3,P.ink);text(k,m,p.label,p.x,p.y+28,p.w,15,P.cyan,700);}
   for(const i of l.items){
    const {x,y,w,h,day,blocks,rail,sw,ds,ms}=i;
    k.rect(x,y,w,1,P.rule);text(k,m,day.date.slice(-2),x,y+ds+5,rail-7,ds,P.ink,700);
    text(k,m,month(day.date),x,y+ds+ms+18,rail-7,ms,P.cyan,700);
    if(h>=107)text(k,m,week(day.date),x,y+ds+ms*2+24,rail-7,ms,P.muted);
    let yy=y+Math.max(6,(h-blocks.reduce((n,z)=>n+z.h,0))/2);
    for(const z of blocks){for(const v of z.lines){yy+=z.size;k.text(v,x+rail,yy,z.size,P.ink,700,sw);yy+=z.size*.23;}
     for(const v of z.times){yy+=z.timeSize;k.text(v,x+rail,yy,z.timeSize,P.muted,400,sw);yy+=z.timeSize*.25;}
     yy+=5;k.exam(z.exam.id);}
   }
   for(let c=0;c<l.columns;c++){const i=l.items.filter(i=>i.col===c).at(-1);if(i)k.rect(i.x,i.y+i.h,i.w,2,P.ink);}
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,13,P.muted,400,'right');
  });
 }
};
