# Batch 5 — Cinema & Space

The artwork supplied by the user is used as a separate raster layer; all dates, subjects, times and decorations are rendered dynamically. No fixed timetable images.

| Edition | Device | Default layout | Source |
| --- | --- | --- | --- |
| Arrakis | Desktop | Twin chronological panels, central figure protected | https://images.hdqwalls.com/download/dune-paul-on-arrakis-mv-3440x1440.jpg |
| Event Horizon — Signature | Desktop | Orbital timeline, left side of black hole | https://wallhaven.cc/w/9dd3d1 |
| Orange Dystopia | Desktop | Amber twin panels, clear center | https://images.hdqwalls.com/download/hd-blade-runner-2049-1h-3440x1440.jpg |
| Orange Dystopia | Phone lock screen | Weekly grid above silhouette, clock-safe space | Same as desktop |
| Neon Metropolis | Desktop | Violet optical grid on right, left figure unobstructed | https://wallpapersden.com/neon-wave-futuristic-city-wallpaper/1920x768/ |
| Imperial Vector | Desktop | Crimson angular weekly grid (provisional) | https://www.deviantart.com/cheetashock/art/Request-Vector-Minimal-Darth-Vader-Wallpaper-451051121 |

All active editions support the placement editor, equal-height rows, full/short labels, full/schedule-only, and uniform exam styles regardless of kind. The renderer uses the original JPEGs and a high-quality JPEG normalization of the supplied Gargantua PNG. No artwork is bundled in the public commit; verify permission before distributing. Imperial Vector stays hidden until its approved artwork is available. Local installation: extract the supplied artwork bundle at repo root or run `python scripts/install-approved-batch-one.py /path/to/named/originals --batch 5 --partial` with authorized originals named by their manifest asset stem.

Unit tests cover preset/name/composition combinations, exact exam IDs, word fitting, placement, lab equality, and availability. Browser export test uses Chromium with an import map and intercepted local asset fetches; it does not constitute physical-device or deployed-site verification. The BCS-3J stress fixture includes both registration-confirmation alternatives; it is a test input, not a claim that every student takes both.
