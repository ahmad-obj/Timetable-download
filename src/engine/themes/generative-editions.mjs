// Original mathematical artwork; each device has an independent catalogue entry.
const designs=[
 ['topography','Topography','Ochre contour lines and cartographic editorial composition'],
 ['orbit','Orbit','Ivory orbital trajectories on midnight blue'],
 ['wireframe','Wireframe','Projected mathematical surface in cobalt and ice'],
 ['voronoi','Voronoi','Computational tessellation in mineral colors'],
 ['frequency','Frequency','Vermilion and ink optical wave print']
];
export const generativeEditions=designs.flatMap(([base,name,description])=>['desktop','phone-lock','tablet'].map(deviceMode=>({
 id:base+(deviceMode==='desktop'?'':deviceMode==='phone-lock'?'-phone':'-tablet'),base,name,description,deviceMode,collection:'abstract',version:1,variants:['default'],
 capabilities:{layouts:[deviceMode==='phone-lock'?'agenda':'auto'],compositions:['full','schedule-only']}
})));
