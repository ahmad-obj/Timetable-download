# Gotham collection — local artwork prototypes

Four supplied JPEGs, four art directions, six independent device editions. The artwork is embedded unchanged in each SVG and rasterized by the existing PNG export. No generated Batman substitutes; original signature remains in the crimson asset. All exam labels are dynamic, seven weekday columns, fixed equal-height rows, individually fitted type, full/schedule-only compositions and short/full subject names. No new runtime dependencies.

| Template | Device | Direction |
|---|---|---|
| Knight Signal | Desktop | Yellow field, left-anchored character, black examination blocks on the right |
| Gotham Eclipse | Desktop | Ivory examination blocks on near-black, central moon and skyline framed on the right |
| Gotham Eclipse | Phone lock | Centered skyline/moon above the calendar, lock-screen clock area free from schedule text |
| Crimson Ledge | Desktop | Crimson field, white typography, black editorial rules, original character on right |
| Crimson Ledge | Phone lock | Separate upper-right crop, calendar below; lab blocks in dark ink |
| Silent Descent | Desktop | Monochrome paper, fine rules, upper-right art, lighter borderless exam blocks |

Desktop presets 1920×1200, 1920×1080, 2560×1440, 3440×1440, 3840×2160; custom ratio 1.6–2.5. Phone presets 1080×2340, 1080×2400, 1080×1920; custom ratio 0.4–0.57. No tablet or additional phone editions were added: preserve the art direction. The previous missing-asset Crimson Knight prototype is superseded in the gallery by Crimson Ledge; its legacy engine module remains intact.

## Install and preview locally

The source repository is public, and the four supplied third-party images have no verified public redistribution license. Do not commit or deploy them until rights are resolved. A prototype query flag is not a security boundary: serve locally. The images are ignored by Git, and the gallery only exposes these editions when the prototype flag is set. The original image files are required; no network hotlinking.

From the repository root with the four original downloaded files in one folder:

```sh
python scripts/install-gotham-artwork.py /path/to/images
python -m http.server 8000
```

Open `http://localhost:8000/?prototypes=1`. Pick your schedule and open Special Editions. The installer copies unchanged JPEGs into `src/engine/themes/assets/` and fails clearly if any named file is absent or not a JPEG. Asset filenames and source filenames are mapped in the installer. Artwork provenance supplied by Ahmad: Alpha Coders 1383806; WallpapersDen Batman Emblem Over Dark Gotham City; Wallpaperset 61540 (visible artist signature); Wallpaperset 61505. Specific copyright/reuse terms are not verified. Do not represent the collection as official or licensed Batman merchandise.

## Verification

- 57/57 Node tests passed, including seven new tests for device editions, exact exam coverage, raster embedding, header visibility, safe area and uniform rows for all short-name presets.
- Chromium with actual supplied JPEG bytes: gallery, Crimson Ledge schedule-only PNG download, Gotham Eclipse phone SVG download with embedded JPEG, mobile viewport width. The sandbox uses data-URL module loading and intercepted local asset fetches, not live HTTP hosting. Four desktop and two phone editions were visually reviewed at the default resolution; the phone framing and monochrome treatment were adjusted in a second pass.
- 52/52 short-name PNG combinations of 26 edition/preset pairs × two compositions passed with all eight BCS-3J fixture IDs and exact dimensions. The same 52 dense full-name cases report explicit capacity errors because the two very long same-day official religion course titles cannot fit. No truncation, hidden exams, or layout switching. All six editions also passed full-name PNG export with the ordinary six-paper schedule at their default size (58 total successful PNGs). Real-device clock placement and browser engines other than Chromium are untested.
- Public release remains gated on artwork rights and deployment validation. No source schedule data changed.

## Gallery availability update

The prototype query flag is no longer required. The normal gallery automatically discovers installed JPEGs and shows only the editions with available artwork. The four asset paths are no longer ignored by Git. See [Artwork credits](ARTWORK-CREDITS.md). Attribution does not grant reuse rights. The source changes alone do not install the four image files.
