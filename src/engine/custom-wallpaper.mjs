import {listThemes,loadTheme} from './index.mjs';
import {createScene} from './scene.mjs';
import {assertRasterUri,rasterDataUri,MAX_ARTWORK_BYTES} from './artwork.mjs';
import {LIMITS,FONT} from './layout.mjs';
import {reflowNative} from './studio-reflow.mjs';
import {pixelText,pixelMeasure} from './themes/approved/pixel-glyphs.mjs';

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const color=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))throw Error('Invalid color');return c;};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const devicePresets={desktop:[[1920,1080],[1920,1200],[2560,1440],[3440,1440],[3840,2160]],tablet:[[2048,1536],[1536,2048],[1920,1280],[1080,1080]],'phone-lock':[[1080,2340],[1080,2400],[1080,1920]]};
export function validDimensions({width,height}){return [width,height].every(n=>Number.isInteger(n)&&n>=LIMITS.min&&n<=LIMITS.max)&&width*height<=LIMITS.pixels&&width/height>=LIMITS.minRatio&&width/height<=LIMITS.maxRatio;}
export const inferDevice=(w,h)=>w/h<.65?'phone-lock':w/h<1.5?'tablet':'desktop';
export function studioStyles(){return listThemes().flatMap(t=>t.variants.map(variant=>({key:t.id+':'+variant,themeId:t.id,variantId:variant,name:t.id==='swiss'?(variant==='night'?'After Hours':'Daylight'):t.name+(t.deviceMode==='phone-lock'?' · Phone':''),category:t.asset||t.art||t.id==='crimson-knight'?'Special editions':t.collection==='abstract'?'Abstract':'Editorial',layout:t.capabilities.layouts[0]==='auto'?'calendar':t.capabilities.layouts[0],description:t.description??'Classic Swiss calendar',preparationDays:t.preparationDays!==false,device:t.deviceMode??'desktop'})));}
// Render the actual original calendar drawing commands, dropping all artwork, fixed
// decoration, full-canvas paint and silhouette masks. No image fetch is performed.
export async function renderOverlay({styleKey,schedule,subtitle='',nameStyle='short',showTimes=true,showEmptyDays=true,heading=false,layout='native',surface=1,textColor='original',frame=null,appearance={}},measure){
 const style=studioStyles().find(s=>s.key===styleKey);if(!style)throw Error('Unknown studio style');
 const native=await loadTheme(style.themeId);const isPhone=style.device==='phone-lock';
 const requested=style.themeId==='swiss'&&['calendar','agenda','split-agenda'].includes(layout)?layout:style.layout;
 const alpha=clamp(Number.isFinite(surface)?surface:1,0,1),override=textColor==='original'?null:color(textColor);let headingColor=null;
 const customFont=!native.pixelType?(appearance.font==='serif'?'Georgia, Times New Roman, serif':appearance.font==='sans'?FONT:undefined):undefined;
 const wrapped={...native,...(customFont?{fontFamily:customFont}:{}),placementLocked:false,...(frame?{plan:(r,m)=>reflowNative(r,m,native,{...frame,heading},requested)}:{}),compose(r,l,k,m){let inside=false;const gated={...k};
 for(const key of ['rect','circle','path','glyphPath','gradientRect','image','text','exam','clip'])gated[key]=(...args)=>{if(!inside)return;if(key==='image')return;
  if(key==='text'){headingColor??=args[4];const value=args[0],isTime=l.items.some(i=>i.blocks?.some(b=>b.times.includes(value))),isSubject=l.items.some(i=>i.blocks?.some(b=>b.lines.includes(value)));const role=isTime?'time':isSubject?'subject':'date';if(appearance[role])args[4]=color(appearance[role]);else if(override)args[4]=override;}
  if(key==='glyphPath'&&native.outlinedText&&args[4]){headingColor??=args[1];const role=native.dateOutline?'date':'subject';if(appearance[role])args[1]=color(appearance[role]);else if(override)args[1]=override;}
  if(key==='rect'&&appearance.accent&&(native.accentPaint?args[4]===native.accentPaint:args[2]>28&&args[3]>28))args[4]=color(appearance.accent);
  if(key==='rect'&&(args[2]<=5||args[3]<=5)&&Number.isFinite(appearance.lineWeight)){const dim=args[2]<=args[3]?2:3;args[dim]*=clamp(appearance.lineWeight,.25,3);}
  if(key==='rect'&&(args[2]<=5||args[3]<=5)&&appearance.rule)args[4]=color(appearance.rule);
  if(key==='rect'&&(args[2]<=5||args[3]<=5)&&Number.isFinite(appearance.lineOpacity))args[5]=(args[5]??1)*clamp(appearance.lineOpacity,0,1);
  if(key==='rect'&&args[2]>28&&args[3]>28){const b=l.body;if(args[2]>=b.w-1&&args[3]>=b.h-1)return;args[5]=(args[5]??1)*alpha;}
  if(key==='path'){
   const glyph=native.pixelType&&/^M [\d.\-]+ [\d.\-]+ h [\d.]+ v [\d.]+ h -[\d.]+ Z/.test(args[0]);
   if(glyph){headingColor??=args[1];if(appearance.pixelInk)args[1]=color(appearance.pixelInk);else if(override)args[1]=override;}else {if(appearance.accent&&!native.pixelType)args[1]=color(appearance.accent);args[2]=(args[2]??1)*alpha*(Number.isFinite(appearance.vectorOpacity)?clamp(appearance.vectorOpacity,0,1):1);}
  }
  return k[key](...args);
 };
 gated.calendar=draw=>k.calendar(()=>{inside=true;try{draw();}finally{inside=false;}});
 r.preferences.studioAppearance=appearance;native.compose(r,l,gated,m,{hero:'studio-no-art'});
 }};
 const candidates=isPhone?[[1080,2340],[1080,2400],[1080,1920]]:[[1920,1200],[2560,1440],[3440,1440]];
 let scene,error;
 for(const [width,height] of candidates){try{scene=createScene({themeId:style.themeId,variantId:style.variantId,schedule,dimensions:{width,height},deviceMode:style.device,preferences:{layoutStyle:requested,composition:'schedule-only',nameStyle,showTimes,showEmptyDays}},wrapped,measure);break;}catch(e){error=e;}}
 if(!scene)throw error;
 const b=scene.layout.body;const visible=scene.layout.items.filter(i=>!i.hiddenDay);const right=visible.length?Math.max(...visible.map(i=>i.x+i.w)):b.x+b.w;const bottom=visible.length?Math.max(...visible.map(i=>i.y+i.h)):b.y+65;
 const x=b.x-10,y=b.y-8-(heading?73:0),w=frame?frame.width:Math.max(right-b.x,['calendar','date-modules','broadside'].includes(scene.mode)?b.w:0,200)+20,h=frame?frame.height:Math.max(bottom-b.y,(native.includeBodyHeight||['date-modules','broadside'].includes(scene.mode))?b.h:0,65)+18+(heading?73:0);
 const headingInk=override??headingColor??'#FFFFFF';let head='';
 if(heading){const title='FINAL EXAMS',font=customFont??native.fontFamily??'Arial, Helvetica, sans-serif';if(native.pixelType){const paths=[];const k={path:(d,c)=>paths.push(`<path d="${d}" fill="${c}"/>`)};pixelText(k,title,b.x,b.y-38,32,headingInk);if(subtitle&&Number.isFinite(pixelMeasure(subtitle,15))&&pixelMeasure(subtitle,15)<w-20)pixelText(k,subtitle,b.x,b.y-14,15,headingInk);head=paths.join('');}else{const fs=Math.min(36,(w-20)/9);let sub=String(subtitle).slice(0,100);while(sub&&measure(sub,16,400,font)>w-20)sub=sub.slice(0,-1);if(sub!==String(subtitle))sub=sub.slice(0,-1)+'…';head=`<g font-family="${font}" fill="${headingInk}"><text x="${b.x}" y="${b.y-36}" font-size="${fs}" font-weight="700">${title}</text><text x="${b.x}" y="${b.y-13}" font-size="16">${escape(sub)}</text></g>`;}}
 const svg=scene.svg.replace(/<svg[^>]*>/,`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">`).replace('data-calendar-layer="true"','data-native-calendar="true"').replace('</svg>',head+'</svg>');
 return {svg,w,h,examIds:scene.examIds,adjustedNames:scene.adjustedNames,mode:scene.mode,style,headingInk};
}
export function composeWallpaper({overlay,image,dimensions,device='desktop',fit='cover',cropX=.5,cropY=.5,backdrop=0,backdropColor='#111827',safe=true}){
 if(!validDimensions(dimensions))throw Error('Choose supported dimensions (480–7680 px, up to 24 megapixels).');
 assertRasterUri(image.uri);if(![image.width,image.height].every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid wallpaper size');
 const {width,height}=dimensions,unit=Math.min(width,height)/1000,W=width/unit,H=height/unit;
 const margin=24,top=device==='phone-lock'&&safe?H*.23:margin,bottom=device==='phone-lock'&&safe?H*.08:margin;
 const a={x:margin,y:top,w:W-2*margin,h:H-top-bottom};const factor=Math.min(a.w*.88/overlay.w,a.h*.79/overlay.h);const b={x:a.x+(a.w-overlay.w*factor)/2,y:a.y+(a.h-overlay.h*factor)/2,w:overlay.w*factor,h:overlay.h*factor};
 const f=(fit==='contain'?Math.min:Math.max)(W/image.width,H/image.height),iw=image.width*f,ih=image.height*f,ix=(W-iw)*clamp(cropX,0,1),iy=(H-ih)*clamp(cropY,0,1);
 const nested=overlay.svg.replace(/<svg[^>]*>/,m=>m.replace(/width="[^"]+"/,'width="'+b.w+'"').replace(/height="[^"]+"/,'height="'+b.h+'"').replace('<svg ','<svg x="'+b.x+'" y="'+b.y+'" '));
 const bg=backdrop>0?`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${color(backdropColor)}" opacity="${clamp(backdrop,0,1)}"/>`:'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${W} ${H}" role="img"><title>Custom exam wallpaper</title><rect width="${W}" height="${H}" fill="#101218"/><image href="${image.uri}" x="${ix}" y="${iy}" width="${iw}" height="${ih}" preserveAspectRatio="none"/><g data-calendar-layer="true">${bg}${nested}</g></svg>`;
 return {svg,width,height,mode:overlay.mode,examIds:overlay.examIds,adjustedNames:overlay.adjustedNames,calendarBounds:b,editBounds:a,placementLocked:false};
}
// Local-only image decode; SVG/HTML and malformed headers are rejected. Large
// camera files are normalized to a bounded raster; nothing goes to a server.
export async function readWallpaper(file){
 if(!file||file.size>25*1024*1024)throw Error('Choose a JPG, PNG or WebP under 25 MB.');
 const bytes=new Uint8Array(await file.arrayBuffer());const mime=bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'image/jpeg':[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)?'image/png':String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP'?'image/webp':null;
 if(!mime)throw Error('Choose a JPG, PNG or WebP image (not SVG).');
 const bitmap=await createImageBitmap(new Blob([bytes],{type:mime}));try{
  if(bitmap.width*bitmap.height>60_000_000)throw Error('Image exceeds 60 megapixels. Resize it before importing.');
  const scale=Math.min(1,7680/Math.max(bitmap.width,bitmap.height),Math.sqrt(24_000_000/(bitmap.width*bitmap.height)));const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
  if(scale===1&&bytes.length<=MAX_ARTWORK_BYTES)return {uri:rasterDataUri(bytes,mime),width,height,name:file.name};
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');ctx.fillStyle='#101218';ctx.fillRect(0,0,width,height);ctx.drawImage(bitmap,0,0,width,height);
  for(const q of [.94,.85,.72,.6]){const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));if(blob&&blob.size<=MAX_ARTWORK_BYTES){canvas.width=canvas.height=0;return {uri:rasterDataUri(new Uint8Array(await blob.arrayBuffer()),'image/jpeg'),width,height,name:file.name};}}throw Error('Unable to compress this image.');
 }finally{bitmap.close();}
}
