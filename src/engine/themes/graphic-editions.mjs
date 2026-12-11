// Original art directions: each family has its own native composition.
const capabilities={layouts:['calendar'],compositions:['full','schedule-only']};
export const graphicEditions=[
 {id:'editorial-brutalism',name:'Editorial Brutalism',deviceMode:'desktop',description:'Oversized black type / vermilion / ruled calendar',collection:'editorial',base:'brutalism'},
 {id:'swiss-modernist',name:'Swiss Modernist',deviceMode:'desktop',description:'Cobalt / ivory / concentric arcs',collection:'editorial',base:'modernist'},
 {id:'cobalt-index',name:'Cobalt Index',deviceMode:'desktop',description:'Electric blue / white type blocks',collection:'editorial',base:'cobalt'},
 {id:'cobalt-index-phone',name:'Cobalt Index',deviceMode:'phone-lock',description:'Electric blue / portrait calendar',collection:'editorial',base:'cobalt'},
 {id:'redline',name:'Redline',deviceMode:'desktop',description:'Newsprint / vermilion / sharp editorial rules',collection:'editorial',base:'redline'},
 {id:'solar-archive',name:'Solar Archive',deviceMode:'desktop',description:'Midnight ink / amber horizon',collection:'abstract',base:'solar'},
 {id:'solar-archive-phone',name:'Solar Archive',deviceMode:'phone-lock',description:'Amber horizon / portrait calendar',collection:'abstract',base:'solar'},
].map(e=>({...e,version:1,variants:['default'],capabilities}));
