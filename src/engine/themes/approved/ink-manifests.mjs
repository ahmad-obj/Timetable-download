// Batch 3: preserve the exact approved source identities. No fallback artwork.
const capabilities={layouts:['calendar'],compositions:['full','schedule-only']};
const desktop=[
 {id:'malevolent-shrine',name:'Malevolent Shrine',asset:'malevolent-shrine.jpg',source:'https://www.deviantart.com/sakeartz/art/Ryomen-Sukuna-Fukuma-Mizushi-1038782700',description:'Extended monochrome ink / cut-paper calendar'},
 {id:'crimson-departure',name:'Crimson Departure',asset:'crimson-departure.jpg',source:'https://hdwallpapersfor.com/itachi-uchiha-ultrawide-desktop-wallpapers/',description:'Vermilion sunset / cinematic ink grid',placementLocked:true},
 {id:'blade-outline',name:'Blade Outline',asset:'blade-outline.jpg',source:'https://wall.alphacoders.com/big.php?i=1009838',description:'Black canvas / sword-edge white linework',personalUse:true},
].map(e=>({...e,deviceMode:'desktop',version:1,variants:['default'],capabilities}));
const itachi=desktop[1];
const specials=[{...itachi,id:'crow-cut',name:'Crow Cut — Signature',description:'Silhouette depth / crow-feather ink grid'},{...itachi,id:'ritual-grid',name:'Ritual Grid',description:'Floating ink / sunset brushwork'}];
export const inkEditions=[...desktop,...specials,{...desktop[2],id:'blade-outline-phone',base:'blade-outline',deviceMode:'phone-lock',description:'Black canvas / sword-edge lock screen'}];
