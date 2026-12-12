// Each category has its own expansion state, independent of the selected device.
export const INITIAL_VISIBLE=4;
export const sectionKey=(device,id)=>device+':'+id;
export function gallerySections({collections,specimens,device,collection='all',query='',expanded=new Set()}){
 const search=query.trim().toLowerCase();
 return collections.filter(c=>collection==='all'||c.id===collection).map(c=>{
  const matches=specimens.filter(s=>s.deviceMode===device&&s.collectionIds.includes(c.id)&&s.name.toLowerCase().includes(search));
  const key=sectionKey(device,c.id),open=expanded.has(key),hasMore=matches.length>INITIAL_VISIBLE;
  return {...c,key,open:open&&hasMore,hasMore,total:matches.length,visible:open?matches:matches.slice(0,INITIAL_VISIBLE)};
 }).filter(c=>c.total>0);
}
