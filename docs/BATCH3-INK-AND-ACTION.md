# Batch 3 — Ink & Action

Four conditional gallery editions: Malevolent Shrine (desktop), Crimson Departure (desktop), Blade Outline (desktop and provisional phone lock screen). Independent modules use the existing live timetable layer, fixed equal-height calendar rows, whole-word fitting, full/short names, both compositions and identical lab/theory styles. The original artwork is separate from the editable schedule. No changes to official exam data.

The exact originals are not installed or visually reviewed. Geometry is provisional: Shrine reserves a dark extended ink field and keeps the complete illustration on the right; match the black/white edges once the actual image is available. Departure uses a warm dusk field and preserves the artwork's aspect ratio; actual crow/sky placement is pending. Blade uses black negative space and sword-shaped white rules; the phone version preserves the lock-screen safe area. The final device selection depends on real-art review.

| Required filename stem | Approved source |
|---|---|
| malevolent-shrine | https://www.deviantart.com/sakeartz/art/Ryomen-Sukuna-Fukuma-Mizushi-1038782700 |
| crimson-departure | https://hdwallpapersfor.com/itachi-uchiha-ultrawide-desktop-wallpapers/ |
| blade-outline | https://wall.alphacoders.com/big.php?i=1009838 — bt86, private personal use; contact the artist for other usage |

Install authorized originals using `python3 scripts/install-approved-batch-one.py /path/to/images --batch 3 --partial` with the listed stems and JPEG/PNG/WebP extensions. Missing artwork remains absent from the gallery. No substitute art or remote hotlinks. Attribution does not confer redistribution permission; keep the restricted Zoro image local unless permission is obtained.

Verification: 5 new tests, covering 72 preset/name/composition combinations using a synthetic one-pixel raster, plus selected regression tests (59 total passed). Tests check exam identity coverage, equal heights, whole words, lab/theory equality, placement transform independence and asset gating. Full suite, real-art PNG export, final framing and physical phone tests have not been run in this pass.
