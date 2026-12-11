# Ab Toh Parh Le — Arctic & Saffron

Approved by Ahmad, 11 December 2026. Brand: Ab Toh Parh Le. Tagline: Timetable customize karne se CGPA nahi barhta. Everything else in English. Default dark theme, persistent light counterpart. Independent creative product, not university portal.

## Shared tokens
Canonical implementation: src/studio/brand.css. Dark: page #000000, canvas #0F151D, raised #222E3B, ink #EFF4F9, muted #A9B7C6, Arctic #8CC9EF, Saffron #F5CE65. Arctic is creation, confirmation, editing and export; saffron is collection navigation and discovery. Semantic colors independent. No gradients, glows or decorative glass. Light retains its existing neutrals, with bright golden yellow #FFC928, selected tint #FFF0B3 and dark text on filled collection controls, plus cobalt #2563EB for primary actions and links, #1D4ED8 hover, #DBEAFE selected tint and white on-accent text. Dark Arctic and all other dark tokens remain unchanged.

Typography roles: Space Grotesk display, Inter UI, IBM Plex Mono technical data. CSS uses fallback stacks until licensed self-hosted font assets are available. No network font dependency. 8px controls, 12px panels, 1px borders, clear 2px focus, 44px main controls. Authored SVG mark and icons. Wallpaper palettes remain separate.

## Surfaces
Schedule-first on new visits; academic details then subjects on a dedicated page. Explicit example browsing remains. Home presents two equal destinations with real engine-rendered sample previews: Collection and Creative Studio. The studio entry preview is an illustrative workspace frame with real timetable output, not a screenshot of the live editor. Hash navigation separates home, gallery, schedule, editor; gallery filter/search preserved on back. Studio remains its own page and retains all controls. Shared theme preference does not change exported artwork. Existing source flags, conflicts, manual additions and confirmed-only export gates remain mandatory. Print output monochrome.

Gallery: device selector, collection filters, search, actual preview and name only. No redundant theme color descriptions, device descriptions, successful live-preview status or generic format explanation. Retain errors, registration review and concise instructions when needed. Source date retained in print and footer link title. Do not render unavailable artwork as downloadable.

## Verification status
Source-level check: unique root HTML IDs and matching literal app ID references; both modified modules compiled as async function bodies with import declarations stripped. Live browser and full regression tests have not been run for Phase 7; verify desktop/mobile setup, routes, confirmation, example export gate, studio upload/crop/resizing, theme persistence and print before release. Font assets not yet bundled. No deployment claim.

## Brand refinement — 11 December 2026
Custom original lowercase vector wordmark, with blue emphasis on ‘parh le’ and saffron punctuation. A compact asymmetric timetable-grid/check mark is shared by the home header, Creative Studio and favicon. Only brand lettering changes; existing UI display, body and mono font tokens, wallpaper fonts, layout and behavior remain intact. Theme CSS and changed scripts are cache-busted. Source-level token and markup checks only; full browser and mobile verification still pending.
