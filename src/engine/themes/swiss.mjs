import {dateLabel,wrap} from '../layout.mjs';
import {manifest} from './swiss-manifest.mjs';
const palettes={default:{bg:'#F4F1E7',ink:'#20252B',muted:'#686A67',faint:'#898B85',rule:'#D5D3CA',accent:'#2548C5',lab:'#D6E2F7',paper:'#FFFFFF',onAccent:'#FFFFFF'},night:{bg:'#171F30',ink:'#F1EFE7',muted:'#AAB8CE',faint:'#8191AD',rule:'#3B4B64',accent:'#ABC7FF',lab:'#304D73',paper:'#17243A',onAccent:'#171F30'}};
export const theme={...manifest,compose(r,l,k,measure){
  const p=palettes[r.variantId];if(!p)throw new Error('Unknown variant');
  const {x,y,w,h}=r.area;const right=x+w;const body=l.body;
  k.rect(0,0,r.W,r.H,p.bg);
  if(r.preferences.composition==='full'){
  const art=Math.min(l.header*.67,w*.18),cx=right-art,cy=y+art+4;
  for(const [factor,color] of [[1,p.accent],[.86,p.bg],[.70,p.accent],[.56,p.bg],[.40,p.accent],[.26,p.bg]]){const a=art*factor;k.path(`M ${cx-a} ${cy} A ${a} ${a} 0 0 1 ${cx+a} ${cy} L ${cx-a} ${cy} Z`,color);}
  const titleWidth=w-2*art-24;let titleSize=Math.min(76,l.header*.5);
  while(titleSize>30&&measure(r.label,titleSize,700)>titleWidth)titleSize-=2;
  const title=wrap(r.label,titleWidth,titleSize,700,measure);if(!title||title.length>1)throw new Error('Title too long for this composition');
  k.text(title[0],x,y+titleSize,titleSize,p.accent,700,titleWidth);
  const sub=r.subtitle?wrap(r.subtitle,titleWidth,20,400,measure):[];
  if(sub?.length===1)k.text(sub[0],x,y+titleSize+28,20,p.muted,400,titleWidth);else if(r.subtitle)throw new Error('Subtitle too long for this composition');
  }
  function blocks(item,bx,by,width,solid){
    for(const block of item.blocks){const isLab=block.exam.kind==='lab';const c=solid?p.onAccent:isLab?p.ink:block.exam.kind==='unknown'?p.ink:p.accent;let yy=by;
      for(const t of block.lines){yy+=block.size;k.text(t,bx,yy,block.size,c,700,width);yy+=block.size*.23;}
      const ts=block.timeSize;for(const t of block.times){yy+=ts;k.text(t,bx,yy,ts,solid?p.onAccent:p.ink,400,width);yy+=ts*.25;}
      k.exam(block.exam.id);by+=block.h;
    }
  }
  if(l.mode==='calendar'){
    const cw=l.items[0].w,pad=l.cellInset,gap=l.columnGap;['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,i)=>k.text(d,x+i*(cw+gap)+pad,l.headerY+23,18,p.muted,700,cw-pad*2));
    for(const item of l.items){if(item.hiddenDay)continue;const {day,x:dx,y:dy,w:dw,h:dh}=item;const isLab=day.exams.length&&day.exams.every(e=>e.kind==='lab'),solid=day.exams.length&&day.exams.every(e=>e.kind==='theory');
      if(day.exams.length)k.rect(dx,dy,dw,dh,solid?p.accent:isLab?p.lab:p.paper);else k.rect(dx,dy,dw,1,p.rule);
      const date=dateLabel(day.date);let ds=23;while(ds>14&&measure(date,ds,700)>dw-pad*2)ds--;
      k.text(date,dx+pad,dy+30,ds,solid?p.onAccent:day.outsideExamRange?p.faint:p.ink,700,dw-pad*2);
      blocks(item,dx+pad,dy+39,dw-pad*2,solid);
    }
  }else if(l.mode==='agenda'||l.mode==='split-agenda'){
    for(const item of l.items){const {x:dx,y:dy,w:dw,h:dh}=item;
      if(item.free){k.text(item.label,dx+2,dy+21,17,p.muted,400,dw-4);k.rect(dx,dy+dh-1,dw,1,p.rule);continue;}
      const isLab=item.day.exams.every(e=>e.kind==='lab'),solid=item.day.exams.every(e=>e.kind==='theory');k.rect(dx,dy,dw,dh,solid?p.accent:isLab?p.lab:p.paper);
      k.text(item.label,dx+12,dy+30,22,solid?p.onAccent:p.ink,700,item.dateW-16);
      blocks(item,dx+item.dateW+12,dy+4,dw-item.dateW-36,solid);
    }
  }else k.text('Select your examinations',x,body.y+40,30,p.muted,400,w);
  k.rect(x,y+h-33,w,1,p.rule);const count=r.exams.length+' slots';const note=r.exams.some(e=>e.flags.includes('registration_confirmation'))?count+' · Confirm registration':count;
  k.text(measure(note,18,400)<=w*.55?note:count,x,y+h-8,18,p.muted,400,w*.55);
  const legend='Lab';const lw=measure(legend,18,400);k.rect(right-lw-24,y+h-25,16,16,p.lab);k.text(legend,right-lw,y+h-8,18,p.muted,400,w*.4);
  const theory='Theory',tw=measure(theory,18,400),tx=right-lw-48-tw;k.rect(tx-24,y+h-25,16,16,p.accent);k.text(theory,tx,y+h-8,18,p.muted,400,w*.4);
}};
