// Bound cached SVG strings by estimated UTF-16 memory as well as entry count.
export function createGalleryCache({maxEntries=64,maxBytes=24*1024*1024}={}){
 const entries=new Map();let bytes=0,context;
 const remove=k=>{if(entries.has(k)){bytes-=entries.get(k).length*2;entries.delete(k);}};
 return {
  setContext(next){if(next!==context){entries.clear();bytes=0;context=next;}},
  get(k){const value=entries.get(k);if(value!==undefined){entries.delete(k);entries.set(k,value);}return value;},
  set(k,value){remove(k);const cost=value.length*2;if(cost>maxBytes||maxEntries<1)return;while(entries.size&&(entries.size>=maxEntries||bytes+cost>maxBytes))remove(entries.keys().next().value);entries.set(k,value);bytes+=cost;},
  get size(){return entries.size;},get bytes(){return bytes;}
 };
}
