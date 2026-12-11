# Batch 4 — Manga & Hallownest integration

Three supplied artworks are integrated locally as four editions: Solitude Signature (desktop), City of Tears (desktop), and Silksong (desktop and phone lock screen). Joy Boy and Dawn of Freedom remain artwork-gated prototypes until their exact originals are available. Do not substitute images or expose missing editions in the gallery.

- **Solitude:** original manga artwork fills the canvas. A right-aligned weekly calendar uses translucent warm ivory active slots (76% opacity), lightly tinted empty cells and readable date strips. Glass and weekday backing belong to the editable calendar group, so moving the calendar does not leave behind a stationary glass rectangle. Serif type and fine bronze rules preserve the original crosshatching. Header and footer remain separate.
- **City of Tears:** a dedicated chronological split agenda places equally sized exam-day panels in the left/right wings, reserving the middle 40% of the safe area for the fountain and statue. Gothic-inspired clipped-corner frames and tiny diamond ornaments use a translucent navy fill. The original image is preserved; ultrawide ratios use contain framing with a navy extension. Both wings move/resize as one calendar layer. A single exam is valid; no exam is removed to balance columns.
- **Silksong:** sampled teal #1E3A45, cream type, burgundy accents and fine needle/thread details. Desktop retains the original bottom-right Hornet and places the grid in the left field. The separate lock-screen geometry reserves the default clock safe area and positions Hornet near the lower right, below the calendar. Artwork is kept stationary when placement is edited.

## Local installation and attribution

Use the existing installer with `--batch 4 --partial`. Supply authorized files named `solitude`, `city-of-tears`, or `silksong` with a supported raster extension. The actual uploaded Solitude and City JPEGs are preserved byte-for-byte; Silksong's supplied PNG was normalized to JPEG at quality 98 with no resizing and its flat teal sample was verified after conversion. All three have unverified redistribution rights; keep them local until permission is established. Source listings are not licenses.

- Solitude: https://i.pinimg.com/originals/df/86/39/df86392c7d5be3137dcb72bd630a01ef.jpg (artist attribution unverified; Berserk rights belong to respective holders).
- City of Tears: https://wallpapercave.com/wp/wp11937393.jpg (Hollow Knight art, creator attribution unverified).
- Silksong: https://wallhaven.cc/w/k7331q (Hornet artwork, creator attribution unverified).

## Verification

64 selected Node tests passed, including all 12 Manga & Hallownest tests. The eight registered manga editions were exercised across their five desktop or three phone presets, both naming modes and both compositions (136 fixture layout combinations). The four editions with actual art passed 72 Chromium PNG exports (3 desktop x 5 presets + 1 phone x 3 presets, two naming modes and two compositions); eight combinations used the existing disclosed subject-shortening fallback. Exact exam IDs, uniform occupied rows, lab/theory visual equality, source art invariance under placement, glass grouping and fountain corridor were checked. Visual review used actual default-size exports. The browser harness uses data-URL modules and intercepted local asset fetches because local HTTP is blocked in this environment. Physical phones, production hosting, and the remaining full repository regression suite were not tested.
