import {cinemaEditions} from '../engine/themes/approved/cinema-manifests.mjs';
import {editions} from '../engine/themes/gotham-manifests.mjs';
import {mangaEditions} from '../engine/themes/approved/manga-manifests.mjs';
import {inkEditions} from '../engine/themes/approved/ink-manifests.mjs';
import {spiderEditions} from '../engine/themes/approved/spider-manifests.mjs';
import {approvedEditions} from '../engine/themes/approved-manifests.mjs';
import {graphicEditions} from '../engine/themes/graphic-editions.mjs';
import {manifest as axon} from '../engine/themes/axon-manifest.mjs';
import {manifest as playbill} from '../engine/themes/playbill-manifest.mjs';
import {manifest as negativeDays} from '../engine/themes/negative-days-manifest.mjs';
import {manifest as monument} from '../engine/themes/monument-manifest.mjs';
import {manifest as typeSpecimen} from '../engine/themes/type-specimen-manifest.mjs';
import {manifest as gridType} from '../engine/themes/grid-type-manifest.mjs';
import {manifest as numberField} from '../engine/themes/number-field-manifest.mjs';
import {manifest as brokenGrid} from '../engine/themes/broken-grid-manifest.mjs';
import {manifest as timeFold} from '../engine/themes/time-fold-manifest.mjs';
import {manifest as inkRegister} from '../engine/themes/ink-register-manifest.mjs';
import {manifest as blueprintOfTime} from '../engine/themes/blueprint-of-time-manifest.mjs';
import {manifest as interval} from '../engine/themes/interval-manifest.mjs';
// Collection and specimen metadata: renderer modules remain independent of gallery organization.
export const collections=[{id:'essentials',name:'Essentials',description:'Simple, clear, made for every day.'},{id:'abstract',name:'Abstract & Generative',description:'Geometry, color and computation.'},{id:'editorial',name:'Editorial & Typography',description:'Type-led compositions.'},{id:'special',name:'Special Editions',description:'Original, individually directed artwork.'}];
// A device family is an art-direction boundary, not a resize setting.
export const families=[
 {id:'desktop',name:'Desktop',description:'Landscape wallpapers for laptops and monitors.',preview:{width:960,height:600},range:[1.01,4]},
 {id:'phone-lock',name:'Phone lock screen',description:'Portrait artwork with space for the clock.',preview:{width:540,height:1170},range:[0.3,0.75]},
 {id:'tablet',name:'Tablet',description:'Tablet-specific landscape and portrait compositions.',preview:{width:960,height:720},range:[0.65,1.8]}
];
export const presets={desktop:['1920x1200','1920x1080','2560x1440','3440x1440','3840x2160'],tablet:['2048x1536','1536x2048','1920x1280','1080x1080'],'phone-lock':['1080x2340','1080x2400','1080x1920'],custom:['custom']};
// Generic reference specimens intentionally share the existing Swiss renderer. Future art can use independent modules and IDs.
const reference=[{id:'daylight',themeId:'swiss',variantId:'default',name:'Daylight',description:'Ivory and cobalt · Reference design',collectionIds:['essentials']},{id:'after-hours',themeId:'swiss',variantId:'night',name:'After Hours',description:'Deep navy and soft blue · Reference design',collectionIds:['essentials']}];
const references=families.flatMap(f=>reference.map(s=>{
 const phone=f.id==='phone-lock',layoutStyle=phone?(s.id==='daylight'?'calendar':'agenda'):'auto';
 return {...s,id:f.id==='desktop'?s.id:f.id+'-'+s.id,deviceMode:f.id,layoutStyle,
  name:phone?s.name+(layoutStyle==='calendar'?' · Calendar':' · Agenda'):s.name,
  description:phone?s.description+(layoutStyle==='calendar'?' · Weekly grid':' · Exam list'):s.description};
}));
export const crimsonPrototype={id:'crimson-knight-desktop',themeId:'crimson-knight',variantId:'default',name:'Crimson Knight',description:'Desktop · private artwork prototype',collectionIds:['special'],deviceMode:'desktop',layoutStyle:'calendar',ratioRange:[1.6,2.5],presets:['1920x1200','1920x1080','2560x1440','3440x1440','3840x2160']};
export const gothamPrototypes=editions.map(e=>({id:e.id+'-edition',themeId:e.id,variantId:'default',name:e.name,description:e.description,collectionIds:['special'],deviceMode:e.deviceMode,layoutStyle:'calendar',prototype:true,ratioRange:e.deviceMode==='desktop'?[1.6,2.5]:[0.4,0.57]}));
export const graphicSpecimens=graphicEditions.map(e=>({id:e.id,themeId:e.id,variantId:'default',name:e.name,description:e.description,collectionIds:[e.collection],deviceMode:e.deviceMode,layoutStyle:'calendar',ratioRange:e.deviceMode==='desktop'?[1.6,2.5]:[.4,.57]}));
const axonSpecimen={id:axon.id,themeId:axon.id,variantId:'default',name:axon.name,description:axon.description,collectionIds:['abstract'],deviceMode:'desktop',layoutStyle:'date-modules',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false};
const playbillSpecimen={id:playbill.id,themeId:playbill.id,variantId:'default',name:playbill.name,description:playbill.description,collectionIds:['editorial'],deviceMode:'desktop',layoutStyle:'broadside',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const negativeDaysSpecimen={id:negativeDays.id,themeId:negativeDays.id,variantId:'default',name:negativeDays.name,description:negativeDays.description,collectionIds:['abstract'],deviceMode:'desktop',layoutStyle:'calendar',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],defaultNameStyle:'compact'};
const monumentSpecimen={id:monument.id,themeId:monument.id,variantId:'default',name:monument.name,description:monument.description,collectionIds:['essentials'],deviceMode:'desktop',layoutStyle:'date-modules',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const typeSpecimenSpecimen={id:typeSpecimen.id,themeId:typeSpecimen.id,variantId:'default',name:typeSpecimen.name,description:typeSpecimen.description,collectionIds:['editorial'],deviceMode:'desktop',layoutStyle:'date-modules',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const gridTypeSpecimen={id:gridType.id,themeId:gridType.id,variantId:'default',name:gridType.name,description:gridType.description,collectionIds:['editorial'],deviceMode:'desktop',layoutStyle:'calendar',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],defaultNameStyle:'compact'};
const numberFieldSpecimen={id:numberField.id,themeId:numberField.id,variantId:'default',name:numberField.name,description:numberField.description,collectionIds:['abstract'],deviceMode:'desktop',layoutStyle:'agenda',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const brokenGridSpecimen={id:brokenGrid.id,themeId:brokenGrid.id,variantId:'default',name:brokenGrid.name,description:brokenGrid.description,collectionIds:['editorial'],deviceMode:'desktop',layoutStyle:'split-agenda',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const timeFoldSpecimen={id:timeFold.id,themeId:timeFold.id,variantId:'default',name:timeFold.name,description:timeFold.description,collectionIds:['abstract'],deviceMode:'desktop',layoutStyle:'date-modules',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const inkRegisterSpecimen={id:inkRegister.id,themeId:inkRegister.id,variantId:'default',name:inkRegister.name,description:inkRegister.description,collectionIds:['editorial'],deviceMode:'desktop',layoutStyle:'split-agenda',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const blueprintOfTimeSpecimen={id:blueprintOfTime.id,themeId:blueprintOfTime.id,variantId:'default',name:blueprintOfTime.name,description:blueprintOfTime.description,collectionIds:['abstract'],deviceMode:'desktop',layoutStyle:'calendar',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],defaultNameStyle:'compact'};
const intervalSpecimen={id:interval.id,themeId:interval.id,variantId:'default',name:interval.name,description:interval.description,collectionIds:['abstract'],deviceMode:'desktop',layoutStyle:'agenda',ratioRange:[1.6,1.8],presets:['1920x1080','1920x1200','2560x1440','3840x2160'],preparationDays:false,defaultNameStyle:'compact'};
const allApproved=[...approvedEditions,...spiderEditions,...inkEditions,...mangaEditions,...cinemaEditions];
export const approvedSpecimens=allApproved.map(e=>({id:e.id,themeId:e.id,variantId:'default',name:e.name,description:e.description,collectionIds:['special'],deviceMode:e.deviceMode,layoutStyle:e.layout??'calendar',ratioRange:e.deviceMode==='desktop'?[1.6,2.5]:[.4,.57]}));
export const specimens=[...references,...graphicSpecimens,axonSpecimen,playbillSpecimen,negativeDaysSpecimen,monumentSpecimen,typeSpecimenSpecimen,gridTypeSpecimen,numberFieldSpecimen,brokenGridSpecimen,timeFoldSpecimen,inkRegisterSpecimen,blueprintOfTimeSpecimen,intervalSpecimen];
let availableApproved=new Set(),availableGotham=new Set();
function refreshAvailable(){
 const gotham=gothamPrototypes.filter(s=>availableGotham.has(editions.find(e=>e.id===s.themeId).art));
 const approved=approvedSpecimens.filter(s=>availableApproved.has(allApproved.find(e=>e.id===s.themeId).asset));
 specimens.splice(0,specimens.length,...references,...graphicSpecimens,axonSpecimen,playbillSpecimen,negativeDaysSpecimen,monumentSpecimen,typeSpecimenSpecimen,gridTypeSpecimen,numberFieldSpecimen,brokenGridSpecimen,timeFoldSpecimen,inkRegisterSpecimen,blueprintOfTimeSpecimen,intervalSpecimen,...gotham,...approved);
}
export function setApprovedAvailability(available){availableApproved=new Set(available);refreshAvailable();}
export async function detectApprovedAssets(fetchAsset=fetch){
 const found=await Promise.all([...new Set(allApproved.map(e=>e.asset))].map(async name=>{try{const response=await fetchAsset('./src/engine/themes/assets/approved/'+name,{method:'HEAD',signal:AbortSignal.timeout(3000)});return response.ok&&/^image\/jpeg(?:;|$)/i.test(response.headers.get('content-type')??'')?name:null;}catch{return null;}}));
 const available=new Set(found.filter(Boolean));setApprovedAvailability(available);return available;
}
// The normal gallery exposes an artwork edition only if its asset is installed.
export function setGothamAvailability(available){
 availableGotham=new Set(available);refreshAvailable();
}
export async function detectGothamAssets(fetchAsset=fetch){
 const names=[...new Set(editions.map(e=>e.art))];
 const found=await Promise.all(names.map(async name=>{
  try{const response=await fetchAsset('./src/engine/themes/assets/'+name,{method:'HEAD',signal:AbortSignal.timeout(3000)});
   return response.ok&&/^image\/jpeg(?:;|$)/i.test(response.headers.get('content-type')??'')?name:null;
  }catch{return null;}
 }));
 const available=new Set(found.filter(Boolean));setGothamAvailability(available);return available;
}
export const familyOf=id=>families.find(f=>f.id===id);
export const specimensFor=id=>specimens.filter(s=>s.deviceMode===id);
export const activeCollections=id=>collections.filter(c=>(id?specimensFor(id):specimens).some(s=>s.collectionIds.includes(c.id)));
export function specimenPresets(s){return s.presets??presets[s.deviceMode]??[];}
export function assertDeviceDimensions(s,{width,height}){
 const f=familyOf(s.deviceMode),range=s.ratioRange??f?.range;
 if(!range||![width,height].every(x=>Number.isFinite(x)&&x>0)||width/height<range[0]||width/height>range[1])throw new RangeError('These dimensions do not suit this '+(f?.name??'device')+' design. Choose a compatible size or another device collection.');
 return {width,height};
}
