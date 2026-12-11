// Optional native properties. The handcrafted catalogue never passes these,
// so its original geometry and palette stay unchanged.
const range=(key,label,value,min,max,step=1)=>({key,label,value,min,max,step});
const settings={
 'swiss':[range('emptyRule','Empty-day rule weight',1,0,5)],
 'crimson-knight':[range('sunRule','Scarlet rule weight',2,0,7)],
 'cobalt-index':[range('quietFill','Preparation cell opacity',1,0,1,.05)],
 'solar-archive':[range('sunRule','Horizon rule weight',1,0,5)],
 'heavy-rain-original':[range('sunRule','Storm-blue edge',2,0,6)],
 'heavy-rain-signature':[range('rainAngle','Rain slant',-2,-8,8),range('rainDensity','Rain density',1,1,3)],
 'red-ink':[range('inkOffset','Ink shadow offset',3,0,9),range('cornerCut','Caption cut',8,2,15)],
 'sketchbook':[range('registrationMarks','Construction marks',1,0,1,.1)],
 'sentinel':[range('indexTab','Comic index tab',6,0,10)],
 'blade-outline':[range('bladeTip','Sword divider tip',13,5,23)],
 'malevolent-shrine':[range('cornerCut','Ink corner cut',9,2,18)],
 'solitude':[range('mangaGlass','Manga panel tint',.76,.15,1,.01),range('ornament','Etched corners',1,0,1,.1)],
 'joy-boy':[range('cloudCorner','Cloud roundness',8,2,20)],
 'dawn-of-freedom':[range('sunRule','Sunlit edge',3,0,8)],
 'silksong':[range('ornament','Silk ornament',1,0,1,.1)],
 'city-of-tears':[range('gothicCorner','Gothic corner cut',10,3,18),range('ornament','Diamond ornaments',1,0,1,.1)],
 'event-horizon':[range('orbitMarker','Orbital marker size',7,3,10),range('orbitTrace','Orbital curve intensity',.6,0,1,.05)],
 'arrakis':[range('ornament','Desert index diamonds',1,0,1,.1)],
 'orange-dystopia':[range('cornerCut','Optical panel cut',9,2,18)],
 'neon-metropolis':[range('neonEdge','Illuminated edge thickness',2,0,6)],
 'imperial-vector':[range('cornerCut','Angular corner cut',9,2,18)],
 'pixel-brooklyn':[range('pixelStep','Pixel border step',5,2,8)],
 'scarlet-shadow':[range('splitRule','Split accent thickness',3,1,8)],
 'crow-cut':[range('featherOpacity','Feather intensity',.88,0,1,.05)],
 'ritual-grid':[range('brushEdge','Ink edge (0 = clean)',1,0,1,1)],
 'crimson-departure':[range('sunRule','Sunset rule',2,0,6)],
 'leap-of-faith':[range('indexTab','Pink corner accent',11,0,18)],
 'winter-watch':[range('neonEdge','Ice-blue edge thickness',2,0,6)],
 'knight-signal':[range('signalBorder','Signal border',0,0,5)],
 'gotham-eclipse':[range('signalBorder','Ivory panel border',0,0,5)],
 'silent-descent':[range('gothamRule','Monochrome top rule',3,1,8)],
 'crimson-ledge':[range('gothamRule','Crimson frame rule',3,1,8)],
 'redline':[range('sunRule','Editorial top rule',4,0,8)],
 'editorial-brutalism':[range('printRule','Grid rule weight',1.4,.4,3,.1)],
 'swiss-modernist':[range('printRule','Grid rule weight',1,.4,3,.1)]
};
export const familyId=id=>id.replace(/-phone$/,'');
export const familyControls=id=>settings[familyId(id)]??[];
export function studioOption(r,key,fallback,min,max){const n=r?.preferences?.studioAppearance?.[key];return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;}
