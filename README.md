# Timetable Download

Project name: **Ab Toh Parh Le**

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


## Run the current working website locally

The working application is on `phase7-brand-redesign`; the `main` branch still contains the initial project documentation. From an existing clone:

```sh
git fetch origin
git switch phase7-brand-redesign
git pull --ff-only origin phase7-brand-redesign
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in a browser. Serve the repository root, not the `src` directory or a file:// URL. The official schedule is already committed at `src/data/islamabad-fall-2026.json`; no workbook import is needed. If the schedule fails to load, check that http://127.0.0.1:8000/src/data/islamabad-fall-2026.json returns JSON, and inspect the browser console and network errors. For the six local artwork prototypes, first run `python3 scripts/install-gotham-artwork.py /path/to/images` using the four supplied original JPEGs and open http://127.0.0.1:8000/?prototypes=1. Artwork is intentionally not redistributed in the public Git repository. See [Gotham collection instructions](docs/PHASE5-GOTHAM-COLLECTION.md).

Subject fitting now retries at smaller sizes for indivisible words, with wrapping only at word boundaries and explicit capacity limits at the existing font-size floor. 59 unit tests and the Chromium studio walkthrough passed; actual HTTP hosting on the user's machine was not inspected.


### Artwork availability update

The normal gallery discovers installed artwork automatically; no `?prototypes=1` query parameter is required. See [Artwork credits](docs/ARTWORK-CREDITS.md). The four artwork filenames may now be tracked in Git; attribution is not a license.


## Phase 7 — Arctic & Saffron

Approved brand and shared dark/light tokens, dedicated home and timetable setup, concise collection and editor copy, and matching Creative Studio chrome. Wallpaper engine and data unchanged. See DESIGN.md for the current contract and verification limitations. Browser verification is required before release.

## Minimal Essentials — Batch 1

Five original vector themes with desktop, phone-lock and tablet editions. See [art direction and verification](docs/BATCH-ESSENTIALS.md).

To review this batch, switch to `phase8-minimal-essentials` after fetching and serve the root as above. The preceding branding branch is preserved.

## Batch 2 — Geometric & Mathematical

Topography, Orbit, Wireframe, Voronoi and Frequency, with original procedural SVG artwork and native desktop, phone and tablet editions. See [design notes](docs/BATCH-GENERATIVE.md).
