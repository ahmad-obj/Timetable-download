# Timetable Download

Working project name: **Finals.** (not a finalized brand)

An independent, fast, free-to-use exam wallpaper generator for FAST-NUCES students. Select an official schedule, verify subjects, choose a design and export a device-specific wallpaper. The core deliverable is a useful calendar that looks like professionally art-directed work.

## Product contract

- Initial dataset: FAST-NUCES Islamabad, Fall 2026, official final schedule issued 8 December 2026 (School of Computing, Management and Engineering). Import and audit the actual workbook before claiming coverage; other campuses and terms remain unavailable until verified.
- Select campus, academic term, degree program, admission batch and section. Recommend matching exams, then require a clear review; support electives, retakes, cross-section exams and manual additions. Never assume ambiguous Quran/religion course entries are both registered.
- Show dates, local start/end times, course names/codes, and theory/lab distinctions where the source supports them. Preserve empty preparation dates and multiple exams on one day. Detect and visibly flag overlaps, uncertain records and missing times.
- Live preview, curated themes, landscape/portrait/tablet/square/ultrawide presets and bounded custom pixel dimensions; support mobile home and lock-screen layouts. Export exact-size PNG and self-contained SVG where supported.
- No account, payment, AI inference, or compulsory personal-data collection for the initial release. Do not claim university affiliation or official endorsement. Show source version and remind users to verify their registration.
- The interface should be a lightweight creative studio, not an institutional portal or generic AI dashboard. The wallpaper is the visual hero; selection and export should be discoverable immediately.

## Engineering direction

Separate verified schedule data, student selections, responsive layout, typography/graphics, theme modules and export. A theme must be addable without modifying the core layout engine, importer or UI. Preview and download must use the same composition model. Use original vector artwork and licensed assets; no dependence on copyrighted character imagery.

The architectural proposal and acceptance criteria live in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Agent working agreements live in [AGENTS.md](AGENTS.md).

## Development sequence

1. Establish product and architecture contracts (this phase).
2. Import and audit the source data; implement pure date/time, selection and conflict logic.
3. Build the renderer and export pipeline with one reference theme; exercise portrait, landscape and extreme ratios before theme expansion.
4. Agree the website visual direction with Ahmad; build the responsive studio using real schedule data.
5. Add independently art-directed themes and a contributor workflow.
6. Verify data, accessibility, rendering, download behavior and performance; then deploy.

## Status

Schedule intelligence and adaptive renderer are implemented on the phase branches; dataset review and broad browser testing remain pending. Ahmad approved Contact Sheet as the website direction on 10 December 2026. See [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md), and [gallery/studio brief](docs/surfaces/gallery-studio.md). The production UI, final brand, complete theme catalogue and deployment are not yet implemented.

## Current studio refinement

The supplied Islamabad Fall 2026 schedule is now built in (349 occurrences, review flags retained). The schedule-first experience defaults to regular subjects, supports abbreviation/typo search and manual exam additions, and removes file imports. Phone UI supports lock-screen only. A simple A4 print / PDF workflow is available independent of the wallpaper. The website uses an editorial brutalist Contact Sheet identity. See [Phase 4 refinement](docs/PHASE4-REFINEMENT.md). Custom artwork and public deployment remain pending.
