// A uniform affine transform of the live timetable, never of the background.
// The canonical scene remains unchanged; drag deltas are in SVG user units.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function defaultPlacement(scene){const b=scene.calendarBounds;return b?{x:b.x,y:b.y,scale:1}:null;}
export function constrainPlacement(scene,value){
 const b=scene.calendarBounds,a=scene.editBounds;if(!b||!a)return null;
 if(!value||![value.x,value.y,value.scale].every(Number.isFinite))return defaultPlacement(scene);
 const max=Math.min(1.75,a.w/b.w,a.h/b.h),min=Math.min(.55,max);
 const scale=clamp(value.scale,min,max);
 return {x:clamp(value.x,a.x,a.x+a.w-b.w*scale),y:clamp(value.y,a.y,a.y+a.h-b.h*scale),scale};
}
export function placementTransform(scene,value){const p=constrainPlacement(scene,value),b=scene.calendarBounds;return p?`translate(${p.x} ${p.y}) scale(${p.scale}) translate(${-b.x} ${-b.y})`:'';}
export function placeScene(scene,value){
 if(!scene.calendarBounds||!value)return scene;
 const p=constrainPlacement(scene,value),transform=placementTransform(scene,p);
 return {...scene,svg:scene.svg.replace('<g data-calendar-layer="true">',`<g data-calendar-layer="true" transform="${transform}">`),placement:p};
}
