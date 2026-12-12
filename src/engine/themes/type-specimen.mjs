import {manifest} from './type-specimen-manifest.mjs';
import {numeralFit,numeral} from './specimen-digits.mjs';
import {CapacityError,fitExamBlock} from '../layout.mjs';
import {displayName} from '../names.mjs';
const P={paper:'#F3F0E9',ink:'#171713',muted:'#55524C',accent:'#A73830',rule:'#B8B2A8'};
const df=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'}),mf=new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
const dateMeta=d=>{const t=new Date(d+'T00:00:00Z');return (df.format(t)+' / '+mf.format(t)).toUpperCase();};
const flag=e=>e.flags.includes('registration_confirmation'),warn=e=>e.flags.includes('source_title_inconsistency');
const note=r=>[r.exams.some(flag)?'* Confirm registration':null,r.exams.some(warn)?'† Verify source title':null].filter(Boolean).join('  /  ');
function fit(e,r,m,w,h,preferred,rescue){
 const requested=displayName(e,r.preferences.nameStyle),short=displayName(e,'short'),label=(rescue||r.preferences.nameStyle==='compact'&&flag(e)?short:requested);
 const v=label+(flag(e)&&!label.includes(e.code)?' · '+e.code:'')+(flag(e)?' *':'')+(warn(e)?' †':'');
 const z=fitExamBlock(e,w,h,preferred,r,m,{label:v,floors:{title:16,time:13},spacing:5});return z?{...z,shortened:label!==requested}:null;
}
function nativePlan(r,m){
 const a=r.area,header=r.preferences.composition==='full'?84:0,body={x:a.x,y:a.y+header,w:a.w,h:a.h-header},days=r.days.filter(d=>d.exams.length),n=days.length,footer=note(r)?29:0;
 if(!n)return {mode:'empty',header,footer,body,items:[]};
 if(body.w<250||body.h<130)throw new CapacityError();
 const ideal=Math.max(1,Math.ceil(n/(body.w/body.h>=1.25?4:2.6)));
 const choices=[...new Set([ideal,...Array.from({length:Math.min(n,10)},(_,i)=>i+1).sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal))])];
 for(const rescue of [false,true])for(const rows of choices){
  const gapY=rows>1?24:0,gap=Math.min(42,body.w*.025),rh=(body.h-footer-gapY*(rows-1))/rows;
  if(rh<105)continue;
  // Fewer, larger specimens on the opening row; denser continuation below.
  const counts=Array.from({length:rows},(_,j)=>Math.floor(n/rows)+(j>=rows-n%rows?1:0));
  if(counts.some(c=>!c))continue;
  for(const fraction of [.57,.50,.42,.34,.27,.20]){
   const items=[];let at=0,ok=true;
   for(let row=0;row<rows&&ok;row++){
    const group=days.slice(at,at+counts[row]),weights=group.map((d,i)=>(d.exams.length>1?1.38:1)*(i===0?1.13:i===1?.90:1)),sum=weights.reduce((a,b)=>a+b,0);
    const total=body.w-gap*(group.length-1);let x=body.x;
    for(const [col,day] of group.entries()){
     const w=total*weights[col]/sum,y=body.y+row*(rh+gapY),role=(row%2===0?col%3:[2,0,1,0][col%4]),pad=4;
     const artH=Math.min(276,rh*fraction+(row%2?rh*.04:0));let baseline=25+artH,contentY=baseline+13,budget=rh-contentY-8,infoX=x+pad,infoW=w-2*pad;
     if(w<144||m(dateMeta(day.date),15,700)>w-2*pad){ok=false;break;}
     const value=day.date.slice(-2).replace(/^0/,'');
     const height=artH*(role===0?1:role===1?.83:.94);
     let outline=numeralFit(value,role,w-2*pad,height),blocks=null,feature=false;
     // Same-day cluster: allow a bigger numeral and a right-hand programme
     // column only when both can fit at comfortable, measured sizes.
     if(day.exams.length>1&&w>=550&&rh>=300){
      const aw=w*.46,iw=w-aw-25;
      const big=numeralFit(value,role,aw-2*pad,rh-60),bh=(big.g.bottom-big.g.top)*big.scale;
      const fitted=day.exams.map(e=>fit(e,r,m,iw,(rh-55)/day.exams.length,23,rescue));
      if(fitted.every(Boolean)&&bh>=artH*.90){outline=big;baseline=25+bh;infoX=x+aw+16;infoW=iw;blocks=fitted;contentY=Math.max(30,baseline-blocks.reduce((n,z)=>n+z.h,0));feature=true;}
     }
     if(!feature){if(budget<31){ok=false;break;}blocks=day.exams.map(e=>fit(e,r,m,infoW,budget/day.exams.length,day.exams.length>1?22:27,rescue));}
     if(blocks.some(b=>!b)||(outline.g.bottom-outline.g.top)*outline.scale<23){ok=false;break;}
     items.push({day,blocks,x,y,w,h:rh,row,col,role,outline,value,pad,baseline,contentY,infoX,infoW,feature});x+=w+gap;at++;
    }
   }
   if(ok&&at===n)return {mode:'date-modules',header,footer,body,items,rows,rowHeight:rh,gapY};
  }
 }
 throw new CapacityError();
}
function text(k,m,v,x,y,w,size,c,weight=400,align='left'){if(!v)return;while(size>12&&m(v,size,weight)>w)size--;const ww=m(v,size,weight);if(ww>w)throw new CapacityError();k.text(v,align==='right'?x+w-ww:x,y,size,c,weight,w);}
export const theme={...manifest,outlinedText:true,dateOutline:true,plan:nativePlan,
 reflow(r,m,frame){const heading=frame.heading?73:0,body={x:48,y:80+heading,w:frame.width-20,h:frame.height-18-heading};if(body.w<250||body.h<150)throw new CapacityError();const l=nativePlan({...r,area:body,preferences:{...r.preferences,composition:'schedule-only'}},m);r.area={x:body.x,y:80,w:body.w,h:body.h+heading+42};r.W=Math.max(r.W,r.area.x+r.area.w+48);r.H=Math.max(r.H,r.area.y+r.area.h+48);return l;},
 compose(r,l,k,m){
  const a=r.area,b=l.body;k.rect(0,0,r.W,r.H,P.paper);
  if(l.header){text(k,m,r.label,a.x,a.y+34,a.w*.64,34,P.ink,700);
   if(r.subtitle)text(k,m,r.subtitle,a.x+a.w*.64,a.y+34,a.w*.36,18,P.muted,700,'right');
   k.rect(a.x,a.y+60,a.w,1.4,P.ink);
  }
  k.calendar(()=>{
   if(!l.items.length){text(k,m,'Select your examinations',b.x,b.y+36,b.w,28,P.ink,700);return;}
   for(const i of l.items){
    if(i.col===0&&i.row>0)k.rect(b.x,i.y-l.gapY/2,b.w,1,P.rule);
    const {x,y,w,pad,day,outline,value,baseline,contentY,blocks,infoX,infoW}=i;
    text(k,m,dateMeta(day.date),x+pad,y+16,w-pad*2,15,P.accent,700);
    numeral(k,outline,x+pad,y+baseline,P.ink,day.date);
    let yy=y+contentY;
    for(const z of blocks){
     for(const v of z.lines){yy+=z.size;k.text(v,infoX,yy,z.size,P.ink,700,infoW);yy+=z.size*.23;}
     for(const v of z.times){yy+=z.timeSize;k.text(v,infoX,yy,z.timeSize,P.muted,400,infoW);yy+=z.timeSize*.25;}
     yy+=5;k.exam(z.exam.id);
    }
   }
   if(l.footer)text(k,m,note(r),b.x,b.y+b.h-8,b.w,14,P.muted,400,'right');
  });
 }
};
