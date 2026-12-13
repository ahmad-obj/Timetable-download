import {assertRasterUri} from './artwork.mjs';
import {FONT,resolve,plan,assertUniformRows} from './layout.mjs';
const esc=v=>String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'\uFFFD').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const num=n=>{if(!Number.isFinite(n))throw new Error('Invalid coordinate');return Number(n.toFixed(3));};
const paint=s=>{if(!/^#[0-9a-f]{6}$/i.test(s))throw new Error('Invalid paint');return s;};
export function createScene(input,theme,measure,assets={}){
  const font=theme.fontFamily??FONT,originalMeasure=measure;
  if(![FONT,'Georgia, Times New Roman, serif'].includes(font))throw Error('Unsupported theme font');
  measure=(value,size,weight)=>originalMeasure(value,size,weight,font);
  const r=resolve(input),layout=theme.plan?theme.plan(r,measure,plan):plan(r,measure),nodes=[],seen=new Set();
  assertUniformRows(layout);
  if(r.exams.length&&r.preferences.layoutStyle!=='auto'&&layout.mode!==r.preferences.layoutStyle)throw new Error('Theme must honor its declared layout');
  if(r.preferences.composition==='schedule-only'&&layout.header!==0)throw new Error('Schedule-only layout must release the heading space');
  let grouped=false,clipId=0;
  const validPath=d=>{if(!/^[MmLlHhVvCcSsQqTtAaZz0-9.,\s+\-]+$/.test(d))throw new Error('Invalid path');return esc(d);};
  const alpha=o=>{if(!Number.isFinite(o)||o<0||o>1)throw new Error('Invalid opacity');return num(o);};
  const kit={
    calendar(draw){if(grouped)throw Error("Only one editable timetable group is allowed");grouped=true;nodes.push('<g data-calendar-layer="true">');draw();nodes.push('</g>');},
    rect(x,y,w,h,fill,opacity=1){if(w<0||h<0)throw new Error('Negative dimensions');nodes.push(`<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" fill="${paint(fill)}"${opacity===1?'':` opacity="${alpha(opacity)}"`}/>`);},
    circle(x,y,rad,fill){if(rad<0)throw new Error('Negative radius');nodes.push(`<circle cx="${num(x)}" cy="${num(y)}" r="${num(rad)}" fill="${paint(fill)}"/>`);},
    path(d,fill,opacity=1){nodes.push(`<path d="${validPath(d)}" fill="${paint(fill)}"${opacity===1?'':` opacity="${alpha(opacity)}"`}/>`);},
    // Pixel lettering stays vector-based, with metadata for optional template editing.
    editableGlyph(d,value,x,y,size,fill){nodes.push(`<path d="${validPath(d)}" fill="${paint(fill)}" data-pixel-text="${esc(value)}" data-pixel-x="${num(x)}" data-pixel-y="${num(y)}" data-pixel-size="${num(size)}"/>`);},
    // Original date glyphs use even-odd contours and a validated fine outline.
    glyphPath(d,fill,stroke=null,width=0,label=''){if(!Number.isFinite(width)||width<0||width>20)throw Error('Invalid glyph outline');nodes.push('<path d="'+validPath(d)+'" fill="'+(fill==='none'?'none':paint(fill))+'" fill-rule="evenodd"'+(stroke?' stroke="'+paint(stroke)+'" stroke-width="'+num(width)+'" stroke-linejoin="round"':'')+(label?' role="img" aria-label="'+esc(label)+'"':'')+'/>');},
    gradientRect(x,y,w,h,top,bottom){const id='theme-gradient-'+(++clipId);if(w<=0||h<=0)throw Error('Invalid gradient dimensions');nodes.push(`<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${paint(top)}"/><stop offset="1" stop-color="${paint(bottom)}"/></linearGradient></defs><rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" fill="url(#${id})"/>`);},
    clip(d,draw){const id='theme-clip-'+(++clipId);nodes.push(`<defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path d="${validPath(d)}"/></clipPath></defs><g clip-path="url(#${id})">`);draw();nodes.push('</g>');},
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
  const description=[...(theme.pixelType?r.exams.map(e=>e.date+' '+e.start+'–'+e.end+' '+e.title):theme.outlinedText?r.exams.map(e=>e.date+' '+(r.preferences.showTimes?e.start+'–'+e.end+' ':'')+e.code+' '+e.title):[]),...adjustedNames.map(e=>e.label+' = '+e.title)];
  const desc=description.length?`<desc>${esc(description.join('; '))}</desc>`:'';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${num(r.W)} ${num(r.H)}" role="img"><title>${esc(r.label)}</title>${desc}<g font-family="${font}">${nodes.join('')}</g></svg>`;
  return {svg,width:r.width,height:r.height,mode:layout.mode,examIds:[...seen],layout,adjustedNames,placementLocked:theme.placementLocked===true,calendarBounds:grouped&&!theme.placementLocked?{...layout.body}:null,editBounds:{...r.area}};
}
