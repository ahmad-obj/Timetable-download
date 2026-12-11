// Editor coordinates only. Never alter the export SVG or the document history.
export function cropExtent(W,H,g){
 const pad=Math.min(W,H)*.035,x=Math.min(0,g.x)-pad,y=Math.min(0,g.y)-pad;
 return {x,y,w:Math.max(W,g.x+g.w)+pad-x,h:Math.max(H,g.y+g.h)+pad-y};
}
export function clampPan(p,box,content,zoom){
 const x=Math.max(0,(content.w*zoom-box.w)/2)+Math.min(box.w,content.w*zoom)*.25;
 const y=Math.max(0,(content.h*zoom-box.h)/2)+Math.min(box.h,content.h*zoom)*.25;
 return {x:Math.max(-x,Math.min(x,p.x)),y:Math.max(-y,Math.min(y,p.y))};
}
// Store only successful document states; the caller supplies a bounded debounce.
export function createDraftQueue(write,{delay=500,onError=()=>{},onSaved=()=>{}}={}){
 let timer,latest,chain=Promise.resolve(),enabled=true;
 function flush(){clearTimeout(timer);timer=null;if(!enabled||latest===undefined)return chain;const value=latest;latest=undefined;chain=chain.then(()=>write(value)).then(onSaved,onError);return chain;}
 return {schedule(value){if(!enabled)return;latest=value;clearTimeout(timer);timer=setTimeout(flush,delay);},flush,
  async stop(){enabled=false;clearTimeout(timer);latest=undefined;await chain;},start(){enabled=true;},get enabled(){return enabled;}};
}
