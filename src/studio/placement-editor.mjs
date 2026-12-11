import {defaultPlacement,constrainPlacement,placementTransform,placeScene} from '../engine/placement.mjs';
const NS='http://www.w3.org/2000/svg';
export function placementEditor({board,toggle,reset,done,panel,readout,range,changed}){
 let scene=null,placement=null,editing=false,drag=null,overlay=null;
 const svg=()=>board.querySelector('svg');
 const group=()=>svg()?.querySelector('[data-calendar-layer]');
 const point=e=>{const s=svg(),m=s?.getScreenCTM();return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null;};
 function removeOverlay(){overlay?.remove();overlay=null;}
 function refresh(){
  removeOverlay();const s=svg(),g=group();if(!scene?.calendarBounds||!g)return;
  const p=placement??defaultPlacement(scene),b=scene.calendarBounds;
  if(placement)g.setAttribute('transform',placementTransform(scene,p));else g.removeAttribute('transform');
  readout.textContent=Math.round(p.scale*100)+'%';range.max=Math.floor(constrainPlacement(scene,{...p,scale:175}).scale*100);range.value=Math.round(p.scale*100);
  if(!editing)return;
  overlay=document.createElementNS(NS,'g');overlay.setAttribute('data-editor-overlay','true');
  const make=(tag,attrs)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);overlay.append(e);return e;};
  const w=b.w*p.scale,h=b.h*p.scale;const handle=Math.max(12,Math.min(28,18/(s.getScreenCTM()?.a||1)));
  make('rect',{x:p.x,y:p.y,width:w,height:h,fill:'transparent',stroke:'#FFFFFF','stroke-width':2,'stroke-dasharray':'8 5','vector-effect':'non-scaling-stroke',class:'calendar-move','data-drag':'move'});
  for(const [name,dx,dy] of [['nw',0,0],['ne',1,0],['sw',0,1],['se',1,1]])make('rect',{x:p.x+w*dx-handle/2,y:p.y+h*dy-handle/2,width:handle,height:handle,fill:'#FFFFFF',stroke:'#252525','stroke-width':1.5,'vector-effect':'non-scaling-stroke',class:'calendar-handle '+name,'data-drag':name});
  s.append(overlay);
 }
 function mode(on){editing=on&&!!scene?.calendarBounds;toggle.hidden=editing||!!scene?.placementLocked;toggle.disabled=!scene?.calendarBounds;panel.hidden=!editing;board.classList.toggle('is-editing',editing);drag=null;refresh();}
 function set(value){if(!scene)return;placement=constrainPlacement(scene,value);refresh();changed?.();}
 toggle.onclick=()=>{mode(true);panel.focus({preventScroll:true});};done.onclick=()=>{mode(false);toggle.focus({preventScroll:true});};reset.onclick=()=>{placement=null;refresh();changed?.();};
 range.oninput=()=>{if(!scene?.calendarBounds)return;const p=placement??defaultPlacement(scene),b=scene.calendarBounds,scale=Number(range.value)/100;set({scale,x:p.x+(p.scale-scale)*b.w/2,y:p.y+(p.scale-scale)*b.h/2});};
 board.addEventListener('pointerdown',e=>{const kind=e.target.getAttribute('data-drag');if(!editing||!kind||!scene)return;const at=point(e);if(!at)return;e.preventDefault();board.setPointerCapture(e.pointerId);drag={kind,at,p:{...(placement??defaultPlacement(scene))},pointer:e.pointerId};});
 board.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;const at=point(e);if(!at)return;const {kind,p}=drag,b=scene.calendarBounds,dx=at.x-drag.at.x,dy=at.y-drag.at.y;if(kind==='move')set({...p,x:p.x+dx,y:p.y+dy});else{const sx=kind.includes('w')?-1:1,sy=kind.includes('n')?-1:1;const scale=p.scale+(sx*dx*b.w+sy*dy*b.h)/(b.w*b.w+b.h*b.h);const capped=constrainPlacement(scene,{...p,scale}).scale;set({scale:capped,x:p.x+(sx<0?(p.scale-capped)*b.w:0),y:p.y+(sy<0?(p.scale-capped)*b.h:0)});}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,()=>{drag=null;});
 panel.addEventListener('keydown',e=>{if(!scene?.calendarBounds||e.target===range||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const p=placement??defaultPlacement(scene),d=e.shiftKey?24:6;set({...p,x:p.x+(e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0),y:p.y+(e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0)});});
 return {setScene(next,value=null,edit=false){scene=next;placement=value?constrainPlacement(scene,value):null;mode(edit);},setPlacement(value){set(value);},getPlacement(){return scene?(placement??defaultPlacement(scene)):null;},isEditing(){return editing;},exportScene(){return scene?placeScene(scene,placement):null;},clear(){scene=null;placement=null;mode(false);}};
}
