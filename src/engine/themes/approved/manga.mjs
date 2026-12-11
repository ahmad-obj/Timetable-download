import {makeArtTheme,splitStage} from './shared.mjs';
// All geometries are provisional until the exact approved raster is installed and reviewed.
const palettes={
 solitude:{bg:'#D9CBB2',ink:'#211D18',muted:'#302820',on:'#211D18',time:'#392E26',inner:'#A69883'},
 joy:{bg:'#FAF8F7',ink:'#37224C',muted:'#5B4870',on:'#302044',time:'#503768',inner:'#BCA4D6'},
 dawn:{bg:'#E69A37',ink:'#261B12',muted:'#39271B',on:'#FFF0C8',time:'#F5D9A0',inner:'#997347'},
 city:{bg:'#0B1927',ink:'#D8E9F4',muted:'#A8C9DD',on:'#EEF7FC',time:'#BED7EA',inner:'#56758B'},
 silk:{bg:'#102D32',ink:'#F0E6CE',muted:'#B8D2CA',on:'#FFF1D5',time:'#D6E3D4',inner:'#577B78'}
};
function geometry(r,phone,fraction,side='right'){
 if(!phone)return splitStage(r,{side,fraction,artFit:'contain'});
 const a=r.area,h=Math.min(r.W*.78,r.H*.27),y=Math.max(a.y,h+22);
 return {area:{...a,y,h:a.y+a.h-y},art:{x:0,y:0,w:r.W,h,fit:'contain',align:'center'}};
}
function corners(k,x,y,w,h,color){const s=9;for(const [a,b,dx,dy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){k.path('M '+a+' '+b+' L '+(a+dx*s)+' '+b+' L '+a+' '+(b+dy*s)+' Z',color);}}
export function makeManga(manifest){
 const id=manifest.base??manifest.id,phone=manifest.deviceMode==='phone-lock';
 if(id==='solitude')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.solitude,titleSize:68,
  geometry:r=>({area:r.area,art:{x:0,y:0,w:r.W,h:r.H,fit:'contain',align:'center'}}),
  frame(k,r,a){k.rect(a.x-10,a.y-10,a.w+20,a.h+20,'#F6EBD9',.76);},
  slot(k,{x,y,w,h},active){k.rect(x,y,w,h,'#FFF7E8',active?.75:.20);k.rect(x,y,w,1,'#806E59',.7);if(active){k.rect(x,y,2,h,'#806E59');corners(k,x,y,w,h,'#806E59');}},
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-12,a.w,1,'#806E59');}
 });
 if(id==='joy-boy')return makeArtTheme(manifest,{
  palette:palettes.joy,titleSize:76,geometry:r=>geometry(r,phone,.30),
  slot(k,{x,y,w,h},active){if(active){const q=8;k.path('M '+(x+q)+' '+y+' H '+(x+w-q)+' Q '+(x+w)+' '+y+' '+(x+w)+' '+(y+q)+' V '+(y+h-q)+' Q '+(x+w)+' '+(y+h)+' '+(x+w-q)+' '+(y+h)+' H '+(x+q)+' Q '+x+' '+(y+h)+' '+x+' '+(y+h-q)+' V '+(y+q)+' Q '+x+' '+y+' '+(x+q)+' '+y+' Z','#E9DDF5');k.circle(x+w-10,y+10,3,'#8E69B7');}else{k.rect(x,y,w,1,'#D9CDE5');}},
  heading(k,r,a,l){for(let j=0;j<3;j++)k.circle(a.x+6+j*12,a.y+l.header-8,4,'#A47AC6');}
 });
 if(id==='dawn-of-freedom')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.dawn,titleSize:70,geometry:r=>geometry(r,phone,.32),
  slot(k,{x,y,w,h},active){if(active){k.rect(x,y,w,h,'#302219');k.rect(x,y,w,3,'#F8CF79');}else{k.rect(x,y,w,1,'#815324',.75);}},
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,2,'#39271B');}
 });
 if(id==='city-of-tears')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.city,titleSize:64,geometry:r=>geometry(r,false,.28),
  slot(k,{x,y,w,h},active){if(active){k.rect(x,y,w,h,'#183246');k.rect(x+2,y+2,w-4,1,'#A8C9DD');k.rect(x+2,y+h-3,w-4,1,'#A8C9DD');corners(k,x,y,w,h,'#A8C9DD');}else{k.rect(x,y,w,1,'#456477');k.rect(x,y,1,10,'#456477');}},
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,1,'#7898AE');k.path('M '+a.x+' '+(a.y+l.header-10)+' l 8 -5 l 8 5 l -8 5 Z','#B8D1E0');}
 });
 if(id==='silksong')return makeArtTheme({...manifest,fontFamily:'Georgia, Times New Roman, serif'},{
  palette:palettes.silk,titleSize:68,geometry:r=>geometry(r,phone,.32,'left'),
  slot(k,{x,y,w,h},active){if(active){k.rect(x,y,w,h,'#263F41');k.rect(x,y,w,2,'#D5C9A9');k.rect(x,y,3,h,'#A45560');corners(k,x+3,y+3,w-6,h-6,'#73948C');}else{k.rect(x,y,w,1,'#577B78');}},
  heading(k,r,a,l){k.rect(a.x,a.y+l.header-10,a.w,1,'#CBBFA0');k.path('M '+a.x+' '+(a.y+l.header-10)+' l 10 -5 l 10 5 l -10 5 Z','#B45E68');}
 });
 throw Error('Unknown Manga & Hallownest edition');
}
