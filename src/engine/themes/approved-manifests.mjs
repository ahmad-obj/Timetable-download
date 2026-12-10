// Exact, owner-approved source identities. Missing artwork is never substituted.
const capabilities={layouts:['calendar'],compositions:['full','schedule-only']};
const desktop=[
 {id:'heavy-rain-original',name:'Heavy Rain — Original',asset:'heavy-rain.jpg',source:'https://steamcommunity.com/sharedfiles/filedetails/?id=1680674205',description:'Storm blue / cinematic examination grid'},
 {id:'heavy-rain-signature',name:'Heavy Rain — Signature',asset:'heavy-rain.jpg',source:'https://steamcommunity.com/sharedfiles/filedetails/?id=1680674205',description:'Fine rain-line dividers / stripped-back schedule'},
 {id:'red-ink',name:'Red Ink',asset:'red-ink.jpg',source:'https://wall.alphacoders.com/big.php?i=817547',description:'Crimson / comic-print examination blocks'},
 {id:'sketchbook',name:'Sketchbook',asset:'sketchbook.jpg',source:'https://images2.alphacoders.com/663/663256.jpg',description:'Warm paper / red construction lines'},
 {id:'sentinel',name:'Sentinel',asset:'sentinel.jpg',source:'https://images5.alphacoders.com/425/425931.jpg',description:'Powder blue / outlined comic captions'},
] .map(e=>({...e,deviceMode:'desktop',version:2,variants:['default'],capabilities}));
export const approvedEditions=[...desktop,...desktop.filter(e=>['red-ink','sketchbook','sentinel'].includes(e.id)).map(e=>({...e,id:e.id+'-phone',base:e.id,deviceMode:'phone-lock',description:e.description+' · Lock screen'}))];
