# Mobile UX report

## Implemented
Persistent bottom bar `Home | Research | Papers | Lab | More` (≤820 px) on all 27 pages, built by `assets/site-nav.{css,js}` (no dependencies, resolved relative to the script so it works at any folder depth).
- **More** opens an accessible bottom sheet (`role=dialog`, `aria-modal`, focus moved in and trapped, Esc / backdrop / close button, browser Back closes it without leaving the page, focus restored). Contents: About, Teaching, Collaborate, Talks & awards, News, Contact; all seven publication lists (English pages); language switch; Download CV (EN `images/CV.pdf`, zh `images/CN-CV.pdf`).
- Active tab marked with `aria-current="page"` (More highlights on its own pages); icons plus visible labels; items ≥ 44×44 px; `env(safe-area-inset-bottom)` and `viewport-fit=cover`; body bottom padding so content is never covered; back-to-top button lifted above the bar.
- Hamburger and the 9-link publication pill row are hidden when the bar is present (the Lab keeps its in-page anchor menu, since the bar does not cover anchors).
- Chinese pages get Chinese labels; the language switch maps to the equivalent page (research ↔ cn-research…) and falls back to the zh/EN home where no translation exists (Lab, publications).
- Layout fixes at 320 px: hero network SVG clipped; `.row-card` grid shrinks with CJK text.

## Decision
Bottom bar kept as the primary mobile pattern (user's preferred direction; reference site uses the same pattern). Hamburger-only (A) needs 3 taps and hides Papers/Lab; floating (D) covers content and was not built. This is a design judgement plus automated interaction checks, not a measured human study.

## Open
- Hero still tall on a phone (announcement + brand + H1 + 4 links before the photo); compaction is recommended but not done.
- Publication library (done 2026-12-16, see CONTENT_AUDIT.md): topic chips (keyword matches, shown with counts), shareable URL state (`?q=&year=&type=&sort=`), Reset, 44 px **Copy BibTeX** button per record on all 6 list pages. Still open: a dedicated filter bottom sheet (filters stack as full-width selects on phones) and expandable long author lists. Research-area filter is keyword-based, not curated tags.
- Dark theme and theme switch not implemented.
