# Phase 5.1 — Theme foundation: fixed rows and subject naming

Status: shared typography and layout contract implemented before individual custom artworks. Owner requested incremental creative development; the two existing reference designs remain the only gallery specimens.

## Mandatory for each new theme

- All cells of a weekly calendar have one height. Dates with multiple examinations do not expand a week. Agenda/split-agenda exam-day rows also share one height across columns; preparation intervals are compact separator strips, not exam rows.
- Measure the title, then decrease its font size and wrap it within its assigned slot. Aim for no more than two title lines where possible. Multi-exam days divide the available space into equal budgets and begin with reduced title size. Keep date area, bottom padding, line leading and inter-exam space. Shrink time text to fit one line where possible before wrapping. Logical typography floors are 16 title / 13 time units at short-side 1000; physical readability depends on device resolution. Never silently truncate or omit an exam.
- The shared layout offers a weekly calendar first when appropriate; if the fixed grid cannot contain the content above the type floors, use equal-height split or portrait agenda. When no layout fits, explicitly suggest short forms or another aspect ratio. A real time clash remains a schedule-validation error; several nonoverlapping exams on one date are supported.
- The subject name preference exposes Short forms (default in studio/gallery) and Full names. `names.mjs` supplies known aliases by course code and title-derived initialisms for other courses. Full mode uses the official source title, never the legacy short title. Quran/religions alternatives retain both source labels (UHQ I / MWR I and UHQ I / MWR II); do not infer registration or correct the source. Acronyms for less common subjects are generated, not individually university-approved. Print/PDF continues to use full titles.
- Shared `fitExamBlock`, `displayName` and `assertUniformRows` are available to theme authors. A custom row-based plan must declare `rowHeight` and match it for every non-separator item. Compose must respect block-specific `size`, `timeSize`, `lines`, `times`, `h`, and call `kit.exam` exactly once per exam. Other custom compositions need visual verification of equal row geometry where applicable. The row assertion verifies the semantic plan, not every arbitrary SVG primitive.
- Inspect reference fixtures, actual multi-exam dates, long full titles, distinct lab labels, portrait lock screens, dense and sparse schedules before adding a theme to a collection. Do not create a palette swap and call it a new artistic identity. Develop one custom artwork at a time with owner review.

## Verification

36 Node tests pass, including six new typography tests. Chromium regression: 21 actual PNGs across 11 sizes × two modes, all 8 fixture exam IDs retained, exact pixel dimensions and equal row heights. Full-name 1080×1080 explicitly reports capacity error for the long two-exam fixture; short-name square works. Full-name desktop 1920×1200 uses split agenda for this fixture. Studio browser walkthrough also passed name mode toggle and 9-exam schedule, PNG/SVG downloads, print, mobile and prior schedule features. Desktop full/short previews inspected; no public launch or cross-browser test claimed.

## Next

Begin one original theme at a time. Keep the website shell, print document and verified timetable data independent from theme artwork. Candidate first collection: Essentials, then Abstract & Generative, Editorial & Typography, and Special Editions; actual design and sequence remain owner choices.
