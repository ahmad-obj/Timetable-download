// Layout is a design decision; composition controls the visible heading.
export const LAYOUT_STYLES=Object.freeze(['auto','calendar','agenda','split-agenda','date-modules','broadside']);
export const COMPOSITIONS=Object.freeze(['full','schedule-only']);
export function assertThemeCapabilities(manifest){
 const c=manifest?.capabilities;
 if(!c||!Array.isArray(c.layouts)||!c.layouts.length||new Set(c.layouts).size!==c.layouts.length||c.layouts.some(x=>!LAYOUT_STYLES.includes(x))||!Array.isArray(c.compositions)||c.compositions.length!==COMPOSITIONS.length||!COMPOSITIONS.every(x=>c.compositions.includes(x)))throw new Error('A theme must declare supported layouts and both full and schedule-only compositions');
 return c;
}
export function themePreferences(manifest,preferences={}){
 const c=assertThemeCapabilities(manifest);
 const layoutStyle=preferences.layoutStyle??c.layouts[0],composition=preferences.composition??'full';
 if(!c.layouts.includes(layoutStyle))throw new RangeError('This theme does not support that layout');
 if(!c.compositions.includes(composition))throw new RangeError('Unsupported composition');
 return {...preferences,layoutStyle,composition};
}
