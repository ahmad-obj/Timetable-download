# Phase 4 — Contact Sheet gallery and personalization studio

Status: functional implementation, not yet a public launch. The Contact Sheet direction is implemented with generic reference specimens. Artistic template development is explicitly deferred to a separate phase at Ahmad's request.

## Run

From the repository root (Python 3 and Node 20+):

```sh
python -m http.server 8000
# Open http://localhost:8000/
npm test
```

No runtime npm dependencies, bundler, external font, AI service, or database. The static root opens a schedule-first setup on a fresh visit, followed by the gallery; the earlier `/demo/` engine bench remains unchanged. Hash-based theme navigation works on static hosting. Confirmed setup is saved locally in the browser when storage is available, and restored only against a matching available source; editor preferences remain session-local. The two gallery specimens are explicitly labeled generic reference designs: Daylight and After Hours, two variants of the Swiss module, not distinct custom artwork themes.

## Data

The repository includes only the labeled eight-slot BCS-3J fixture; the example cohort picker is restricted to that cohort. To enable the full draft campus schedule locally, run:

```sh
python scripts/import/islamabad.py /path/to/official.xlsx --out src/data/islamabad-fall-2026.json
```

The site discovers that generated JSON asynchronously if served, or accepts a normalized JSON file via the schedule review. The raw workbook and review-pending full dataset are not committed. Manual entry is always available. Full campus data, once reviewed, can be published through the configured data path or expanded into a versioned data catalogue. Only Islamabad Fall 2026 is currently covered by the available source. Explicitly review all selected subjects, including ambiguous registrations, before download; conflicts block confirmation. No automatic inclusion of the two religion course alternatives. Cohort changes reset recommended course selection in the draft; cancellation preserves the committed selection.

## Structure

- `index.html`: semantic, responsive shell and accessible native schedule dialog.
- `src/studio/style.css`: Contact Sheet palette and editorial hierarchy; system typography remains provisional.
- `src/studio/catalog.mjs`: collection/specimen metadata and device presets, independent of engine implementation. Register a new renderer via the existing engine registry, then add its specimen metadata. Only nonempty collections are visible. Gallery renders two current specimens sequentially at 960 × 600 with a bounded 12-entry cache. Large future collections should add viewport-aware lazy scheduling before expansion.
- `src/studio/state.mjs`: import validation and draft selection helpers.
- `src/studio/app.mjs`: schedule review, search and manual entries, gallery, focused live editor, presets/custom dimensions, PNG/SVG export, revision guards and clear errors.

## Verification

Node: 24/24 tests passed (20 previous and four studio tests). Chromium browser walkthrough with injected fixture fetch and data-URL local imports (HTTP navigation is blocked by the sandbox): gallery, six default selections, explicit Quran slots, PNG download, phone lock-screen layout, SVG download, invalid dimensions and disabled export, mobile overflow, manual exam entry, cancel preservation, full local 349-occurrence JSON import and BCS-3J selection. Desktop and mobile gallery/editor screenshots inspected. This validates actual UI interactions and browser Blob downloads, not deployed HTTP, native mobile save/share, keyboard-only comprehensive audit, Firefox/WebKit, or performance metrics. No claim that all imported cohorts are correct. The original Phase 1 review queue remains open.

## Next

Custom themes and collections in their own phase, with original artwork, independent composition, portable typography and a visual/export test matrix for each. Then cross-browser, accessibility, density, data review, performance and deployment validation. Do not advertise placeholder designs as finished artwork.

## Schedule-first refinement

On a fresh visit the schedule setup opens before the gallery. The official campus dataset, when served, is loaded before opening the setup (bounded network wait); cohort fields begin unselected. Students choose degree, admission batch, section and any relevant lab group, explicitly answer whether they repeat or take cross-batch subjects, review regular and uncertain papers, and confirm. The repeat search covers all available exam occurrences rather than only the selected cohort; it shows course code, date/time and cohort context. Choosing regular-only removes selected outside-cohort source occurrences; manual additions remain editable. Overlaps block confirmation. An explicit Browse examples action lets visitors see the gallery without confirming, but cannot enable export. If the campus data is unavailable, manual profile and exam entry or explicit sample/import selection are available. Confirmed selection is stored locally (no server), and not restored if its source is unavailable or changed; locally uploaded datasets themselves are not persisted. No custom theme changes.

Verified: 25 Node tests; Chromium fixture walkthrough including fresh first visit, blank cohort controls on a supplied full campus dataset, repeat choice, a nonoverlapping cross-batch Computer Networks occurrence (FSC B23) added to BCS-3J, manual setup, existing exports and mobile overflow check. Local storage matching/version behavior tested in Node; deployed browser persistence, cross-browser/device checks and final data review remain pending.

> Superseded behavior: the full normalized source is now bundled, imports removed, regular-only selected by default, phone lock screen only, search expanded, print / PDF added and website restyled. See [Phase 4 refinement](PHASE4-REFINEMENT.md).
