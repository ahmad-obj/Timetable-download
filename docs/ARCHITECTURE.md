# Architecture and acceptance contract

Status: proposed, not implemented. Decisions are provisional unless explicitly stated as product requirements.

## Principles

1. Schedule correctness precedes aesthetics.
2. One composition model drives preview and export; never screenshot the editor.
3. Reflow for actual output dimensions; do not stretch or crop a desktop layout into a phone.
4. Theme authors own art direction and can extend composition through a typed contract; they do not duplicate schedule logic.
5. Static hosting and browser rendering first. No database, accounts, AI API, or server-side image generation without a demonstrated need.

## Modules

```text
src/
  app/                  # routes and application shell
  features/studio/      # selection, theme chooser, device controls, preview, export UI
  domain/schedule/      # schema, filtering, dates, grouping, conflict detection
  data/                 # versioned normalized datasets and source manifests
  engine/
    layout/             # calendar, agenda, adaptive layout, text fitting
    graphics/           # safe SVG primitives, deterministic geometry, asset resolution
    typography/         # font loading, measurements, wrapping, outline generation
    export/             # self-contained SVG, rasterization, exact dimension validation
    themes/             # manifest registry and independently authored theme modules
scripts/import/         # offline Excel ingestion; per-source adapter, review reports
tests/                  # fixtures, unit, integration, browser export, visual snapshots
```

Prefer a small React + TypeScript application (Next.js with static export or Vite after measuring complexity); no heavy editor or rendering framework merely for a static wallpaper. Hosting is separate from core logic. Use CSS for interface, SVG for wallpaper. Choose dependencies and lock versions when implementation begins.

## Schedule truth

Import source spreadsheets offline, not on every page load. Preserve source file name, campus, term, published/revised date, sheet, row/cell references, import version and checksum. Keep source workbook private unless redistribution is authorized; publish normalized public schedule data only after review. Explicitly map merged cells, date headers, unusual time windows, multi-program/section lines, year boundaries and course alternatives. Preserve raw labels and unresolved records in an audit report; no fabricated dates, sections, times or course names. Normalize ISO local calendar dates and HH:mm times using Asia/Karachi; date-only arithmetic must not shift with browser timezone.

An exam occurrence has a stable ID, course code/title, optional approved short title, kind (theory/lab/unknown), date, local start/end, cohort eligibility tuples (program, admission batch, section), source location, and review flags. Do not cross-product independent eligibility fields. Separate occurrences from course identity; do not dedupe distinct sessions solely by course code. Dataset manifest identifies version, campus, term, coverage and review state. Include all verified schools; never invent unsupported campus data.

Select campus/term/program/batch/section from actual available combinations. Recommend matching occurrences; allow searching all occurrences for cross-section/retakes and manual additions. Keep selection explicit. Flag overlaps and ambiguity; same-day nonoverlapping exams are normal. Show alternative Quran/religion registrations for confirmation; never silently choose. Use BCS 2025 section J as a regression fixture: 14 Dec SDA, 16 Dec LA, two slots 19 Dec, 23 Dec DS, 30 Dec DLD, 1 Jan DLD Lab, 4 Jan DS Lab. Verify timing against source before accepting fixture.

## Rendering contracts

Types below are design sketches, not a frozen implementation.

```ts
interface WallpaperInput {
  schedule: readonly ExamOccurrence[];
  dimensions: { width: number; height: number };
  deviceMode: "desktop" | "tablet" | "phone-home" | "phone-lock" | "custom";
  safeArea: { top: number; right: number; bottom: number; left: number };
  preferences: { showEmptyDays: boolean; showTimes: boolean };
  variantId: string;
}
interface Theme {
  id: string;
  version: number;
  metadata: ThemeMetadata;
  tokens: ThemeTokens;
  compose(input: ResolvedInput, kit: RenderKit): Scene;
}
```

The engine supplies validated content, grouping, date sequence, semantic layout primitives, text measurement, wrapping, common layouts, collision checks, safe regions and export. A theme provides palette, font roles, graphic identity, placement decisions and optional custom composition. Themes may use shared calendar/agenda primitives or custom layouts with the same semantic bounds contract. Theme modules do not read application state, fetch data, or trigger downloads. Register via one manifest/module entry with stable ID, name, licensed fonts/assets, variants, responsive capabilities, thumbnail and tests. A new theme must not require editing the importer, selection UI or exporter. Lazy-load only selected theme; pre-render thumbnails from fixture data, not full scenes on every gallery render.

