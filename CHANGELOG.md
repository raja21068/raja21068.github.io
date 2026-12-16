# Changelog

## 2026-12-16 — branch `redesign/2026-12` (not merged)
### Added
- Mobile bottom navigation + More bottom sheet (`assets/site-nav.css`, `assets/site-nav.js`) on all pages.
- `robots.txt`, `404.html`, regenerated `sitemap.xml` (27 URLs).
- `tools/seo_fix.py`, `tools/inject_nav.py`, `tests/site_checks.py`; reports in `docs/`.
- Publication library: `data/publications.json` (78 records), `assets/pubs.{js,css}` (topic chips, URL state, reset, BibTeX copy), ScholarlyArticle ItemList JSON-LD, `tools/build_pubs.py`, `tests/pubs_checks.py`, `docs/CONTENT_AUDIT.md`.
- Books page: category layout, free PDFs, full-book page-turn viewer (`assets/bookviewer.js`, `tools/render_book_pages.py`, 768 page images, `tests/book_viewer_checks.py`).
### Changed
- Every `https://raja21068.github.io/raja/…` self-reference → root domain (canonicals, JSON-LD, og:url, sitemap).
- Unique descriptions/titles, absolute OG/Twitter images, reciprocal hreflang, Person/ProfilePage/WebSite/BreadcrumbList JSON-LD, favicon on publication pages, `viewport-fit=cover`.
- `refined.css`: clip decorative hero overflow; CJK-safe `.row-card` grid.
### Not changed
Page body content, publications, Lab code, previous `/raja/` site.
