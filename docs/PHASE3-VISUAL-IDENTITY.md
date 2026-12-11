# Phase 3 — Visual identity exploration

Status: proposals for owner review. No visual identity is approved and no production UI is implemented. The rendering engine on phase2-adaptive-renderer is the working baseline. Finals. remains a provisional product name.

## Product and experience

The job is to turn an official exam schedule into an attractive, usable personal wallpaper, with explicit course confirmation and one reliable export. Students should be able to start directly, without an account or a marketing-page gate. Wallpaper artwork, not the application chrome, is the main visual content. The interface should be excellent on mobile as well as desktop.

Initial data coverage: Islamabad Fall 2026; unresolved records need confirmation, and other campus/term data must not be presented as available until verified. The fixture preview must be labeled as such. Actual device dimensions and capacity errors must be handled honestly.

## Research
- Readymag: https://readymag.com/editorial — editorial typography, artwork-led composition and visual anchors.
- Kittl: https://www.kittl.com/features/editor and https://help.kittl.com/editing-and-design/download-settings/ — artboards, template customization and explicit export settings; simplify rather than reproduce a general-purpose editor.
- Are.na: https://www.are.na/home — quiet collection presentation, art first.
- Pentagram: https://www.pentagram.com/digital-design — coherent design systems across brand and digital experiences.

## Three concepts (choose before implementation)

### A — Print Room
A digital printmaker's studio. Warm paper (#F7F5EF), ink (#242521), neutral worktop (#E8E6DE), restrained vermilion (#C93D2D). A distinctive grotesk wordmark, one clean sans family for functional controls. Desktop: left brief/schedule controls, large central wallpaper proof, compact theme filmstrip beneath, a persistent export action adjacent to size. Mobile: schedule summary, preview, theme swatches, edit sheet or inline details; export remains within reach. Signature interaction: a new theme replaces the same artboard with a quick, restrained proof-like transition. Risk: quiet chrome must not hide course review or export controls.

### B — Contact Sheet
An independent visual-design catalogue. White (#FCFBF8), ink (#212225), cobalt (#2848C5), cool neutral (#E9EBF1). Strong editorial headings and quiet captions. Desktop: schedule selector across top, a collection of large wallpaper previews generated from the same confirmed selections, selected design opens a focused preview/configuration view. Mobile: vertical art-first collection with device preview. Signature interaction: compare several distinct themes with identical exam data, then personalize one. Risk: preview generation must be lazy and bounded; gallery browsing must not add mandatory steps.

### C — Instrument
A focused design utility. Graphite (#1A1D20), panel (#25292E), off-white (#F2F3EF), muted lime (#D5E88D). Tight typographic hierarchy, carefully aligned numeric values, subtle dividers; no neon/glow. Desktop: central artboard with small control inspector and compact theme selection; direct access to resolution, lock-screen safe area and export format. Mobile: preview above collapsible inspector with clear touch controls. Signature interaction: output dimensions recompose the preview immediately rather than scaling it. Risk: excessive controls could make a simple task feel like professional software.

## Shared design constraints

Do not force a generic SaaS landing hero, feature-card dashboard, fake academic illustration, gradients as decoration, excessive pills or nested panels. Keep artwork distinct from interface palette. Use actual rendered preview assets, not stock posters presented as available themes. Make keyboard focus, labels, data-source status and required registration confirmation visible. Reduce motion and respect mobile usability. Avoid adding heavy animation or editor libraries without measured need.

After Ahmad chooses a direction, define DESIGN.md and the studio surface brief, establish font licensing and color contrast, and create an actual responsive studio on a new implementation branch. This exploration is not final design tokens or a claim of usability testing. The Impeccable skill's principles informed the proposal; its local CLI/decision board was not available in this environment.
