# Batch 2 — Spider-Verse artwork renderer prototypes

Five registered editions: Leap of Faith desktop and proposed phone lock screen, Winter Watch desktop, Scarlet Shadow desktop, Pixel Brooklyn Signature desktop. All are gated on installed authorized source art, with no network hotlinks or placeholder assets. Original image files could not be retrieved in the implementation environment, so final crop/color/contrast and phone visual approval remain pending.

| Asset stem | Approved reference |
|---|---|
| leap-of-faith | https://wallpaper.dog/large/20671320.jpg |
| winter-watch | https://sweezy-wallpapers.com/wallpapers/marvel-spiderman-silhouetted-standing-over-night-city-skyline-desktop-wallpaper |
| scarlet-shadow | https://wallpapercave.com/wp/wp13386048.jpg |
| pixel-brooklyn | https://wall.alphacoders.com/big.php?i=1013796 — Lukas Lundin, private personal use; obtain artist permission for other use |

Run `python3 scripts/install-approved-batch-one.py /path/to/authorized/images --batch 2` to install appropriately named JPEG/PNG/WebP originals. Do not bundle restricted images on a public branch without permission. Use local testing first.

Leap uses navy caption cards with a pink corner detail; Winter uses icy blue illuminated rules. Both preserve a seven-day calendar. Scarlet and Pixel Brooklyn have chronological split agendas with equal occupied row heights, date ranges for optional preparation days, real exam data, and one draggable/resizable SVG calendar layer spanning both panels. The central image stays stationary and is never split into two crops. Pixel uses an original 5x7 uppercase bitmap glyph alphabet rendered as vector paths, with no external font dependency. Pixel SVG includes actual exam names and times in an accessible description. Unsupported manually entered glyphs are not silently replaced. Existing lab/theory visual equality, whole-word fitting, short/full names, schedule-only, and SVG/PNG scene pipeline remain in force. If a schedule is too dense, only the existing disclosed name-shortening fallback or explicit capacity error is used.

Verification: 82 Node tests pass, including 92 new preset/name/composition cases using a synthetic one-pixel raster. No actual-artwork visual approval, real-art PNG exports, live hosting or physical-device test is claimed. Final art integration requires the exact originals.
