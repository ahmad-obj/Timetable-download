# Ab Toh Parh Le — master reference-led wallpaper production plan

Status: PLANNED, not implemented or approved for publication. 12 December 2026.
Owner: Ahmad (final approval of every design). Creative and engineering execution delegated within the limits below.

This supersedes the rejected 25-theme roadmap, not the approved site or the existing theme catalogue. The prerequisite research is [Reference-led design](REFERENCE-LED-DESIGN.md) and [Twelve reference design studies](REFERENCE-DESIGN-STUDIES.md). Read both before undertaking a theme. The second document contains the specific source-image URLs and the visual observations. This master plan turns them into individual production specifications, engineering tasks, evidence gates and release rules. Names, colors, dimensions and font choices below remain proposals until visually approved.

## 1. Scope and baseline

- Build twelve candidate families, not twelve promised releases. No numerical completion target, no automatic device multiplication, no character/franchise/movie artwork.
- Preserve approved graphic themes, Special Editions, site navigation, branding, dark/light colors, selection workflow, data and export behavior. Do not change UI typography to suit wallpapers. Do not reintroduce any rejected Batch 1/2 renderer.
- Main at the planning snapshot is e7278e018598b3dc72479a4d80e1309a4057185c, the Phase 7 merge with its CNAME. Phase 7 design reference is 65153acbf94818ced4f4b90097e89ca28ef45bb6. Phase 9 rollback ded260f5777ea996236a7566569ea629adfddf75 restores exactly the Phase 7 tree (but not main's additional CNAME). The archived rejected branches are historical, not release candidates.
- Research lives on design-reference-research. New implementation should branch from the then-current verified main, carrying over the approved research docs only. Do not merge historical theme branches or replace main's tree with the research branch. Re-check current main and any unmerged owner changes before every merge.
- Default to static, local-first, client-side rendering. No backend, accounts, external runtime API, new framework or broad UI redesign.
- One design in progress. A family is not complete merely because a renderer exists. Only supported, visually reviewed device editions enter the gallery or Studio.

## 2. Success criteria

Creative: the composition has one clear visual idea; a viewer can recognize the primary reference relationship without seeing a copy of its branding; the theme is distinct from Swiss Modernist, Editorial Brutalism, Computational Art, Chromatic Abstraction and all other shipped designs; the schedule itself participates in the visual idea; layout, type, color and material are intentional. It must function both as a wallpaper and a legible study tool.

Functional: selected occurrences appear exactly once, with accurate local calendar dates, start/end times where enabled, requested names or visibly disclosed fallback, correct same-day ordering, and no accidental choice among course alternatives. Dense schedules either fit or produce a useful capacity error, never silently omit content. Full and schedule-only compositions behave correctly. Export faithfully matches preview; lock-screen areas respected; calendar moves and reflows only as supported by the design.

Release: an inspected rendered PNG/SVG, reference comparison, actual browser verification and owner approval for each released device family. Software passes alone are not creative evidence. An unavailable browser or source image is a blocker, not a reason to fabricate evidence.

## 3. Work organization and dependencies

Phase 0 — production foundation: verify baseline; build local checkout and real browser/render loop; collect exact reference sources and permissions; establish review harness and baseline snapshots. No new public themes.
Phase 1 — flagship designs: Axon, Playbill, Negative Days, in that order, with individual approval and integration. Demonstrate original geometry, typographic information as artwork, and occupancy-driven artwork respectively.
Phase 2 — typography: Monument, Type Specimen, Grid Type. Reuse only validated font preparation, type measurement and glyph tooling; each composition remains authored separately.
Phase 3 — experimental information: Number Field, Broken Grid, Time Fold. Reuse safe geometry, clipping and semantic data helpers where appropriate.
Phase 4 — print/material: Ink Register, Blueprint of Time. Begin with convincing offline print/texture studies before considering production; defer if material quality is unavailable.
Phase 5 — conditional geometry: Interval, only if comparison proves it adds something beyond existing Swiss Modernist.
Phase 6 — collection audit and release: review the actual approved set, eliminate redundancy, test complete site and deploy only when authorized.

These are dependency groups, not simultaneous bulk batches. Start the next family only after the previous family has passed its desktop approval gate and either completed its agreed integration scope or been explicitly deferred. A rejected family returns to art direction, not automatically to the next implementation task. Do not establish artificial deadlines or quantity quotas.

## 4. Phase 0 — production foundation

### 4.1 Environment and baseline

- Obtain a real repository working copy (authorized clone, connector-backed file materialization, or an equivalent complete local checkout). Record branch, SHA and clean tree; verify package.json and AGENTS.md. If checkout cannot be established, keep work to standalone visual studies and label them as such. Do not simulate full repository tests.
- Current session preflight: Node 22, Chromium executable, Python Playwright, Inkscape, CairoSVG, Pillow, fontTools and NumPy were found. Chromium successfully launched and returned Canvas 2D text metrics on a minimal local page. Actual repository browser access, Blender, specific font files, reference downloads and complete checkout have not been verified; verify at execution. Figma is optional, not a mandatory dependency.
- Run the existing Node test suite and preserve outputs; serve the root over HTTP as described in README. Baseline gallery and Studio screenshots at desktop and mobile; render a reference set of existing wallpapers in all supported ratios. Test a real PNG and SVG download. Inventory missing optional assets and compare only available exact artwork, never substitute.
- Keep baseline artifacts locally or in an appropriately scoped review branch; do not commit private source documents or large redundant binaries.

### 4.2 Source board and reverse-engineering

For each family create a compact dossier: original designer, work, year, primary source gallery, 1–3 exact photographs, license/provenance, reference limitations. Open the images from REFERENCE-DESIGN-STUDIES.md; verify they actually depict the named work. Use original studio/museum sources over Pinterest/reposts. If the photo is in perspective, rectify for analysis or mark inferred geometry as approximate. Do not claim unmeasured proportions or sampled colors as facts.

Record relative outer margins, grid columns and gutters, major typographic baselines, proportion of text vs whitespace, focal point, type weights and tracking, recurring shapes, color distribution, figure/ground, information flow and material behavior. Create an annotated reference diagram and a close private study of its composition where appropriate. Study the layout and techniques closely; replace protected artwork, marks, branded copy and proprietary glyph outlines with original or licensed equivalents for publication. Reference photographs remain private research inputs or links unless redistribution is permitted.

### 4.3 Typography and art tooling

The real engine currently restricts scene fonts to Arial/Helvetica/sans and Georgia/Times New Roman/serif. It measures one font per scene, supports text weights 400/700, and has no general transform or per-text font API. Do not pretend Anton, Bodoni Moda, Inter or custom type is supported already. Start art studies with verified fonts; obtain licensed font files only as necessary, record source/version/license, bundle or outline only when license permits. For exact display glyphs, use reviewed original paths or path outlines from appropriately licensed fonts. Maintain readable semantic labels and SVG description; a path-based date still conveys real information. Design-only Figma/Blender files are not production dependencies.

Prototype with local HTML/SVG and real Chromium Canvas metrics; use Inkscape/CairoSVG as supplementary renderers and Python for masks, halftones, color sampling and texture analysis. Compare raster outputs to browser screenshots; do not use only deterministic width estimates. If needed, add a minimal backward-compatible font-role registry and safe path transform helper instead of arbitrary SVG insertion. Measure after font loading; no remote runtime font dependency; exported SVG must work offline with embedded licensed fonts or outlined display paths, and a tested readable fallback for any text kept live. Do not change site-wide font stacks. Add tests for font failure and export.

### 4.4 Visual harness and fixture

Use tests/bcs-3j.fixture.json as the golden example: 8 occurrences over 7 distinct days, 14 Dec 2026 to 4 Jan 2027, with two same-day alternatives on 19 Dec and two January dates. The verified fixture includes SDA (14 Dec 13:00–16:00), LA (16 Dec 09:00–12:00), SS1021 (19 Dec 09:00–10:30), SS1022 (19 Dec 13:00–14:30), DS (23 Dec 09:00–12:00), DLD (30 Dec 09:00–12:00), DLD Lab (1 Jan 13:30–16:30), DS Lab (4 Jan 09:00–12:00). Preserve official titles, flags and alternative identities; do not infer which course the student is registered for. This fixture is not hardcoded in any shipped design.

Use 1920×1080 as initial artboard and 1920×1200 as second study. At 1920×1080, begin with 64–80 px outer margins, ~24–32 px subject text, ~18–22 px times, actual visible font metrics; tune per reference and density. These are proposed desktop targets, not universal floors or source measurements. The existing engine uses normalized coordinates with short edge 1000; translate pixel targets deliberately rather than copying raw coordinates. Do not use a tiny display label as the only date/time.

Create a private review runner that loads the actual fixture and outputs full-size PNG/SVG, thumbnails at 480 px wide and gallery-size previews, side-by-side design variations, layout bounds/overlap debug view and metadata (input, fonts, dimensions, commit, variant, hash). Verify actual image rendering before calling it a review. Browser smoke confirmed only the environment, not the project.

## 5. Standard production loop — applies separately to every family

A. Source study: exact photographs, annotated layout reconstruction, reference comparison and source/asset provenance. Identify one core design idea, one visual failure to avoid, and meaningful differences from existing themes.

B. Visual exploration: construct 2–3 deliberate desktop compositions at most (not a random palette grid), on the same real fixture. A close study of the reference's layout is useful; create original adaptation with the examination data. Compare at normal size and thumbnail. Prefer the stronger composition, document why, eliminate weaker variants. No production registration or shared renderer changes at this stage.

C. Critique and rework: inspect actual outputs. Check visual hierarchy, negative space, optical alignment, spacing, consistency, date/month ambiguity, time visibility, functional contrast and character recognition. Compare alongside source and the best shipped examples. Revise at least once when issues exist, not a ceremonial second pass. Repeat or defer if quality remains poor. Keep critique specific and record before/after. Owner sees the actual image, not a diagram of an intended design.

D. Desktop approval: present one or two genuinely distinct final candidates, real fixture renders and reference links, actual limitations. Owner can approve, request changes, reject or defer. No catalogue entry until approved. Desktop approval is not phone/tablet approval.

E. Native implementation: branch independently; make a dedicated manifest, planner and compose module or minimal helper reuse. Preserve approved composition, with adaptive fitting and documented fallback rather than degrading it to the old generic grid. Build schedule-only version and Creative Studio behavior. Verify the actual implementation against the approved visual study. If an engineering limitation would materially change the artwork, return to design review rather than silently replacing it.

F. Device adaptations: start with desktop 16:9 and 16:10, then ultrawide only if the design supports it; design phone and tablet from scratch within the same art system. Inspect actual device presets, lock-safe space, portrait/landscape tablet as applicable. Publish only supported ratios; explicitly restrict unsupported presets. Approve each materially different adaptation.

G. Release review: full regression tests, real browser rendering and exports, performance and asset checks. Commit only approved work and evidence, update documentation, stage review branch. Merge/deploy only as authorized; confirm actual branch and build after publication. No false status.

## 6. Phase 1 — flagship families

### 6.1 Axon — Igarashi's Alphabet Gallery (1990)

Source: https://www.sfmoma.org/artwork/2016.340.8/ and https://www.sfmoma.org/exhibition/takenobu-igarashi/. Refer to photo in study 02.

Goal: dates are original small architectural sculptures, not text on a card. Initial proposed palette ivory #F3EFE6, blush #F2B7C5, yellow #E8DC92, turquoise #16BBAA, violet #57448F. Use 3 faces with coherent light direction, not four arbitrary gradients.

Art production:
1. Reconstruct the original projection principle by studying edges, visible faces, corners and counters. Draft one consistent extrusion depth and axonometric basis (e.g. opposing ±30° axes, vertical third axis, tuned to reference). Design an original numeral alphabet 0–9 using solid modular shapes, not source tracings or simple text-shadow.
2. Create 10 glyph studies on a grid, with readable front silhouette. Use vector polygon unions or actual solid geometry when useful; compute face order and occlusion including holes in 0/6/8/9. No face cracks, visible backfaces or accidental joins. Draw pairs 01, 04, 14, 16, 19, 23, 30; verify widths/spacing and that 1/7, 6/9 and 0/8 are distinguishable. Make a numeric atlas and test at thumbnail size.
3. Build a 4+3 chronological composition for seven date groups, or four columns by two rows with one intentional empty module; alternate with a single horizontal ribbon only if legible. Target artwork 160–240 px high, clear month/year suffix, flat subject/time lines under date. 19 Dec has two distinct rows and code/alternative labels. Fit the real full-title variant before finalizing modules. No boxes around sculpture.
4. Review glyphs first, then complete desktop wallpaper. Compare with Igarashi source for the sense of physical construction, limited face colors, whitespace and the relationship of numeral to information. Correct actual errors before owner review.

Engineering:
- Original vector glyph paths plus deterministic pair-spacing function; local coordinate geometry, safe numeric path output. Maintain an accessible plain date label/desc as appropriate; glyphs represent actual dates rather than static decorative numbers.
- Dedicated equal-size date modules using the approved layout; use existing agenda/grid planner only if accurate to approved form; if new geometry is necessary, extend capabilities narrowly and honestly (see §11). Never mislabel a bespoke calendar as a seven-column weekly calendar.
- Fit same-day blocks, reduce numeral size before reducing text, add capacity-aware rows/columns. Full and schedule-only keep functional numeral artwork; remove ornamental header. Studio must not recolor all 3 faces as one accent or strip date glyphs; use explicit date role and preserve geometry. Test real resizing and recolor semantics.
- Phone: compact two-column sculpture/date modules in lower safe area or one-column version for dense selections. Tablet: 3/4-column modular spread; independently review portrait. Avoid shrinking desktop wholesale.

Gate: original 0–9 atlas, coherent 3D face construction, all fixture dates legible at 480 px preview, no ambiguous date, 8 correct records; owner approves atlas and full composition. Defer if convincing original glyphs cannot be produced. First active design after Phase 0.

### 6.2 Playbill — Public Theater 2014–15, Scher/Huber

Source: https://www.pentagram.com/work/the-public-theater-2014-2015-campaign. See exact campaign poster study 06.

Goal: actual subject names form the graphic poster. Black #101010, cream #F4EBDD and vivid yellow #F7D525; condensed bold display type, regular type for dates/times. Do not put background graphics or a standard card grid behind the words.

Art production:
- Analyze type width, density, alternating slant, alignment and negative spaces in source. Test original condensed font choice (Anton, Barlow Condensed, or licensed alternative); compare title width and readability of long words, not simply font popularity.
- On 1920×1080 begin with ~210 px date strip, ~1100 px main title zone and ~270 px right time zone, adjustable gutters. Use 7 date bands/8 exam occurrences, pair the same-day group without merging its alternatives. Subject type 50–90 px when titles permit; dates/times straight and secondary. Test upright version against ±4–6° subtle skew of display words; prevent overlap with real glyph extents.
- Long-title wrapping must remain on whole words. Use a two-line treatment or additional column only if it remains an expressive poster. No stretching letters to fit arbitrary width. Keep explicit label distinctions SS1021/SS1022 and lab vs theory.
- Compare two compositions: stacked bands versus editorial two-column type blocks. Choose only after real render. Remove all fake theater labels and marks.

Engineering:
- Dedicated band planner with actual per-font metrics, measured line lengths and skew bounds; retain chronological reading order. Use tested role-based display font or outlined glyphs with semantic text mapping.
- Schedule-only preserves subject typography; heading space reclaimed. Show-times off removes times, not reserve a useless column. Studio resize must recompute line fitting, not transform an entire poster. Color settings must preserve legibility; restrict unsupported skew overrides.
- Phone: one vertical band stack below clock, reduced slant and sizes; tablet: compressed bands with a real landscape/portrait study.

Gate: names remain main visual, all text readable, no clipped glyphs or unintended distortion, same-day records correctly distinguished; owner approves composition. If it looks like a standard list with heavy type, redesign.

### 6.3 Negative Days — Koos Breen, Royal Academy calendar (2016)

Source: https://www.itsnicethat.com/articles/koos-breen-royal-academy-of-art-the-hague-081116. Use actual calendar-spread image, not other Academy materials.

Goal: the schedule's empty cells reveal portions of one continuous artwork. Real dates shape the art; no standalone decorative panel.

Art production:
- Study how Breen uses a continuous ruled grid and the distribution of image fragments. Create 2 original halftone landscape/abstract studies with a deliberate tonal composition (e.g. coastal horizon versus geological silhouette); no Bob Ross image reuse. Use original work or a specific licensed source with evidence.
- Gray stock #D6D7CF, ink #263B32, muted rule #7B8277 as initial candidates. One contiguous seven-column calendar; date headings remain visible against both occupied/empty cells. Test restrained italic header if useful. Occupied cells have clean paper and consistent subject/time hierarchy; unoccupied cells reveal the shared image via precise clips. No random pattern in each cell.
- Compare fixture with a sparse and a dense schedule. Establish whether the fragmented composition remains attractive when most art disappears; do not force the same quantity of artwork.

Engineering:
- Use real groupDays occupancy, actual chronological calendar geometry and correct day-of-week placement; one image mapped to the overall calendar body, clipped to actual empty-date regions. Exclude outside-range days or make treatment explicit; hidden free days must follow preference, with no ghost date labels. Keep foreground dates on solid/contrasting strips where necessary.
- Full and schedule-only release header appropriately. Art is semantically tied to schedule; define whether it moves with calendar or is regenerated on move. Current Studio drops k.image and generic clip/reflow may strip art; choose safe vector halftone clipped inside editable calendar, or a deliberate supported overlay adaptation with explicit asset handling and limits. Never silently lose artwork; review the actual Studio output.
- Phone: compact calendar only if seven-day grid readable; otherwise design a chronological strip that retains occupancy principle or defer phone. Tablet: preserve continuous image across weekly grid, inspect both orientations.

Gate: visible source-like interdependence of artwork and calendar, correct empty/occupied masks on selection change, no art over exam text, no extra dates or lost exams; owner approves actual outputs.

## 7. Phase 2 — typography families

### 7.1 Monument — Stendig, Vignelli (1966)
Source: https://stendigcalendars.com/products/stendig-calendar.
Plan: study tight numeral spacing, regular column widths, black/white inversion and understated month labels. Make 7-column true calendar and 4×2 occupied-date study, not both as automatic editions. Target dates 110–170 px, subjects 24–30, times 17–22 at 1920×1080 with careful fitting. Use warm white and black, no decorative shapes or card backgrounds. For true week grid verify weekday positions; occupied-date layout must not imply weekly positions. Group same-day records; distinct month labels across year boundary. Measure actual glyph widths, tabular/optical spacing and row heights. Keep a clear header/subtitle only if appropriate. Schedule-only retains dates, reclaims masthead. Phone: bold narrow date agenda, avoid huge sparse cells. Tablet: adapt number field. Test inverse palette separately; no guarantee of two variants. Gate: confident numeral rhythm, minimalism that still looks intentionally typeset and materially distinct from Daylight/After Hours.

### 7.2 Type Specimen — Andrew Ashton AaGt 2021–22
Sources: https://a-g-i.org/design/aa-2021-calendar and https://a-g-i.org/design/2022-aagt-calendar.
Plan: compare exact sheets and map contrasts in width, weight and scale. Choose at most 2–3 display roles (e.g. high-contrast serif, grotesque, stencil if original/authorized) and one consistent information face. Six-column invisible grid; 1–3 column modules with deliberate shared baselines and consistent chronological order. Dates 80–190 px, subjects 24–30 px, times 18–20 px, black/ivory first. Select type role by a deterministic rule (e.g. month/group hierarchy), not randomized per exam. Study uneven typographic scales without unequal functional row heights where the engine requires uniformity. If truly variable modules are necessary, use validated custom layout extension, not inaccurate mode. Phone: simplified specimen contrast in vertical groups; tablet: balanced grid. Gate: feels like a curated type specimen rather than a font collage; meaningful original arrangement and consistent semantic labels. Verify font embedding/outlining and all fallback metrics.

### 7.3 Grid Type — Wim Crouwel
Sources: https://www.moma.org/artists/1314-wim-crouwel and https://wolfsonian.org/whats-on/exhibitions%2Binstallations/archive/gridnik-wim-crouwel-and-modern-typography.html.
Plan: distinguish museum modular lettering reference from any less certain secondary calendar photo; verify exact primary work before committing art direction. Construct original 7×9 or 5×7 glyph grid; constant unit, stroke width, consistent apertures and corners. Numerals 70–110 px where capacity permits, clear month labels, strict seven-day grid, restrained hairlines. Proposed slate #D0D2CE, ink #1A1C1B, optional mustard #C9A744. Make all digits and month abbreviation tests, small-size legibility atlas, avoid reproducing proprietary New Alphabet outlines. Use plain readable type for all course/time information. Compare visual style against Axon: this is flat modular typography, not 3D. Phone: compact modular heading and agenda, or weekly calendar if actually readable; tablet: strict grid. Gate: systematic typography is visually distinctive, dates recognizable immediately, no pixel-art nostalgia pasted into calendar.

## 8. Phase 3 — experimental information families

### 8.1 Number Field — LDF 2022, Lippa/Pentagram
Sources: https://www.pentagram.com/work/london-design-festival-2022 and https://londondesignfestival.com/stories/ldf22-graphic-identity-by-pentagram.
Plan: study large mark silhouette, small-digit density and edge falloff. Generate a large actual selected occurrence count (8 in golden fixture, not 7 dates) from repeated digits drawn from the real exam dates. One solid white/red/black composition, proposed #D92D20 red; layout with clear agenda integrated into the negative field. Build deterministic mask from licensed font outline or original numeral geometry; sample 12–18 px grid with density falloff, cap complexity and avoid remote rasterization. Show plain actual count/date information if visual glyph becomes ambiguous. Test count transitions 0,1,9,10,99,200 within capacity; never fabricate dates or use copied festival logo. Full/schedule-only: if the count artwork is removed, explicitly release space; if retained as functional count, preserve accessibility. Phone: compact count field below clock, agenda beneath; tablet: landscape/portrait independent. Gate: thumbnail silhouette clear, close view reveals meaningful digits, real count changes, artwork doesn't compete with schedule. Performance compare with existing generative themes; do not create tens of thousands of DOM nodes unnecessarily.

### 8.2 Broken Grid — Solaine Barchi, Weingart tribute calendar
Source: https://www.behance.net/gallery/185666635/Wolfgang-Weingart-Calendar.
Plan: inspect cover and inside spread, distinguish tribute from Weingart originals. Invisible 12-column grid, huge cropped month initials/date glyphs 200–320 px, black/ivory planes and original halftone fragments confined to decoration. Use 24–30 px subject, 18–20 px times in clear unrotated blocks. Compare controlled two-zone and more fractured composition, choose one with confident balance and clear chronological flow. Decorative glyph may be clipped; actual data never clipped/rotated or hidden. Engine uses separately bounded decorative regions and semantic schedule items, no random overlapping transforms. Studio reflow must preserve correct text placement; skip nonfunctional decoration if schedule-only. Phone: restrained large cropped form in safe background and clear vertical schedule; tablet: recomposed planes. Gate: intentional grid tension and graphic silhouette rather than chaos or generic brutalism; distinguish from Editorial Brutalism and Playbill.

### 8.3 Time Fold — Ntsal Cairo, Panorama of European Film 2025
Source: https://www.itsnicethat.com/articles/ntsal-panorama-of-the-european-film-graphic-design-project-150926.
Plan: inspect actual programme and mirrored motif behavior, adapt the time-compression idea only (no film assets). Proposed cream #EDE6D3, rose #D7A5A1, red #B73B31, ink #24211F. Chronological timeline or two-column programme with readable dates, exact times and actual preparation gaps. Define gap in calendar days between distinct exam dates (exclude both exam endpoints), compute using ISO dates/UTC date arithmetic without timezone shift; same-day exams remain within one group, zero extra gap. Motif width can use capped square-root scaling of gap to avoid dominant long intervals; print actual gap labels where relevant, never claim it is a linear time axis. Hide empty days removes gap labels and associated decorative treatment per approved rules. Build original mirrored vector motif family, consistent angles/proportions; compare gap sequences on real fixture. Phone: vertical gap strip; tablet: two-column only if reading order unambiguous. Gate: rhythm demonstrably driven by actual calendar, no fake data, original cohesive motif, useful programme.

## 9. Phase 4 — print and material studies

### 9.1 Ink Register — Studio Lin, Linco Printing Calendar (2012)
Source: https://www.itsnicethat.com/articles/studio-lin; study the Linco printing calendar, not the cat calendar.
Plan: study actual ink/stock relationship, large numerals, paper colors and spacing. Split the real exam period by month with two related ink treatments; cream stock, cyan and near-black initial duo. 96–130 px dates, consistent information type, slight offset secondary ink layer on decorative type only (approximately 1–3 px at desktop, tuned by visible study). Compare flat vector version against subtle original high-resolution paper material. A design must work without texture first; no stains, fake folds or gratuitous grain. Use original separations or permissioned scan, bounded image/PNG budget, no pattern behind labels; preserve crisp text in SVG and PNG. Months reflow when schedule covers one, two or more months; no fixed December/January. Phone: single print column; tablet: editorial spread. Gate: convincing authentic print feel at full size without sacrificing reading, two ink layers intentional; defer texture if no convincing material.

### 9.2 Blueprint of Time — Calendar, Ltda. (2025)
Source: https://www.behance.net/gallery/221896241/Calendar-Ltda-2025.
Plan: study actual cyanotype print surface, exposure variation and flowing chronological text; do not imitate with a generic blue gradient. Develop one original or properly licensed exposure-like texture, compare source for grain scale, edge character and tonal distribution. Prussian #124A80, ultramarine #1D659B, warm paper white #F4F5E7. Horizontal streams grouped by weeks, clear band for dates/names/times; contrast behind all functional text. Keep a beautiful textureless proof, then add original texture outside reading regions. Produce source texture at practical export scale, embed within existing raster safety limits, no external calls. Phone: vertical week streams with clock-safe texture; tablet: wider rhythmic reading zone. Gate: material appears convincing in actual PNG, not random noise; simulated texture explicitly identified as such in documentation, source/license known, no contrast failure. If art cannot be produced at required quality, defer rather than ship.

## 10. Phase 5 — Interval, conditional

Source: Josef Müller-Brockmann, Musica Viva (1958), https://www.moma.org/collection/works/7233/ and https://swissgrid.posterhouse.org/.
Before making a renderer, compare exact 1958 artwork with the shipped Swiss Modernist theme. Study cropped black circles and proportional negative space, not simply redraw existing concentric arcs. Initial ratio 1:.56:.22 for three masses, near-black/off-white, deliberate edge crops and continuous clear schedule zone. Try 65/35 artwork/information only if actual content permits; prioritize readable labels and reclaim art space as needed. Use circle-to-text intersection checks and real calendar bounds. No arbitrary extra lines. Phone/tablet conditional. If owner cannot see a substantive identity beyond existing Swiss Modernist, remove from the candidate list; no forced release.

## 11. Engineering integration strategy (after visual approval)

### Existing interfaces and constraints
- src/domain/schedule/ and src/engine/names.mjs are schedule truth and label helpers; do not change data just for artwork. layout.mjs resolves validated dimensions, safe areas, fitting, calendar/agenda plans and uniform rows; explicit layout modes cannot silently change. scene.mjs validates finite coordinates, paints, paths, text bounds and exactly-once exam IDs. The existing scene validates only two font stacks and a single editable calendar group; path grammar is constrained; do not inject unvalidated SVG.
- Existing capabilities are auto, calendar, agenda, split-agenda and full/schedule-only. A novel date module may need custom planner; prefer compatible shared interfaces, not forced uniform visuals. If mode truly differs, propose narrow extension to capabilities/layout assertions, scene bounds, catalog and Studio reflow plus tests, reviewed before implementing; do not label nonweekly arrangement as calendar or disable global row invariants.
- custom-wallpaper.mjs builds Studio styles from listThemes; registering a prototype can expose it even if not in gallery. It chooses calendar for auto, strips raster images in overlays, applies generic color overrides and uses existing native reflow. studio-reflow.mjs maps items and can replace geometry with ordinary calendar. Thus keep drafts out of production registry entirely or use explicit reviewed dev-only registry/gating for both gallery and Studio. No hidden-but-public accidental registration.
- Decide per theme: functional dates/subjects/time, decoration, dynamic art anchored to schedule vs wallpaper; native schedule-only art; movable group bounds include all essential visible glyphs. Consider role-aware primitives/metadata (date, subject, time, artwork, rule) only where needed, with compatibility adapters for old renderers. Never apply a generic single accent override to Axon's multi-face dates, never lose Negative Days mask or silently reset a bespoke layout on resize. Prefer a tested native reflow hook over scaling finished SVG. If a capability cannot be supported, clearly limit it before publication and get approval; no broken controls.
- Maintain static import/lazy loading, no dependency bloat, no remote font/image requirements. Existing raster URI validation and limits remain. Preserve HTML escaping and path safety, no executable imported SVG, verify assets and file size. Avoid global engine refactors; use focused helper modules only after repeated genuine need.
- Update src/engine/index.mjs, src/studio/catalog.mjs (including refreshAvailable), Studio style exposure, relevant import map cache versions, documentation and tests only for approved editions. Names only in gallery UI; no redundant descriptions or marketing text. Proposed collections: Essentials for Monument; Editorial for Playbill, Type Specimen, Grid Type, Broken Grid, Ink Register; Abstract & Generative for Axon, Negative Days, Number Field, Time Fold, Blueprint of Time, Interval. Classifications provisional; no new category necessary.
- Proposed file structure: theme-specific manifest/module/art helpers under src/engine/themes/<family>/ or consistent existing flat structure; original assets with credits/licenses; tests/<family>.test.mjs; docs/designs/<family>/brief.md, review.md, release.md. Avoid broad renaming and unnecessary files. Keep original editable artwork/masters if useful and legal; reference photos links/private study only.

### Density and device handling
Use actual schedule groups, not counts assumed equal to exam occurrences. Preserve 200 maximum input validation and existing resolution/pixel limits. Density policy: sparse expands art/whitespace intentionally; normal matches approved study; dense reduces decorative scale first, adapts modules if appropriate, then invokes existing fit logic with clearly reported name fallback or capacity error. No unreadable infinite shrink. Show full/compact/short names; preserve codes/alternatives when required. Explicit calendar hides unoccupied dates without shifting days. Full and schedule-only both supported; latter removes heading and reclaims actual space.

Desktop presets 1920×1080, 1920×1200, 2560×1440, 3440×1440, 3840×2160; phone 1080×1920, 1080×2340, 1080×2400; tablet 2048×1536, 1536×2048, 1920×1280, 1080×1080. These are current catalogue candidates, not commitments for all themes. Use device-specific ratios and restrict unsupported custom dimensions. Current default phone-lock safety top .23, bottom .08; preserve custom safe area and physical device uncertainty. Keep clock/notification/controls in mind; decorative art can occupy safe zones if unobtrusive, information cannot.

## 12. Review and verification matrix

### Visual evidence (mandatory before marking an edition release-ready)
1. Source comparison with exact photo or museum/studio page, annotated ratios and limitations. Full-size rendered study; full-size native engine result; 480 px thumbnail, gallery preview and browser screenshot. Inspect each actually, including edge cases. Do not present sketches as final outputs.
2. For each supported ratio: normal fixture and a sparse/dense representative schedule in full design; schedule-only at representative ratio; phone clock-safe overlay inspection; tablet portrait/landscape when offered. Inspect all visibly different paths. Real Canvas metrics and real font loads.
3. Check type hierarchy/legibility, dates/times at actual screen size, contrast (aim at least 4.5:1 normal informational text and 3:1 large text where applicable, inspect texture variation), optical margins, crop, balance, color, alignment, no overlaps or false visual semantics. Compare to prior shipped theme and reference. Owner approval recorded against specific render revision.

### Functional tests (Node + actual browser)
- Golden fixture: all 8 IDs exactly once, seven date groups; same day distinct times/alternatives; preserve December 2026/January 2027. Verify visible text or semantic metadata for outlined dates, exact times, no unselected exams. Check all actual supported dimensions, both compositions, three name modes where supported; on/off times and free days. Representative manual long titles, long unbreakable tokens, same-day 2/3+, selected Sunday, unsorted input, empty/single/sparse/dense schedules, cross-month/year, leap day, duplicate IDs, invalid sizes and too-dense error. Test deterministic output and no NaN/negative geometry; bounding boxes and genuine text fit. Never demand impossible 200-exam render; verify explicit capacity behavior.
- Per-art algorithm: Axon glyph coverage and face/counter geometry; Playbill skew and overflow; Negative Days occupancy masks; Monument chronology; Type Specimen role consistency; Grid Type glyph recognition; Number Field dynamic count/mask; Broken Grid no overlap; Time Fold gap math; Ink Register registration layering; Blueprint image contrast and self-contained assets; Interval circle/text intersection. Test options actually affect output where advertised.
- Existing Node suite before/after, update expectations for legitimate new approved gallery entries (not weaken assertions). Verify previous render snapshots and no change to approved theme identifiers, paths, selection, site tokens and CNAME.
- Browser: serve real checkout over HTTP, use actual browser font readiness, load gallery (no console/network errors), select device/theme, select/edit schedule and options, resize and move Studio calendar, apply theme-specific controls, test hidden heading and exact export dimensions. Verify downloads: open PNG with Pillow and SVG with browser/offline context; compare exported PNG to preview at output ratio (allow documented antialiasing differences). Ensure SVG self-contained, no external references or scripts, data remains local, PDF if existing workflow offers it.
- Performance: record cold/warm theme preview, gallery scrolling, render/export time and SVG/node/raster sizes on the same environment as baseline. Compare with previous themes. Prefer bounded masks, one reusable original texture rather than repeated embedded image per cell, cache deterministic art, lazy load. Establish thresholds against baseline during Phase 0, not fabricated numbers. Large render must respect current size/pixel/asset limits; no memory blowups on low-end device. Note actual browser and device coverage; do not claim all browsers.
- Failures: any lost/wrong exam, unreadable labels, wrong safe-area placement, accidental registration, broken edit/export or rights uncertainty is a blocker. Creative rejection also blocks release even if all tests pass. Record known limitations, not just total counts.

### Review checklist (pass / revise / defer, not a beauty score)
Reference relationship, independent identity, information as composition, hierarchy and spacing, legibility and complete schedule, authentic material/geometry, device-specific quality, technical and asset provenance. Every criterion must have evidence. One unresolved critical criterion means not approved. Owner judgment remains decisive.

## 13. Deliverables, version control and release

Per family:
- research dossier with direct source links and annotation, original assets/rights record; visual study file(s) (SVG/Figma/Blender etc where appropriate), real PNG proof and compare sheet, critique/revision record, selected palette and font license/roles.
- approved native renderer, manifest, supported devices/presets, schedule-only and Studio behavior, test suite and actual browser/export proof, final review note with exact commit.
- candidate branch named e.g. design/axon-study (standalone draft only); integration branch from latest approved baseline e.g. design/axon-native, approved study geometry carried in; no need for many permanent branches if simple. Keep rejected studies separate and out of registry. Use commits for reference/approved study, geometry/font tooling only if required, implementation, reflow, evidence/polish. Never force-push or replace unrelated work.
- approval log with family, study revision, owner decision, desktop / phone / tablet status, native verification, remaining constraints, publication commit. States: RESEARCHED → STUDY → REVIEW → DESKTOP APPROVED → NATIVE VERIFIED → DEVICE REVIEW → RELEASE READY → PUBLISHED (or REVISE / DEFERRED). Not a progress percentage by count.

Final collection audit: look at actual thumbnails side by side with existing catalogue; remove duplicates, ensure all categories reflect actual design, no UI noise, correct ordering. Test site on desktop/mobile, approved asset availability gating, local schedule data, all existing features, download/export and no console errors. Review git diff for CNAME, data and branding, keep deployment target unchanged. Publish only authorized approved set, verify actual deployed commit/URL if deployed. Roll back via individual revert or previous verified build while preserving history and domain; never undo unrelated user changes. Provide concise release notes and evidence, not claims based on quantity.

## 14. First executable work package

Phase 0 environment/baseline, then Axon study ONLY. Start with exact Igarashi images and grid/projection analysis; construct original numeral atlas; compare glyphs and 2 desktop artboards using real fixture; inspect real images; revise and present. No live gallery changes, no other eleven themes, no phone/tablet proliferation yet. If actual artwork or local visual review is blocked, report the blocker and present only accurately labeled partial study.

## 15. Planning decisions and open points

- Phase grouping and candidate order chosen from previous research, not a commitment to all twelve. Initial sizes, palettes, font families and techniques are provisional and will be refined from actual source inspection.
- Current source photographs are linked in the research dossier, not downloaded/redistributed in this planning task. Full-size source accessibility, rights, physical material appearance and measured ratios require confirmation. Do not claim exact copying permission.
- Current local environment has a working Chromium/Canvas test but repository checkout, actual project render, font licenses and Blender/Figma availability not verified for execution. This document is a plan, not a claim of tests passing or implementation finished.
- No new wallpapers or UI changes were made while writing this plan. Research branch only. Owner approves the individual desktop study before native implementation; phone/tablet and publication remain separately gated. No deadline, fixed quantity or change to the live site assumed.
