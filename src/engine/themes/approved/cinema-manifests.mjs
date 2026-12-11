const desktop=[
 {id:'arrakis',name:'Arrakis',asset:'arrakis.jpg',source:'https://images.hdqwalls.com/download/dune-paul-on-arrakis-mv-3440x1440.jpg',description:'Golden desert / twin editorial panels',layout:'split-agenda'},
 {id:'imperial-vector',name:'Imperial Vector',asset:'imperial-vector.jpg',source:'https://www.deviantart.com/cheetashock/art/Request-Vector-Minimal-Darth-Vader-Wallpaper-451051121',description:'Angular crimson / Imperial geometry',layout:'calendar'},
 {id:'event-horizon',name:'Event Horizon — Signature',asset:'event-horizon.jpg',source:'https://wallhaven.cc/w/9dd3d1',description:'Orbital timeline / ice-blue scientific typography',layout:'agenda'},
 {id:'orange-dystopia',name:'Orange Dystopia',asset:'orange-dystopia.jpg',source:'https://images.hdqwalls.com/download/hd-blade-runner-2049-1h-3440x1440.jpg',description:'Amber optical interface / isolated silhouette',layout:'split-agenda'},
 {id:'neon-metropolis',name:'Neon Metropolis',asset:'neon-metropolis.jpg',source:'https://wallpapersden.com/neon-wave-futuristic-city-wallpaper/1920x768/',description:'Violet translucent grid / cyan-magenta light',layout:'calendar'}
].map(e=>({...e,deviceMode:'desktop',version:1,variants:['default'],capabilities:{layouts:[e.layout],compositions:['full','schedule-only']}}));
export const cinemaEditions=[...desktop,{...desktop[3],id:'orange-dystopia-phone',base:'orange-dystopia',deviceMode:'phone-lock',description:'Amber optical interface / lock screen',layout:'calendar',capabilities:{layouts:['calendar'],compositions:['full','schedule-only']}}];
