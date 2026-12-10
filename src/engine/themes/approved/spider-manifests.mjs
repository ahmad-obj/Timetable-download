const both=['full','schedule-only'];
const desktop=[
 {id:'leap-of-faith',name:'Leap of Faith',asset:'leap-of-faith.jpg',source:'https://wallpaper.dog/large/20671320.jpg',description:'Inverted skyline / cinematic blue',layout:'calendar'},
 {id:'winter-watch',name:'Winter Watch',asset:'winter-watch.jpg',source:'https://sweezy-wallpapers.com/wallpapers/marvel-spiderman-silhouetted-standing-over-night-city-skyline-desktop-wallpaper',description:'Icy skyline / luminous night grid',layout:'calendar'},
 {id:'scarlet-shadow',name:'Scarlet Shadow',asset:'scarlet-shadow.jpg',source:'https://wallpapercave.com/wp/wp13386048.jpg',description:'Crimson and teal / chronological split agenda',layout:'split-agenda'},
 {id:'pixel-brooklyn',name:'Pixel Brooklyn — Signature',asset:'pixel-brooklyn.jpg',source:'https://wall.alphacoders.com/big.php?i=1013796',description:'Pixel glyphs / twin retro game panels',layout:'split-agenda',personalUse:true},
].map(e=>({...e,deviceMode:'desktop',version:1,variants:['default'],capabilities:{layouts:[e.layout],compositions:both}}));
export const spiderEditions=[...desktop,{...desktop[0],id:'leap-of-faith-phone',base:'leap-of-faith',deviceMode:'phone-lock',description:'Inverted skyline / lock screen'}];
