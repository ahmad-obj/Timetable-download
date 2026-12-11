# Custom Wallpaper Studio V2

Dedicated static route `studio/` linked from the existing gallery. Existing predesigned wallpaper galleries and schedule data are unchanged. The studio is canvas-first, with a graphite/light tool shell, a persistent upload/replace action, a single contextual panel, and a mobile bottom tool rail. The mobile panel keeps the canvas above it rather than stacking the desktop columns. No new runtime packages or servers.

## Editing model

- Uses the confirmed timetable restored from local storage and the original 49 registered styles/variants. No original character art is loaded by the studio. Export requires confirmation. Example preview is available.
- `studio-reflow.mjs` redraws native grid layouts into the requested frame and re-fits agenda/split panels; no nonuniform text transform. Text size may reduce uniformly when necessary. Eight handles, independent width/height, aspect lock, selection on upload, outside deselection, dragging, snap-to-edge/center and alignment. Impossible layouts retain the previous valid scene.
- `studio-composition.mjs` separates image and calendar frames, with fit/fill, crop drag, zoom, quarter-turn rotation, horizontal flip, brightness/contrast/saturation, local file replacement and paste. Aspect changes enter crop mode. Replacing the image preserves calendar properties and output dimensions.
- Ten backing presets, tint, opacity, blur, padding, radius, outline, shadow. Frosted backgrounds use a clipped filtered copy of the transformed image, in SVG as well as PNG. The native calendar's paint and typography remain independent of backing.
- Calendar styles have shared colors, type scale, supported typeface controls, panel opacity, line controls, and vector opacity. Split editions expose panel separation; Pixel Brooklyn preserves vector glyphs and exposes pixel ink; Heavy Rain Signature exposes slant and density. Native layouts retained, with layout switching for Swiss. Template previews reuse the real calendar renderer and current image.
- Undo/redo stores bounded in-memory snapshots. Local IndexedDB draft autosave is enabled by default after successful edits. Layers provides explicit save, opt-out, and deletion (deleting also pauses autosave). The draft includes the local image and design state; it does not override the verified schedule. Images are not sent to a server. Local placement/average palette/contrast suggestions are heuristics, not subject segmentation or accessibility certification.

## Testing

`node --test tests/*.test.mjs` includes 145 prior unit tests plus 51 new tests. The new matrix checks 49 styles × 3 devices × 2 subject name modes × 3 frame sizes (882 cases) against BCS-3J fixture, exact examination preservation, frame ratio, glass composition and no editor controls in exports. `python tests/studio-v2-browser.py` exercises actual modules in Chromium using import-map fixtures. Includes independent side-handle drag, crop drag after resolution change, replacement, glass, PNG and SVG downloads, and mobile panel layout. The old popup browser fixture is superseded by this test.

## Finalization — native style controls, framing and viewport

- Crop mode reveals the original image beyond the output rectangle with a dimmed exterior, rule-of-thirds guides and a fixed preview frame while dragging or zooming. The export retains the original dimensions and does not include the guides.
- Free viewport pan is available with the hand tool, Space+drag or middle-mouse drag. Fit resets viewport zoom and pan. These are editor-only transformations, independent of wallpaper and calendar coordinates.
- Every registered theme/variant has a native property definition in `studio-appearance.mjs`. Adjust > Template details exposes the relevant properties: e.g. comic shadow offsets and caption cuts, pixel step, orbital markers, rain angle/density, Gothic ornament intensity, print rules and feather intensity. Common appearance and backing controls remain available; bespoke defaults leave predesigned artwork renders unchanged.
- Autosave uses a debounced serial queue and stores successful rendered states only; drafts are restored on opening. The gallery link flushes the latest valid state before leaving. Browser storage quotas and abrupt tab closure can prevent the last edit from being saved. A failed save is reported; no image is uploaded.
- The final unit suite has 248 passing tests, including 49 variant-specific property tests and viewport/autosave invariants. The Chromium interaction fixture covers crop, pan, upload, replacement, independent resizing, export, draft recovery and opt-out with injected IndexedDB. `python tests/studio-finalize-browser.py` checks 147 actual PNG exports with changed native properties on all three device classes.

## Remaining verification boundaries

Live HTTP navigation is blocked in the execution environment; the interaction test uses import-map modules and a storage fixture, not a real-origin IndexedDB reload. Firefox, WebKit and physical mobile hardware are not available here. Touch and real storage behavior require release smoke tests on those platforms. The library still lists device variants individually. Font choices intentionally retain the supported renderer faces and pixel glyphs; template controls are curated rather than unrestricted vector editing. There is no separate arbitrary heading layer or general-purpose layer editor.
