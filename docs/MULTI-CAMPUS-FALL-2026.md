# Fall 2026 multi-campus schedules

- Islamabad: existing 349-record dataset and batch/section workflow unchanged. Existing saved source key remains `campus`.
- Lahore: 282 records (114 morning, 168 afternoon); 17 explicit Friday afternoon overrides (14:30–17:30). Select registered courses manually, retaining split lab sittings and program labels.
- Chiniot-Faisalabad: 186 records (91 morning, 95 afternoon), all 19 daily paper totals matched; exact degree/semester filtering. Overlapping offered papers require explicit registration confirmation and are not preselected. Source student counts are preserved individually; printed slot headcounts sometimes differ from the sum of the listed rows.

The source PDF files are not published. Each new record retains a page reference and original text. No batch/section information is inferred where it is absent. Dates, course codes and slots were cross-checked against independently extracted positioned PDF words: all 468 new occurrences matched.

Use `npm test` for the existing and new regression suites. The new tests cover data integrity, split lab sittings, mode-specific selection, persistence, and overlapping Faisalabad sittings. Browser end-to-end verification and full Node test execution require a repository checkout or CI runner.
