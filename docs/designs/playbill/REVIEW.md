# Playbill — desktop creative review v2

Status: REVIEW. Native implementation has not begun. Parent is approved Axon native branch d2157653dd5c86598595fe53add39d6024a9e3ed; Axon and main are untouched.

## Reference
Paula Scher and Kirstin Huber, Public Theater 2014–15:
https://www.pentagram.com/work/the-public-theater-2014-2015-campaign
https://www.pentagram.com/news/the-public-theater-2014-2015-campaign
https://www.pentagram.com/work/25-years-at-the-public-a-love-story/story
Inspected published search thumbnails of the season spread and the studio description. Direct image file retrieval failed, so source observations are limited to available images. Strongly condensed and broad display cuts, alternating directional slant, black/yellow/white contrast, thin separators and words as artwork. No source photo, brand mark, campaign language or Knockout font is reused.

## Actual studies
A (preferred) — Broadside: full-height yellow vertical title spine, black field, eight uninterrupted chronological typographic bands. Date, exact time, and course code occupy stable left rail; alternating yellow/ivory display type, +/- 0.13 shear, thin rules. The two flagged alternative titles are explicitly expanded in the remaining right-hand space.
B — Double Bill: continuous inverse-color spread, four occurrences per reading column, alternating slants, staggered lines, consistent date/time baselines. Long titles are deliberately broken at word boundaries. Both flagged titles expanded.
Palette #141414, #F5F0E5, #F6DA27. Noto Sans Display Black in native ExtraCondensed, Condensed, SemiCondensed and normal cuts (local SIL OFL 1.1 package). FontTools converts display to outlined paths, with uniform scale and intentional shear only. Supporting text uses live Arial/Helvetica/sans. No font file distributed. The art is original typesetting using real exam data. No external images or dependencies in SVG.

## Evidence
Both 1920x1080 PNG/SVG proofs rendered in local Chromium, inspected and revised. First pass had unused space next to short labels and relatively monotonous second-line alignment in B; v2 adds verified expansions and staggered alignment. Browser bounding-box checks show zero overlapping text/path boxes and zero out-of-canvas boxes. All 8 fixture IDs, exact dates, times and codes checked within their corresponding SVG groups. Date 19 Dec remains two distinct registration alternatives; SS1022 source title warning retained. No claim of production renderer tests.
SVG SHA256 A: 3b304b781e164aa58021f7d373903012261c84f167cfebc7120812de054084e9
SVG SHA256 B: 164dcd37cc6c1179535f4b7bc11bb3c9ea83035b636d5df0f9124c31cf7fb86f
Generator SHA256: f60416295d3212f36800d9c62a4911fb28ba9cbe1c2decd38e1b3f433e0beaa0
Actual proofs, thumbnails, before images, verification JSON and reproducible source delivered in Playbill-visual-study.zip in the conversation.

## Next gate
Owner chooses A/B or requests revision. Only then create native candidate from cumulative Axon baseline. Native work requires dynamic outlined/live font roles, exact measured per-title fit, long names and density handling, preserved alternative metadata, meaningful schedule-only/Studio behavior and real visual comparison. No phone/tablet editions or catalogue registration until corresponding review.