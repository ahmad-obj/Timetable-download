# Phase 1 — Schedule intelligence (implemented, review pending)

Source: Islamabad Fall 2026 final workbook, issued 8 Dec 2026. SHA-256: 99f79d2e32bfce9c3ed32fab4ea2f54daccb718868712622926f236ce60160ff.

The offline importer reads the three OOXML sheets, retains stable cell IDs and raw course labels, resolves explicit time ranges and sheet/date-specific Friday notes, and parses cohort eligibility without a cross-product. It does not assume unknown batches or sections. The generated draft has 349 occurrences (160 Computing, 130 Management, 59 Engineering), 297 distinct course codes and 136 flagged occurrences. The single non-course unparsed cell is FSC Final F125, a stray backtick. Engineering sheet explicitly says its lab schedule will be provided separately. This is not a fully human-reviewed dataset; other campuses/terms are not covered.

The dependency-free JS domain layer exposes cohort options, recommended/confirmation/other exams, search, local-date calendar grouping, conflict detection, preparation gaps and validated manual entries. Ambiguous religious course registration, lab groups, missing eligibility, and unusual labels must be confirmed.

## Reproduce

Use Node 20+ and Python 3.9+ (standard library only).

```sh
npm test
python scripts/import/islamabad.py "/path/to/official.xlsx" --out src/data/islamabad-fall-2026.json
FULL_DATASET=1 npm test
```

The original workbook and generated full review-pending dataset are not checked in to this public branch. The eight source-derived BCS 2025 J occurrences are checked in as a regression fixture. The full draft dataset is generated locally from the exact workbook and should be published only after a separate eligibility review. SHA-256 of generated JSON in this run: 813f3febf6658dffdc6db24bde3913a79ba324df3bbd8d47e4768f5a6e8b90b3.

## Verification

Local Node 22: 10/10 tests with the fixture; 10/10 with full imported dataset. Tests cover count/ID integrity, BCS-3J six recommended plus two confirmation slots, explicit Friday/Quran timing, empty days and year boundary, invalid date/time, overlap, free days, search, group filtering and manual validation. Tests do not prove every cohort mapping or title is correct. The adapter is intentionally specific to this workbook format, not a universal spreadsheet parser. No website UI or wallpaper renderer yet.

## Next

Use the domain contract to implement the adaptive scene renderer with a reference theme. Before publishing all schedule recommendations, manually resolve the flagged source records and review representative unflagged cohorts, add correction overlays keyed by stable IDs, and obtain any separately released engineering lab schedule.