## Responsive art direction

Do not define a fixed four-week grid. Derive dates from selected first/last exams, align to appropriate calendar weeks, and support arbitrary duration and multiple exams/day.
- Landscape: typically weekly seven-column calendar, with artwork integrated and variable grid height.
- Ultrawide: use increased horizontal space purposefully; optionally horizontal sequence or side-by-side weeks rather than tiny centered grid.
- Tablet/square: recompose grid, artwork and title for actual usable rectangle.
- Portrait: use stacked weeks, calendar plus agenda, or chronological agenda with explicitly visible preparation gaps. Seven-column full-detail grids are not automatically appropriate.
- Lock screen: reserve customizable clock/notification safe areas; use upper/lower design zones without guaranteeing fit for every OS/widget configuration.

Measure actual font widths and line heights after font readiness. Use approved short names before reducing type; wrap within bounds, switch layout when density requires, and preserve course identity/time. Never silently clip or omit an exam. When content cannot fit within supported legibility floor, provide a compact alternative, a multi-wallpaper split, or explain the limitation and ask for larger canvas. Custom ratios are accepted within tested dimension/pixel limits; arbitrary impossible ratios cannot be promised. Validate dimensions and reject excessive allocations before rasterization. Keep full schedule accessible in editor.

## Export and performance

Scene is deterministic (seeded artwork, stable dates, explicit viewport) and contains all text/graphic bounds. Export from scene, not browser screenshot or DOM screenshot library. Use safe SVG serialization and XML-escaped user text; no scripts, foreignObject, unsanitized uploads or untrusted SVG markup. External resources may not load when SVG is used as an image; use permitted embedded assets or convert licensed text to vector outlines for export, with measured fidelity and portable fallbacks. Preserve real text where feasible; verify rasterization with actual fonts.
- Preview at viewport-appropriate scale; export only on demand, pixel-perfect requested width/height.
- PNG via native canvas Blob, optionally OffscreenCanvas where validated; fallback for unsupported browsers. Bound total pixels according to measured mobile memory constraints (RGBA buffer alone is 4 bytes/pixel). Release canvases and object URLs.
- Browser-only rendering; debounce/coalesce expensive calculations, memoize selection/layout, lazy-load themes/assets; avoid unneeded animation, heavy filters and huge texture rasters. Measure on representative mobile and desktop.
- Targets, not achieved claims: p75 LCP <=2.5s, INP <=200ms, CLS <=0.1; preview changes perceptually immediate, no blocking multi-second UI; measure export latency and peak memory by preset. Set bundle budgets after baseline.
- Download with meaningful filenames and error/retry state; support mobile share/save fallback where browser supports it.

References: https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image ; https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob ; https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob ; https://web.dev/articles/vitals

## Definition of done

- Import audit compares every published occurrence with original row/cell and reports all unparsed or ambiguous records. Golden BCS-3J fixture and representative other cohorts pass.
- Unit tests for date arithmetic across Dec/Jan, merged rows, Friday/time overrides, eligibility tuples, ambiguity, retakes, overlap, no exams, one exam, many exams, multiple daily events and long course names.
- Render/export matrix covers 1920x1080, 1920x1200, 2560x1080, 1536x2048, 1080x1080, 1080x1920, 1080x2340, 1080x2400, custom ratios and high-density schedules. Verify no clipping/collisions and exact raster dimensions. Test Chromium/Firefox/WebKit plus real mobile download where possible.
- Theme addition trial: add an independently composed theme by module/manifest without core edits; render all target ratios and inspect thumbnails.
- Accessibility: keyboard navigation, labels, contrast, focus, reduced-motion behavior, semantic schedule alternative, usable small-screen editor.
- No claim of support until data and rendering tests actually pass.

## Initial UI decision (pending owner approval)

A single focused studio with schedule selection and subject review, prominent live wallpaper preview, compact theme library and export controls. Mobile UI should reflow naturally, not mirror desktop panels. No marketing landing-page gate, decorative dashboard statistics, gratuitous card nesting, artificial gradient/glow, fake academic art or obligatory onboarding. Brand, typography, color and exact layout are owner-approved before final design implementation.
