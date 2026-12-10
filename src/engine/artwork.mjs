// Trusted theme assets only. SVGs embed raster bytes, never remote URLs or SVG markup.
export const MAX_ARTWORK_BYTES=8*1024*1024;
const TYPES=['image/jpeg','image/png','image/webp'];
export function rasterDataUri(bytes,mime){
 if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>MAX_ARTWORK_BYTES||!TYPES.includes(mime))throw new Error('Unsupported artwork format or size');
 const valid=mime==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:mime==='image/png'?[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v):String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
 if(!valid)throw new Error('Artwork file does not match its format');
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return 'data:'+mime+';base64,'+btoa(binary);
}
const pending=new Map();
export async function loadRaster(url,mime='image/jpeg'){
 const key=String(url)+'|'+mime;
 if(!pending.has(key))pending.set(key,(async()=>{
  const response=await fetch(url,{credentials:'same-origin',mode:'same-origin',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw new Error('Prototype artwork is not installed. See the Crimson Knight setup instructions.');
  if(Number(response.headers.get('content-length'))>MAX_ARTWORK_BYTES)throw new Error('Artwork exceeds 8 MB');
  const bytes=new Uint8Array(await response.arrayBuffer());const uri=rasterDataUri(bytes,mime);
  if(typeof createImageBitmap==='function'){const bitmap=await createImageBitmap(new Blob([bytes],{type:mime}));try{if(bitmap.width*bitmap.height>24000000)throw new Error('Artwork exceeds 24 megapixels');}finally{bitmap.close();}}
  return uri;
 })().catch(e=>{pending.delete(key);throw e;}));
 return pending.get(key);
}
export function assertRasterUri(uri){if(typeof uri!=='string'||uri.length>MAX_ARTWORK_BYTES*1.34+64||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(uri))throw new Error('Expected an embedded raster artwork asset');return uri;}
