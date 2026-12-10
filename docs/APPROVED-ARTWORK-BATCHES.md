# Approved artwork roadmap — 22 designs, 21 source artworks

The current batch order is by design/engineering dependencies, not a replacement of the approved selections. Prioritize desktop; phone variants are independently designed and only accepted when the actual artwork framing and lock-screen safe areas work. No phone or tablet variant is promised until verified.

| Batch | Designs | Initial device direction | Custom treatment |
|---|---|---|---|
| 1 — Rain & comic print | Heavy Rain Original, Heavy Rain Signature, Red Ink, Sketchbook, Sentinel | Desktop all; phone review after actual art | Original matte storm panels, signature slanted rain lines/no boxes in schedule-only, crimson comic captions, pencil registration marks, blue comic captions |
| 2 — Spider-Verse cinematic | Leap of Faith, Winter Watch, Scarlet Shadow, Pixel Brooklyn Signature | Desktop all; investigate phone for Leap of Faith | Blue inverted skyline, icy night, chronological left/right split or background extension for Scarlet Shadow, genuine pixel glyphs and split panels for Pixel Brooklyn |
| 3 — Ink & action | Malevolent Shrine, Crimson Departure, Blade Outline | Desktop all; investigate phone for Crimson Departure and Blade Outline | Extend black-and-white edges and place Sukuna on one side; sunset crow silhouette; sword-inspired white linework |
| 4 — Manga & Hallownest | Solitude Signature, Joy Boy, Dawn of Freedom, City of Tears, Silksong | Desktop all; investigate phone for Joy Boy, Dawn of Freedom and Silksong | Translucent light calendar on Guts artwork, playful Gear 5, golden silhouette, atmospheric gothic ornaments, Hornet teal field |
| 5 — Cinema & space | Arrakis, Imperial Vector, Event Horizon, Orange Dystopia, Neon Metropolis | Desktop all; investigate phone for Orange Dystopia and Event Horizon | Desert typography, angular sci-fi vectors, extended space/scientific details, orange cinematic typography, violet translucent cyberpunk |

Batch 1: five independent edition registrations, four artwork source identities. All source downloads were unavailable in the execution environment; exact images were not acquired, so this batch is a technically tested renderer implementation, **not visually approved or available in the gallery yet**. No alternative art or placeholder is shipped. Actual framing and palette adjustments await inspection of the exact originals. The supplied source list is from the owner's approved shortlist; rights and source authorship have not been verified. Do not confuse credits with permission to publish.

| Required filename stem | Approved source |
|---|---|
| heavy-rain | https://steamcommunity.com/sharedfiles/filedetails/?id=1680674205 |
| red-ink | https://wall.alphacoders.com/big.php?i=817547 |
| sketchbook | https://images2.alphacoders.com/663/663256.jpg |
| sentinel | https://images5.alphacoders.com/425/425931.jpg |

Place authorized originals in a separate folder with those stems and extensions .jpg, .jpeg, .png or .webp. Run `python3 scripts/install-approved-batch-one.py /path/to/folder`. Gallery asset availability is detected automatically, with no query flag. The installer validates supported raster formats and retains byte-identical compatible JPEGs. Missing artwork remains hidden; no remote hotlinks, no fabricated images.

Verification: 73 Node tests passed (66 previous and seven new), covering 100 batch-1 layout combinations (five desktop editions × five presets × two composition modes × two name modes), all eight BCS-3J fixture exam IDs, whole words, uniform rows, lab/theory visual equivalence, proportional placement, independent artwork, and missing-asset gating. Tests use an explicitly synthetic one-pixel raster solely to exercise the renderer; no final visual quality or real-artwork export is claimed. Real-image browser export, visual review and device selection are still required. Existing production templates and data remain unchanged.


## Batch 1 integration update

The four exact owner-uploaded JPEGs were installed locally and visually reviewed. Five desktop designs and three distinct phone editions (Red Ink, Sketchbook, Sentinel) are implemented. The comic editions use sampled background extension, original aspect ratios, and artwork-aware placement. Both Heavy Rain designs use a centered artwork crop to preserve Batman; Signature uses fine angled rain dividers with no filled cards. The phone editions leave the calendar below the art band and keep the device safe region.

Verification on the actual JPEGs: 76 Node tests; 136 real PNG preset/composition/name combinations; 8 additional ordinary full-name PNGs; 22 stress combinations used disclosed selective shortened names. Chromium gallery, mobile-width editor and PNG/SVG downloads passed. Physical devices and other browser engines remain untested. Test harness uses data-URL modules with intercepted fetches, not production HTTP. The source code is committed; exact binary artwork transfer is separate. The gallery automatically exposes the eight editions once the four files are present under src/engine/themes/assets/approved/. No substitute assets are published.
