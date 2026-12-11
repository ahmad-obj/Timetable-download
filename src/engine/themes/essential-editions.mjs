const families=[
 ['paper-ink','Paper & Ink','Ruled warm paper and editorial typography'],
 ['monochrome','Monochrome','Black and white modular index'],
 ['matcha','Matcha','Sage and cream organic geometry'],
 ['espresso','Espresso','Coffee brown and cream editorial spread'],
 ['frost','Frost','Cool layered architectural planes']
];
export const essentialEditions=families.flatMap(([base,name,description])=>['desktop','phone-lock','tablet'].map(deviceMode=>({
 id:base+(deviceMode==='desktop'?'':deviceMode==='phone-lock'?'-phone':'-tablet'),
 base,name,description,deviceMode,collection:'essentials',version:1,variants:['default'],
 capabilities:{layouts:[deviceMode==='phone-lock'?'agenda':'auto'],compositions:['full','schedule-only']}
})));
