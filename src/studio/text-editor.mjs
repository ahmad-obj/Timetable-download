import {pixelText,pixelMeasure} from '../engine/themes/approved/pixel-glyphs.mjs';
const NS='http://www.w3.org/2000/svg';
const SELECTOR='text,[data-pixel-text]';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const validColor=v=>/^#[0-9a-f]{6}$/i.test(v);
const validSize=v=>Number.isFinite(v)&&v>=8&&v<=300;
export function readText(node){
 const pixel=node.hasAttribute('data-pixel-text');
 return {pixel,path:pixel?node.getAttribute('d'):null,value:pixel?node.getAttribute('data-pixel-text'):node.textContent,size:Number(node.getAttribute(pixel?'data-pixel-size':'font-size'))||24,color:node.getAttribute('fill')||'#000000',transform:node.getAttribute('transform')||'',dx:0,dy:0,hidden:false};
}
export function applyText(node,original,patch){
 const p={...original,...patch};
 if(original.pixel){
  if(p.value===original.value&&p.size===original.size){node.setAttribute('d',original.path);}else if(p.value!==node.getAttribute('data-pixel-text')||p.size!==Number(node.getAttribute('data-pixel-size'))){
   node.setAttribute('d','');
   pixelText({path(d){node.setAttribute('d',d);}},p.value,Number(node.getAttribute('data-pixel-x')),Number(node.getAttribute('data-pixel-y')),p.size,p.color);
  }
  node.setAttribute('data-pixel-text',p.value);
  node.setAttribute('data-pixel-size',p.size);
 }else{
  if(node.textContent!==p.value)node.textContent=p.value;
  if(p.size!==original.size||node.hasAttribute('font-size'))node.setAttribute('font-size',p.size);
 }
 node.setAttribute('fill',p.color);
 const transform=[original.transform,(p.dx||p.dy)?'translate('+p.dx+' '+p.dy+')':''].filter(Boolean).join(' ');
 if(transform)node.setAttribute('transform',transform);else node.removeAttribute('transform');
 if(p.hidden)node.setAttribute('display','none');else node.removeAttribute('display');
}
function makeText(svg,entry){
 const el=svg.ownerDocument.createElementNS(NS,'text');
 el.setAttribute('x',entry.x);el.setAttribute('y',entry.y);el.setAttribute('font-size',entry.size);el.setAttribute('fill',entry.color);el.setAttribute('font-weight','700');
 el.textContent=entry.value;
 const g=svg.querySelector('g[font-family]');if(g)el.setAttribute('font-family',g.getAttribute('font-family'));
 svg.append(el);return el;
}
export function textEditor({board,toggle,panel,layer,value,size,color,add,remove,reset,resetAll,done,status,calendarEditing,finishCalendar}){
 let scene=null,svg=null,entries=[],originalCount=0,selected=-1,active=false,drag=null;
 const say=t=>{status.textContent=t;};
 const current=()=>entries[selected];
 const dirty=()=>entries.some(e=>e.added||Object.keys(e.patch).length);
 function refreshList(){
  layer.replaceChildren(...entries.map((e,i)=>{const p={...e.original,...e.patch};return new Option((p.hidden?'Removed: ':'')+(p.value||'(empty)').slice(0,70),String(i));}));
  layer.value=String(selected);
 }
 function highlight(){for(const e of entries)e.node.removeAttribute('data-text-active');const e=current();if(active&&e&&!e.patch.hidden)e.node.setAttribute('data-text-active','true');}
 function controls(){
  const e=current(),p=e?{...e.original,...e.patch}:null;
  for(const el of [layer,value,size,color,remove,reset])el.disabled=!e;
  if(p){value.value=p.value;size.value=Math.round(p.size);color.value=validColor(p.color)?p.color:'#000000';remove.textContent=p.hidden?'Restore':'Remove';}
  else{value.value='';size.value='';color.value='#000000';}
  resetAll.disabled=!dirty();add.disabled=!scene||entries.length-originalCount>=32;highlight();
 }
 function select(i){selected=entries[i]?i:-1;refreshList();controls();say('');}
 function open(i=selected){if(!scene)return;finishCalendar();active=true;panel.hidden=false;toggle.setAttribute('aria-expanded','true');board.classList.add('is-text-editing');select(i>=0?i:entries.length?0:-1);}
 function close(){active=false;panel.hidden=true;toggle.setAttribute('aria-expanded','false');board.classList.remove('is-text-editing');drag=null;highlight();say('');}
 function change(next,updateControls=true){
  const e=current();if(!e)return false;const p={...e.original,...e.patch,...next};
  if((p.size!==e.original.size&&!validSize(p.size))||!validColor(p.color)||(p.value!==e.original.value&&p.value.length>160)){say('Use a text size from 8 to 300.');return false;}
  if(e.original.pixel&&!Number.isFinite(pixelMeasure(p.value,p.size))){say('This pixel font does not support that character.');return false;}
  for(const [k,v] of Object.entries(next)){if(v===e.original[k])delete e.patch[k];else e.patch[k]=v;}
  applyText(e.node,e.original,e.patch);refreshList();if(updateControls)controls();else{resetAll.disabled=!dirty();highlight();}say('');return true;
 }
 function resetOne(){
  const e=current();if(!e)return;if(e.added){e.node.remove();entries.splice(selected,1);select(Math.min(selected,entries.length-1));return;}
  e.patch={};applyText(e.node,e.original,{});select(selected);
 }
 function resetEverything(){
  for(const e of entries){if(e.added)e.node.remove();else{e.patch={};applyText(e.node,e.original,{});}}
  entries=entries.slice(0,originalCount);select(Math.min(selected,entries.length-1));
 }
 function addText(){
  if(!scene||entries.length-originalCount>=32)return;
  const box=svg.viewBox.baseVal,prior=current(),base=prior?{...prior.original,...prior.patch}:null;
  const label={value:'New text',x:box.x+box.width*.12,y:box.y+box.height*.15,size:clamp(Math.round(base?.size||box.width*.025),12,60),color:validColor(base?.color)?base.color:entries[0]?.original.color||'#000000'};
  const node=makeText(svg,label),original=readText(node);entries.push({node,original,patch:{},added:true,label});select(entries.length-1);value.focus();value.select();
 }
 function localPoint(e,node){const m=node.parentNode.getScreenCTM();return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null;}
 function move(dx,dy){const e=current();if(!e)return;const p={...e.original,...e.patch};change({dx:Math.round((p.dx+dx)*100)/100,dy:Math.round((p.dy+dy)*100)/100},false);}
 toggle.onclick=()=>{if(active)close();else open();};done.onclick=()=>{close();toggle.focus({preventScroll:true});};
 layer.onchange=()=>select(Number(layer.value));value.oninput=()=>change({value:value.value},false);size.onchange=()=>{if(!change({size:Number(size.value)}))size.value=Math.round((current()?.patch.size??current()?.original.size)||24);};color.oninput=()=>change({color:color.value},false);
 add.onclick=addText;remove.onclick=()=>{const e=current();if(e)change({hidden:!e.patch.hidden});};reset.onclick=resetOne;resetAll.onclick=resetEverything;
 board.addEventListener('pointerdown',e=>{
  if(!scene||calendarEditing()||e.button!==0)return;const node=e.target.closest?.(SELECTOR),i=entries.findIndex(x=>x.node===node);if(i<0||entries[i].patch.hidden)return;
  e.preventDefault();open(i);const at=localPoint(e,node);if(!at)return;const p={...entries[i].original,...entries[i].patch};drag={i,at,dx:p.dx,dy:p.dy,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  try{board.setPointerCapture(e.pointerId);}catch{}
 });
 board.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId||!active)return;const entry=entries[drag.i];if(!entry)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;drag.moved=true;
  const at=localPoint(e,entry.node);if(!at)return;
  change({dx:Math.round((drag.dx+at.x-drag.at.x)*100)/100,dy:Math.round((drag.dy+at.y-drag.at.y)*100)/100},false);
 });
 board.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId&&!drag.moved){value.focus();value.select();}drag=null;});
 for(const name of ['pointercancel','lostpointercapture'])board.addEventListener(name,()=>{drag=null;});
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){close();toggle.focus();return;}if(!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const d=e.shiftKey?20:4;move(e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0,e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0);});
 return {setScene(next){close();scene=next;svg=board.querySelector('svg');entries=svg?[...svg.querySelectorAll(SELECTOR)].map(node=>({node,original:readText(node),patch:{},added:false})):[];originalCount=entries.length;selected=-1;toggle.disabled=!svg;refreshList();controls();},clear(){close();scene=null;svg=null;entries=[];originalCount=0;selected=-1;toggle.disabled=true;refreshList();controls();},close,exportScene(base){
  if(!base||!dirty())return base;
  const doc=new DOMParser().parseFromString(base.svg,'image/svg+xml'),root=doc.documentElement,nodes=[...root.querySelectorAll(SELECTOR)];
  if(nodes.length!==originalCount||root.localName!=='svg')throw Error('Wallpaper text no longer matches this layout');
  for(let i=0;i<originalCount;i++){const e=entries[i];if(Object.keys(e.patch).length)applyText(nodes[i],e.original,e.patch);}
  for(const e of entries.slice(originalCount)){if(e.patch.hidden)continue;const node=makeText(root,e.label);applyText(node,e.original,e.patch);}
  return {...base,svg:new XMLSerializer().serializeToString(root)};
 }};
}
