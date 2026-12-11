# Custom Wallpaper Studio V2

Dedicated static route `studio/` linked from the existing gallery. Existing predesigned wallpaper galleries and schedule data are unchanged. The studio is canvas-first, with a graphite/light tool shell, a persistent upload/replace action, a single contextual panel, and a mobile bottom tool rail. The mobile panel keeps the canvas above it rather than stacking the desktop columns. No new runtime packages or servers.

## Editing model

- Uses the confirmed timetable restored from local storage and the original 49 registered styles/variants. No original character art is loaded by the studio. Export requires confirmation. Example preview is available.
- `studio-reflow.mjs` redraws native grid layouts into the requested frame and re-fits agenda/split panels; no nonuniform text transform. Text size may reduce uniformly when necessary. Eight handles, independent width/height, aspect lock, selection on upload, outside deselection, dragging, snap-to-edge/center and alignment. Impossible layouts retain the previous valid scene.
- `studio-composition.mjs` separates image and calendar frames, with fit/fill, crop drag, zoom, quarter-turn rotation, horizontal flip, brightness/contrast/saturation, local file replacement and paste. Aspect changes enter crop mode. Replacing the image preserves calendar properties and output dimensions.
- Ten backing presets, tint, opacity, blur, padding, radius, outline, shadow. Frosted backgrounds use a clipped filtered copy of the transformed image, in SVG as well as PNG. The native calendar's paint and typography remain independent of backing.
- Calendar styles have shared colors, type scale, supported typeface controls, panel opacity, line controls, and vector opacity. Split editions expose panel separation; Pixel Brooklyn preserves vector glyphs and exposes pixel ink; Heavy Rain Signature exposes slant and density. Native layouts retained, with layout switching for Swiss. Template previews reuse the real calendar renderer and current image.
- Undo/redo stores bounded in-memory snapshots. Optional explicit local draft saves use IndexedDB; selecting edit schedule saves a local draft before navigating. User can delete the saved draft. Images are not sent to a server. Local placement/average palette/contrast suggestions are heuristics, not subject segmentation or accessibility certification.

## Testing

`node --test tests/*.test.mjs` includes 145 prior unit tests plus 51 new tests. The new matrix checks 49 styles × 3 devices × 2 subject name modes × 3 frame sizes (882 cases) against BCS-3J fixture, exact examination preservation, frame ratio, glass composition and no editor controls in exports. `python tests/studio-v2-browser.py` exercises actual modules in Chromium using import-map fixtures. Includes independent side-handle drag, crop drag after resolution change, replacement, glass, PNG and SVG downloads, and mobile panel layout. The old popup browser fixture is superseded by this test.

## Known limits / next refinements

Canvas zoom is centered, not free panning; mobile pinch implementation needs physical-device verification. Thumbnail library retains all registered device variants as individually searchable entries. Some complex native vector shapes share common appearance controls rather than each having independently exposed bespoke geometry. Font choice is intentionally limited to the engine's supported sans/serif faces and pixel glyphs. No separate heading layer or independent image layer locking. Crop mode edits the image inside the output frame rather than showing shaded regions outside it. Local draft saving is explicit, not continuous autosave. Browser tests use Chromium import-map fixture, not deployed HTTP or real iOS/Android. Review visually on real mobile hardware before release.
