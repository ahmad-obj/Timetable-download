import {cinemaEditions} from './themes/approved/cinema-manifests.mjs';
import {createScene} from './scene.mjs';
import {FONT} from './layout.mjs';
import {assertThemeCapabilities,themePreferences} from './capabilities.mjs';
import {manifest as swiss} from './themes/swiss-manifest.mjs';
import {manifest as crimson} from './themes/crimson-manifest.mjs';
import {editions} from './themes/gotham-manifests.mjs';
import {mangaEditions} from './themes/approved/manga-manifests.mjs';
import {inkEditions} from './themes/approved/ink-manifests.mjs';
import {spiderEditions} from './themes/approved/spider-manifests.mjs';
import {approvedEditions} from './themes/approved-manifests.mjs';
import {graphicEditions} from './themes/graphic-editions.mjs';
import {manifest as axon} from './themes/axon-manifest.mjs';
import {manifest as playbill} from './themes/playbill-manifest.mjs';
import {manifest as negativeDays} from './themes/negative-days-manifest.mjs';
import {manifest as monument} from './themes/monument-manifest.mjs';
import {manifest as typeSpecimen} from './themes/type-specimen-manifest.mjs';
import {manifest as gridType} from './themes/grid-type-manifest.mjs';
import {manifest as numberField} from './themes/number-field-manifest.mjs';
import {manifest as brokenGrid} from './themes/broken-grid-manifest.mjs';
import {manifest as timeFold} from './themes/time-fold-manifest.mjs';
import {manifest as inkRegister} from './themes/ink-register-manifest.mjs';
import {manifest as blueprintOfTime} from './themes/blueprint-of-time-manifest.mjs';
import {manifest as interval} from './themes/interval-manifest.mjs';
const registry=new Map([[swiss.id,{manifest:swiss,load:()=>import('./themes/swiss.mjs')}],[crimson.id,{manifest:crimson,load:()=>import('./themes/crimson.mjs')}] ]);
for(const edition of editions) registry.set(edition.id,{manifest:edition,load:async()=>({theme:(await import('./themes/gotham.mjs')).makeGothamTheme(edition)})});
// Print editions have a dedicated loader: never send their bases to the legacy palette renderer.
for(const edition of graphicEditions){
 const print=['brutalism','modernist'].includes(edition.base);
 registry.set(edition.id,{manifest:edition,load:async()=>({theme:print
  ?(await import('./themes/print-editions.mjs')).makePrintEdition(edition)
  :(await import('./themes/graphic.mjs')).makeGraphicTheme(edition)})});
}
registry.set(axon.id,{manifest:axon,load:()=>import('./themes/axon.mjs?v=2')});
registry.set(playbill.id,{manifest:playbill,load:()=>import('./themes/playbill.mjs')});
registry.set(negativeDays.id,{manifest:negativeDays,load:()=>import('./themes/negative-days.mjs?v=2')});
registry.set(monument.id,{manifest:monument,load:()=>import('./themes/monument.mjs?v=2')});
registry.set(typeSpecimen.id,{manifest:typeSpecimen,load:()=>import('./themes/type-specimen.mjs?v=2')});
registry.set(gridType.id,{manifest:gridType,load:()=>import('./themes/grid-type.mjs?v=2')});
registry.set(numberField.id,{manifest:numberField,load:()=>import('./themes/number-field.mjs?v=2')});
registry.set(brokenGrid.id,{manifest:brokenGrid,load:()=>import('./themes/broken-grid.mjs?v=2')});
registry.set(timeFold.id,{manifest:timeFold,load:()=>import('./themes/time-fold.mjs?v=2')});
registry.set(inkRegister.id,{manifest:inkRegister,load:()=>import('./themes/ink-register.mjs?v=2')});
registry.set(blueprintOfTime.id,{manifest:blueprintOfTime,load:()=>import('./themes/blueprint-of-time.mjs?v=2')});
registry.set(interval.id,{manifest:interval,load:()=>import('./themes/interval.mjs?v=3')});
const approvedLoaders={
 ...Object.fromEntries(['arrakis','imperial-vector','event-horizon','orange-dystopia','neon-metropolis'].map(id=>[id,()=>import('./themes/approved/cinema.mjs').then(m=>m.makeCinema)])),
 ...Object.fromEntries(['solitude','joy-boy','dawn-of-freedom','city-of-tears','silksong'].map(id=>[id,()=>import('./themes/approved/manga.mjs').then(m=>m.makeManga)])),
 'malevolent-shrine':()=>import('./themes/approved/malevolent-shrine.mjs').then(m=>m.makeShrine),
 'crow-cut':()=>import('./themes/approved/crimson-departure.mjs').then(m=>m.makeDeparture),
 'ritual-grid':()=>import('./themes/approved/crimson-departure.mjs').then(m=>m.makeDeparture),
 'crimson-departure':()=>import('./themes/approved/crimson-departure.mjs').then(m=>m.makeDeparture),
 'blade-outline':()=>import('./themes/approved/blade-outline.mjs').then(m=>m.makeBlade),
 'heavy-rain-original':()=>import('./themes/approved/heavy-rain.mjs').then(m=>m.makeHeavyRain),
 'heavy-rain-signature':()=>import('./themes/approved/heavy-rain.mjs').then(m=>m.makeHeavyRain),
 'red-ink':()=>import('./themes/approved/red-ink.mjs').then(m=>m.makeRedInk),
 'sketchbook':()=>import('./themes/approved/sketchbook.mjs').then(m=>m.makeSketchbook),
 'leap-of-faith':()=>import('./themes/approved/leap-of-faith.mjs').then(m=>m.makeLeap),
 'winter-watch':()=>import('./themes/approved/winter-watch.mjs').then(m=>m.makeWinter),
 'scarlet-shadow':()=>import('./themes/approved/split-panels.mjs').then(m=>m.makeSplitTheme),
 'pixel-brooklyn':()=>import('./themes/approved/split-panels.mjs').then(m=>m.makeSplitTheme),
 'sentinel':()=>import('./themes/approved/sentinel.mjs').then(m=>m.makeSentinel),
};
for(const edition of [...approvedEditions,...spiderEditions,...inkEditions,...mangaEditions,...cinemaEditions]) registry.set(edition.id,{manifest:edition,load:async()=>({theme:(await approvedLoaders[edition.base??edition.id]())(edition)})});
export function registerTheme(manifest,load){if(!manifest?.id||registry.has(manifest.id)||typeof load!=='function')throw new Error('Invalid or duplicate theme');assertThemeCapabilities(manifest);registry.set(manifest.id,{manifest,load});}
export async function loadTheme(themeId){const entry=registry.get(themeId);if(!entry)throw Error("Unknown theme");const {theme}=await entry.load();if(theme?.id!==entry.manifest.id||typeof theme.compose!=="function")throw Error("Theme contract mismatch");return theme;}
export const listThemes=()=>[...registry.values()].map(x=>x.manifest);
export async function render(input,measure){const entry=registry.get(input.themeId??'swiss');if(!entry)throw new Error('Unknown theme');const {theme}=await entry.load();if(theme?.id!==entry.manifest.id||typeof theme.compose!=='function')throw new Error('Theme contract mismatch');const assets=theme.loadAssets?await theme.loadAssets():{};return createScene({...input,preferences:themePreferences(entry.manifest,input.preferences)},theme,measure,assets);}
export function browserMeasure(){const ctx=document.createElement('canvas').getContext('2d');if(!ctx)throw new Error('Canvas unavailable');return (text,size,weight,font=FONT)=>{ctx.font=weight+' '+size+'px '+font;return ctx.measureText(text).width+1;};}
export const svgBlob=scene=>new Blob([scene.svg],{type:'image/svg+xml;charset=utf-8'});
export async function pngBlob(scene){
  const url=URL.createObjectURL(svgBlob(scene));const canvas=document.createElement('canvas');
  try{const image=new Image();image.src=url;await image.decode();canvas.width=scene.width;canvas.height=scene.height;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');ctx.drawImage(image,0,0,scene.width,scene.height);return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG export failed')),'image/png'));}
  finally{URL.revokeObjectURL(url);canvas.width=canvas.height=0;}
}
