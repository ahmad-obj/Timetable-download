const capabilities={layouts:['calendar'],compositions:['full','schedule-only']};
const desktop=[
{id:'solitude',name:'Solitude — Signature',asset:'solitude.jpg',source:'https://i.pinimg.com/originals/df/86/39/df86392c7d5be3137dcb72bd630a01ef.jpg',description:'Translucent ivory glass over manga linework'},
{id:'joy-boy',name:'Joy Boy',asset:'joy-boy.jpg',source:'https://images8.alphacoders.com/132/1323775.jpeg',description:'Cloud-shaped ink frames / playful purple'},
{id:'dawn-of-freedom',name:'Dawn of Freedom',asset:'dawn-of-freedom.jpg',source:'https://www.wallsnapy.com/monkey-d-luffy-one-piece-minimalistic-live-wallpapers-7/',description:'Golden sky / silhouetted editorial'},
{id:'city-of-tears',name:'City of Tears',asset:'city-of-tears.jpg',source:'https://wallpapercave.com/wp/wp11937393.jpg',description:'Twin gothic schedules / protected fountain',layout:'split-agenda'},
{id:'silksong',name:'Silksong',asset:'silksong.jpg',source:'https://wallhaven.cc/w/k7331q',description:'Deep teal / ivory threadwork'}
].map(e=>({...e,deviceMode:'desktop',version:2,variants:['default'],capabilities:e.layout?{...capabilities,layouts:[e.layout]}:capabilities}));
export const mangaEditions=[...desktop,...desktop.filter(e=>['joy-boy','dawn-of-freedom','silksong'].includes(e.id)).map(e=>({...e,id:e.id+'-phone',base:e.id,deviceMode:'phone-lock',description:e.description+' · Lock screen'}))];
