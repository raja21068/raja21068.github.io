# Quality gates and evaluation — status after this pass (2026-12-16)

Honest summary: the **technical-SEO and mobile-navigation** work is implemented and tested. The full 15-phase programme in the brief (publication library rebuild, Lab re-documentation, new homepage IA, design-system extraction, dark theme, PWA, independent reviewers, Lighthouse/axe) is **not** complete. No weighted score is given because most categories lack measurements; inventing one would break the "no fabricated results" rule.

| Gate | Status | Evidence / gap |
|---|---|---|
| 1 Content integrity | **Passed for this pass** | Only `<head>` metadata and appended assets changed (diff of removed lines = meta/link/JSON-LD only); 78 publication records untouched; no pages deleted; previous `/raja/` site untouched. Record accuracy vs publishers **not** re-verified; external profile/DOI links **not** link-checked. |
| 2 Visual design | Not assessed | Existing identity preserved; no design-system document or token refactor yet; three CSS systems remain. |
| 3 Mobile usability | **Partly passed** | No overflow 320–1920 px on 12 key pages; nav works and is keyboard/Back safe (automated). Hero height and publication search sheet open. No human testing. |
| 4 Scientific functionality | **Not verified** | Lab not modified; only load/overflow checked. Publication search/filters unchanged and untested here. |
| 5 SEO | **Passed (static)** | See SEO_REPORT.md. Not validated by Google tools; live behaviour after deploy unconfirmed. |
| 6 Performance & accessibility | **Not passed — no measurements** | Lighthouse/axe not run. Manual items done: skip link exists, sheet focus trap, 44 px targets, reduced-motion CSS. |
| 7 Regression & deployment | Partly | `tests/site_checks.py` repeatable; rollback tag + guide exist; no CI. |

## Rubric for the weighted evaluation (to be scored once measurements exist)
0–10 per category; weights: mobile 20, visual 15, nav/IA 10, credibility 10, Lab 10, performance 10, accessibility 10, SEO 10, maintainability 5. Objective inputs: Lighthouse medians of ≥5 runs, axe violations, test pass-rates, overflow matrix; subjective inputs are labelled as such.

## Independent review
Not performed. Reviewer A–F assessments require either separate agents or a sequential self-review; neither was run, so none is claimed.

## Recommended next phases
1. Install/authorise Lighthouse + axe-core and record baselines vs this branch. 2. Move publications to `data/publications.json` and generate static HTML + search/filter sheet + BibTeX + ScholarlyArticle. 3. Extract shared header/footer and design tokens (one CSS system). 4. Central `data/metrics.json` (fix "70+" vs 78). 5. Compact mobile hero. 6. Lab per-tool status labels and limitations (needs your confirmation of each status).
