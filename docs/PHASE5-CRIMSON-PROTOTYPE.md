# Crimson Knight — desktop prototype

Artwork requested: option A, Crimson Knight, from https://wallpapersafari.com/superhero-silhouette-wallpapers/. The previously shown exact image ref cannot be resolved, and direct downloads failed. No replacement Batman illustration has been silently selected. No artwork is committed. Rights to public distribution have not been confirmed. This is a local-only prototype, not an approved public theme.

## Run

1. Obtain the exact selected image with appropriate permission for the intended use; save it as `src/engine/themes/assets/crimson-knight.jpg` (JPEG, <=8 MB, <=24 MP). The file is gitignored. Do not commit unauthorized artwork.
2. Run `python -m http.server 8000` at the root and open `http://localhost:8000/?prototypes=1`.
3. Confirm a schedule, select Desktop > Special Editions > Crimson Knight. Select full or schedule-only; use short forms on dense calendars. Artwork is right-aligned and cropped without distorting. Calendar remains seven-column, fixed equal-height weeks, with independent text fitting.

The theme is excluded from normal gallery navigation. Without the local file, it reports the missing asset and cannot export. The shared renderer now supports local JPEG/PNG/WebP data URIs embedded in SVG, native raster export, cover/contain placement, alignment and opacity. Theme asset loading is lazy and cached; failed requests can retry. Actual chosen artwork cannot be visually verified until it is supplied; phone edition is intentionally deferred. No claim of publication clearance.
