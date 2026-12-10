# Phase 2 — Adaptive wallpaper renderer

Implementation complete for reference engine; not a public website or final theme collection.

## Run locally

Node 20+; no npm runtime dependencies. `npm test` runs schedule and renderer tests. `python -m http.server 8000` from repository root, then open `/demo/` in a browser for the fixture-only test bench. It includes device settings, preview and native PNG/SVG download. This is not the proposed production UX.

Browser matrix: install Playwright for Python and Chromium, then run `python tests/browser_matrix.py` (optionally `CHROMIUM_PATH` and `RENDER_OUTPUT`). This test rewrites only local import specifiers into data URLs to load real modules on a blank page; HTTP navigation was blocked in the execution environment. The test exercises browser Canvas metrics and actual SVG-to-PNG export, not deployed HTTP or mobile download behavior.

## Design engine

- `layout.mjs`: normalized logical space (short side 1000 units), full-week calendar, compact split agenda, portrait agenda, measured line wrapping, adaptive type scale, empty date ranges and adjustable lock-screen safe-area fractions. Unsupported dimensions/density fail explicitly. Supported input dimensions 480–7680 per side, max 24 MP, W/H 0.30–4; these are provisional limits, not a promise of device memory capacity. All dates in the full weekly grid, inter-exam free-day ranges in agenda modes.
- `scene.mjs`: safe vector primitive kit, escaped text, measured text bounds, exam-ID coverage contract, deterministic SVG serialization. Trusted themes may supply an optional `plan` hook; custom themes must implement meaningful exam content and test their own art geometry/overlap. The coverage check detects missing/duplicate ID declarations, not semantic correctness of arbitrary custom artwork.
- `index.mjs`: lazy theme loading, registry, browser text measurement and native Blob export; preview and rasterization use the same SVG. `svgBlob` uses system Arial/Helvetica/sans-serif; portable SVG does not embed fonts, so metrics may differ on another OS. PNG captures the actual browser render. No runtime font files or external assets shipped.
- `themes/swiss*`: a reference modernist theme with original concentric arcs, cobalt/ivory and night palette. This is a technical reference, not a final user-approved visual design.

## Add a theme

Create a module exporting `theme` with metadata and `compose(resolvedInput, layout, kit, measure)`. An optional `plan(resolvedInput, measure, defaultPlan)` may return a custom layout. Use the kit for safe geometry and text. Call `kit.exam(id)` exactly once for each rendered occurrence. Export a separate manifest module and register via `registerTheme(manifest, () => import('./themes/my-theme.mjs'))`; no changes to layout, parser or exporter required. Test each ratio, content density, variant, safe area and actual exam content. Do not use ID declarations as a substitute for visual tests.

## Verified

20 Node tests pass with fixture and with the local full dataset. Chromium export matrix: 11 exact-size PNGs, each retaining 8 fixture IDs (1920x1200, 1920x1080, 3440x1440, 2048x1536, 1080x1080, 1080x1920, 1080x2340 lock screen, 1080x2400 lock screen, 3840x2160, 1400x1000, 480x1600). Reviewed desktop, tablet and phone preview images. Browser tests use approved abbreviated fixture titles and retain both religious slots explicitly for testing, not as an assumption of registration. An independent test theme registers without core modifications. User-defined art, all cohorts, extreme content, Firefox/WebKit, real mobile download, memory/performance benchmarks and final visual polish remain to be tested; the Phase 1 dataset review remains pending.

Next: visual identity and studio UX research/approval, then implementation. Keep UI test bench separate from the production app.
