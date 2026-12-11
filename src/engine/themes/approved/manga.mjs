import {studioOption} from '../../studio-appearance.mjs';
import {makeCityOfTears} from './city-of-tears.mjs';
import {makeArtTheme,splitStage,comicStage} from './shared.mjs';
// Solitude, City of Tears and Silksong use the supplied artwork geometry. Luffy editions remain provisional.
const palettes={
 solitude:{bg:'#D9CBB2',ink:'#211D18',muted:'#302820',on:'#211D18',time:'#392E26',inner:'#A69883'},
 joy:{bg:'#FAF8F7',ink:'#37224C',muted:'#5B4870',on:'#302044',time:'#503768',inner:'#BCA4D6'},
 dawn:{bg:'#E69A37',ink:'#261B12',muted:'#39271B',on:'#FFF0C8',time:'#F5D9A0',inner:'#997347'},
 city:{bg:'#0B1927',ink:'#D8E9F4',muted:'#A8C9DD',on:'#EEF7FC',time:'#BED7EA',inner:'#56758B'},
 silk:{bg:'#1E3A45',ink:'#F0E6CE',muted:'#B8D2CA',on:'#FFF1D5',time:'#D6E3D4',inner:'#577B78'}
};
function geometry(r,phone,fraction,side='right'){
 if(!phone)return splitStage(r,{side,fraction,artFit:'contain'});
 const a=r.area,h=Math.min(r.W*.78,r.H*.27),y=Math.max(a.y,h+22);
 return {area:{...a,y,h:a.y+a.h-y},art:{x:0,y:0,w:r.W,h,fit:'contain',align:'center'}};
}
function corners(k,x,y,w,h,color,opacity=1){const s=9;for(const [a,b,dx,dy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){k.path('M '+a+' '+b+' L '+(a+dx*s)+' '+b+' L '+a+' '+(b+dy*s)+' Z',color,opacity);}}
export function makeManga(manifest){
 const id=manifest.base??manifest.id,phone=manifest.deviceMode==='phone-lock';
 if(id==='solitude')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.solitude,titleSize:68,
  geometry(r){const a=r.area,w=Math.min(a.w,Math.max(850,a.w*.60));return {area:{...a,x:a.x+a.w-w,w},art:{x:0,y:0,w:r.W,h:r.H,fit:'cover',align:'center'}};},
  // Only the headings are stationary. All calendar glass moves with the calendar.
  frame(k,r,a,art,l){if(l.header){k.rect(a.x,a.y,a.w,l.header-4,'#FFF4DB',.82);k.rect(a.x,a.y+a.h-34,a.w,34,'#FFF4DB',.82);}},
  calendarFrame(k,r,l){const b=l.body;k.rect(b.x,b.y,b.w,l.mode==='empty'?64:34,'#FFF4DB',.80);},
  slot(k,{x,y,w,h},active,p,l,r){
   k.rect(x,y,w,h,'#FFF1D7',active?studioOption(r,'mangaGlass',.76,.15,1):.14);
   if(!active)k.rect(x,y,w,35,'#FFF1D7',.74);
   k.rect(x,y,w,1,'#75624C',.82);k.rect(x,y+h-1,w,1,'#75624C',.62);
   if(active){k.rect(x,y,2,h,'#806E59');corners(k,x,y,w,h,'#806E59',studioOption(r,'ornament',1,0,1));}
  },
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,a.w,1,'#806E59');} });
 if(id==='joy-boy')return makeArtTheme(manifest,{
  palette:palettes.joy,titleSize:76,geometry:r=>geometry(r,phone,.30),
  slot(k,{x,y,w,h},active,p,l,r){if(active){const q=studioOption(r,'cloudCorner',8,2,20);k.path('M '+(x+q)+' '+y+' H '+(x+w-q)+' Q '+(x+w)+' '+y+' '+(x+w)+' '+(y+q)+' V '+(y+h-q)+' Q '+(x+w)+' '+(y+h)+' '+(x+w-q)+' '+(y+h)+' H '+(x+q)+' Q '+x+' '+(y+h)+' '+x+' '+(y+h-q)+' V '+(y+q)+' Q '+x+' '+y+' '+(x+q)+' '+y+' Z','#E9DDF5');k.circle(x+w-10,y+10,3,'#8E69B7');}else{k.rect(x,y,w,1,'#D9CDE5');}},
  heading(k,r,a,l){for(let j=0;j<3;j++)k.circle(a.x+6+j*12,a.y+l.header-8,4,'#A47AC6');}
 });
 if(id==='dawn-of-freedom')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.dawn,titleSize:70,geometry:r=>geometry(r,phone,.32),
  slot(k,{x,y,w,h},active,p,l,r){if(active){k.rect(x,y,w,h,'#302219');k.rect(x,y,w,studioOption(r,'sunRule',3,0,8),'#F8CF79');}else{k.rect(x,y,w,1,'#815324',.75);}},
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,2,'#39271B');}
 });
 if(id==='city-of-tears')return makeCityOfTears(manifest);
 if(id==='silksong')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.silk,titleSize:68,geometry(r){if(!phone)return comicStage(r,{ratio:1.6,start:.67});const a=r.area,w=r.W*1.72,h=w/1.6;const art={x:r.W-w,y:r.H-h,w,h,fit:'contain',align:'right'};const bottom=Math.min(a.y+a.h,r.H-h*.405-22);return {area:{...a,h:bottom-a.y},art};},
  slot(k,{x,y,w,h},active,p,l,r){if(active){k.rect(x,y,w,h,'#263F41');k.rect(x,y,w,1,'#D5C9A9');k.rect(x,y,3,h,'#A45560');corners(k,x+3,y+3,w-6,h-6,'#73948C',studioOption(r,'ornament',1,0,1));k.path('M '+(x+w-20)+' '+(y+9)+' q 7 -8 13 0 q -7 8 -13 0 Z','#D5C9A9',studioOption(r,'ornament',1,0,1));}else{k.rect(x,y,w,1,'#577B78');}},
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,1,'#CBBFA0');k.path('M '+a.x+' '+(a.y+l.header-10)+' l 10 -5 l 10 5 l -10 5 Z','#B45E68');}
 });
 throw Error('Unknown Manga & Hallownest edition');
}
