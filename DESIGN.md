# Design system — Contact Sheet

Status: core direction approved by Ahmad; detailed design tokens and collection labels below are proposed implementation defaults, subject to visual review. No production UI built yet.

## Visual thesis

An independent graphic-design catalogue: the wallpapers are the exhibits, and controls are supporting editorial furniture. One student's schedule, many different artistic interpretations. The catalogue should feel worth browsing even before selecting a schedule.

Reference principles: Are.na's quiet presentation of visual collections, editorial hierarchy from independent design publications, Kittl's useful preview/export controls, and the prior Contact Sheet concept in docs/PHASE3-VISUAL-IDENTITY.md. Do not duplicate another product's interface.

## Tokens (working)

- Canvas #FCFBF8
- Ink #212225
- Primary/action #2848C5
- On-primary #FFFFFF
- Secondary ink #62656E
- Quiet surface #E9EBF1
- Hairline #D6D7DB (decorative only; interactive boundaries must meet contrast requirements)
- Focus: clear 2px cobalt outline with separation from adjacent surfaces
- Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96 px
- Type: contemporary editorial grotesk; explore licensed open-source faces with good tabular digits and small-size legibility; system sans fallback. Final typeface requires visual review and license check.
- Roles: display 48–64px desktop / 32–40px mobile; collection heading 24–32px; theme title 16–18px; controls/body 14–16px; metadata 12–14px. Prefer responsive clamp and limited weights. No tiny text for required actions.

Measured token pair contrast (WCAG relative luminance): ink/canvas 15.37:1, primary/canvas 7.19:1, white/primary 7.44:1, secondary/canvas 5.63:1, secondary/quiet surface 4.89:1. These are palette checks, not a completed accessibility audit.

## Composition

Schedule-first on a fresh visit; confirmed schedule opens the gallery, with an explicit example-browsing exit. Masthead, persistent schedule context, collection navigation, generously sized wallpaper specimens, descriptive captions. Desktop 2–3 columns as width permits; mobile one column for large art, two only when thumbnails remain identifiable. Different aspect ratios can use a standardized preview frame in gallery, but exported artwork is never cropped or stretched. Do not put every thumbnail in a rounded bordered card. Use whitespace, artwork edges and selective hairlines.

A selected theme opens a focused editor with large live preview, device/ratio, variants, schedule controls and clear export. Back preserves selection, filters and scroll. Gallery and editor have their own navigable state. Keep the studio functional without hover; reduced motion respected.

## Collection system

Collections are editorial groupings, not renderer modes. Theme manifests carry a stable theme ID, title, short description, collection IDs, tags, variants, supported device modes, preview assets, availability and version. One theme may belong to multiple collections. A collection has stable ID, title, description, order and theme IDs (or deterministic manifest-derived membership), with no layout-engine dependency. Curated featured themes are metadata, not a parallel copy of theme logic.

Proposed collections:
- Essentials: clean, low-distraction, utility-first.
- Abstract & Generative: computational contours, geometric and chromatic compositions.
- Editorial & Typography: Swiss modernism, brutalist type and related poster-like work.
- Special Editions: individually art-directed, ambitious original artwork, cinematic motifs and limited-release concepts. No unlicensed character art or third-party branding.
- Featured: rotating cross-collection editorial picks (only when enough actual themes exist).

Personal customization (device, palette variant, schedule, optional information) is an editor capability, not a promise of a public freeform template builder. Bespoke designs authored by the team use the same theme contract. User-uploaded art, public submissions, paid themes and AI theme generation are not initial scope.

Do not show unimplemented themes as available or create empty visible collections. Initially use the Swiss reference theme for working UI and clearly mark any specimen fixture or concept. Expand the catalogue in its own phase after template authoring and responsive verification.

## Signature interaction

Once the student confirms subjects, visible theme previews gradually update to the same selection, allowing fair visual comparison. Keep specimen placeholders until actual previews are ready; preserve previous valid previews while updating with clear stale state; lazy-render visible cards at thumbnail resolution, cap concurrent work, debounce edits, cache by dataset/version/selection/theme/variant/preview dimensions. Export renders only the chosen scene at requested resolution.

## Anti-goals

No generic SaaS hero, dashboard statistics, excessive cards, decorative gradients/glass, fake academic imagery, compulsory wizard, tiny controls, fake catalogue inventory, or identical layouts masquerading as distinct artistic themes. No final theme quality claim from the current technical reference.

## Approved refinement — editorial brutalism

The Contact Sheet information architecture remains. The website now uses warm ivory #F4F0E7, ink #1C1B19, vermilion #AD3024, muted #55534D and neutral #E6E0D4. Large bold editorial headings, squared controls, solid black primary buttons, strong rules and restrained red state accents replace the earlier cobalt interface defaults. The wallpaper themes remain independent. A4 print output is entirely monochrome and utilitarian. See docs/PHASE4-REFINEMENT.md for current implementation.
