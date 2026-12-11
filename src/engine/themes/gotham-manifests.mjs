// Individual art directions, with independent device editions.
const capabilities={layouts:['calendar'],compositions:['full','schedule-only']};
export const editions=[
 {id:'knight-signal',name:'Knight Signal',deviceMode:'desktop',art:'knight-signal.jpg',description:'Sun-yellow / graphic silhouette',palette:{bg:'#FFD102',ink:'#101010',muted:'#554700',rule:'#A68B00',active:'#101010',on:'#FFD102',lab:'#372F00'}},
 {id:'gotham-eclipse',name:'Gotham Eclipse',deviceMode:'desktop',art:'gotham-eclipse.jpg',description:'Moonlit city / ivory and ink',palette:{bg:'#000008',ink:'#EADBC0',muted:'#AAA59C',rule:'#41434A',active:'#EADBC0',on:'#0B0D14',lab:'#C6B48E'}},
 {id:'crimson-ledge',name:'Crimson Ledge',deviceMode:'desktop',art:'crimson-ledge.jpg',description:'Crimson / comic-book ink',palette:{bg:'#B32026',ink:'#FFF4E8',muted:'#F4C8C4',rule:'#D96E70',active:'#101010',on:'#FFF4E8',lab:'#2F1213'}},
 {id:'silent-descent',name:'Silent Descent',deviceMode:'desktop',art:'silent-descent.jpg',description:'Monochrome / suspended linework',palette:{bg:'#F9F9F9',ink:'#101010',muted:'#555555',rule:'#C2C2C2',active:'#101010',on:'#FFFFFF',lab:'#D7D7D7'}},
 {id:'gotham-eclipse-phone',base:'gotham-eclipse',name:'Gotham Eclipse',deviceMode:'phone-lock',art:'gotham-eclipse.jpg',description:'Moonlit portrait / weekly calendar'},
 {id:'crimson-ledge-phone',base:'crimson-ledge',name:'Crimson Ledge',deviceMode:'phone-lock',art:'crimson-ledge.jpg',description:'Crimson portrait / weekly calendar'},
].map((e,i,a)=>({...e,palette:e.palette??a.find(x=>x.id===e.base).palette,version:1,variants:['default'],capabilities}));
