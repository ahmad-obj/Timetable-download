import {assertRasterUri} from './artwork.mjs';
import {FONT,resolve,plan,assertUniformRows} from './layout.mjs';
const esc=v=>String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'\uFFFD').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const num=n=>{if(!Number.isFinite(n))throw new Error('Invalid coordinate');return Number(n.toFixed(3));};
const paint=s=>{if(!/^#[0-9a-f]{6}$/i.test(s))throw new Error('Invalid paint');return s;};
export function createScene(input,theme,measure,assets={}){
  const r=resolve(input),layout=theme.plan?theme.plan(r,measure,plan):plan(r,measure),nodes=[],seen=new Set();
  assertUniformRows(layout);
  if(r.exams.length&&r.preferences.layoutStyle!=='auto'&&layout.mode!==r.preferences.layoutStyle)throw new Error('Theme must honor its declared layout');
  if(r.preferences.composition==='schedule-only'&&layout.header!==0)throw new Error('Schedule-only layout must release the heading space');
  let grouped=false;
  const kit={
    calendar(draw){if(grouped)throw Error("Only one editable timetable group is allowed");grouped=true;nodes.push('<g data-calendar-layer="true">');draw();nodes.push('</g>');},
    rect(x,y,w,h,fill){if(w<0||h<0)throw new Error('Negative dimensions');nodes.push(`<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" fill="${paint(fill)}"/>`);},
    circle(x,y,rad,fill){if(rad<0)throw new Error('Negative radius');nodes.push(`<circle cx="${num(x)}" cy="${num(y)}" r="${num(rad)}" fill="${paint(fill)}"/>`);},
    path(d,fill){if(!/^[MmLlHhVvCcSsQqTtAaZz0-9.,\s+\-]+$/.test(d))throw new Error('Invalid path');nodes.push(`<path d="${esc(d)}" fill="${paint(fill)}"/>`);},
    image(uri,x,y,w,h,{fit='contain',align='center',opacity=1}={}){
      assertRasterUri(uri);if(![x,y,w,h,opacity].every(Number.isFinite)||w<=0||h<=0||opacity<0||opacity>1||!['cover','contain'].includes(fit)||!['left','center','right'].includes(align))throw new Error('Invalid image placement');
      const anchor={left:'xMinYMid',center:'xMidYMid',right:'xMaxYMid'}[align];
      nodes.push(`<image href="${uri}" x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" opacity="${num(opacity)}" preserveAspectRatio="${anchor} ${fit==='cover'?'slice':'meet'}"/>`);
    },
    text(value,x,y,size,fill,weight=400,maxWidth=Infinity){
      const width=measure(value,size,weight),a=r.area;if(!Number.isFinite(width)||width>maxWidth+.1||x<a.x-.1||y-size<a.y-.1||x+width>a.x+a.w+.1||y+size*.3>a.y+a.h+5)throw new Error('Text out of bounds: '+value);
      nodes.push(`<text x="${num(x)}" y="${num(y)}" font-size="${num(size)}" font-weight="${weight===700?700:400}" fill="${paint(fill)}">${esc(value)}</text>`);
    },
    exam(id){if(seen.has(id))throw new Error('Duplicate exam rendering: '+id);seen.add(id);}
  };
  theme.compose(r,layout,kit,measure,assets);
  if(seen.size!==r.exams.length||r.exams.some(e=>!seen.has(e.id)))throw new Error('Theme must render every exam exactly once');
  const adjustedNames=layout.items.flatMap(item=>(item.blocks??[]).filter(b=>b.shortened).map(b=>({id:b.exam.id,code:b.exam.code,title:b.exam.title,label:b.label})));
  const description=[...(theme.pixelType?r.exams.map(e=>e.date+' '+e.start+'–'+e.end+' '+e.title):[]),...adjustedNames.map(e=>e.label+' = '+e.title)];
  const desc=description.length?`<desc>${esc(description.join('; '))}</desc>`:'';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${num(r.W)} ${num(r.H)}" role="img"><title>${esc(r.label)}</title>${desc}<g font-family="${FONT}">${nodes.join('')}</g></svg>`;
  return {svg,width:r.width,height:r.height,mode:layout.mode,examIds:[...seen],layout,adjustedNames,calendarBounds:grouped?{...layout.body}:null,editBounds:{...r.area}};
}
