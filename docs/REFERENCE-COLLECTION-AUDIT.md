# Reference-led collection release audit
Base: f3ad14fdde61924f8168a41d5242933bf0e267f6 (all 12 editions). Main unchanged. The candidate is 41 commits ahead of main and zero behind before this audit.
## Visual audit
All twelve original 1920×1080 native proofs reviewed side-by-side. Retain all twelve: distinct sculpture, broadside type, masked landscape, monochrome months, mixed-face type, modular calendar, numeric field, sliced type, folded intervals, offset ink, cyanotype and solid geometric abstraction. No additional palette variants. All saved SVG proofs rendered again in local Chromium: 572 visible text/labelled glyph bounds, zero detected pairwise intersections >1 px or canvas overflows. This is a fixture proof check, not every possible user schedule.
SVG byte sizes (fixture): Axon 49,599; Playbill 59,695; Negative Days 858,913; Monument 4,052; Type Specimen 12,303; Grid Type 24,607; Number Field 374,626; Broken Grid 91,581; Time Fold 21,760; Ink Register 15,574; Blueprint of Time 118,434; Interval 4,884. Negative Days and Number Field are the expensive vector art; retain detail, no unverified performance claims.
## Integration fixes
- Compact name mode is supported by the engine but was missing from BOTH UI selectors. A template selecting a missing option yielded an empty name style and failed validation. Expose compact in the gallery editor and Studio.
- Replace 12-entry FIFO gallery cache with context-invalidated, bounded LRU (64 entries, 24 MiB estimated UTF-16 string cost); guard stale async render writes. Oversized art is not cached. Retain the native renderers.
- Hide the generic split-gap adjustment for Broken Grid and Ink Register; their custom reflow does not use that property.
- Cache-bust shared scene/layout/capability imports in both HTML entry points.
- Add collection-level Node regression and real HTTP/browser Canvas matrix for the twelve themes.
## Release gates
The browser proof audit is complete. Source fixes and new tests need execution against a full checkout. Direct git clone remains blocked by DNS in the current environment; GitHub connector permits repository edits, not a local full checkout. The full Node suite and newly added end-to-end browser matrix have not been run here. Run npm test and python tests/reference-collection-browser.py with Playwright/Chromium installed. No merge or deployment performed.
