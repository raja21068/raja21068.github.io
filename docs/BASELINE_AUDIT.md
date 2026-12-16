# BASELINE AUDIT — https://raja21068.github.io/

Audit date: 2026-12-16. Method: source inspection of this repository (branch `main`, single commit `28fb908`),
plus real Chromium renderings (Playwright) of the live primary site, the previous site and the external reference site.
Before-screenshots: `docs/screenshots/before_*.png`. Rollback tag: `pre-redesign-2026-12-16`.

## 1. What exists

| Item | Finding (verified) |
|---|---|
| Stack | Hand-written static HTML, no build step, no framework; GitHub Pages (`.nojekyll`). Font Awesome self-hosted; Google Fonts (DM Sans, EB Garamond, Playfair Display) loaded from fonts.googleapis.com. |
| Pages (tracked) | 27 HTML files: 8 EN + 8 zh-CN main pages, 7 publication-list pages, Research Lab (+3 case studies). Untracked/ignored local backups (`index-classic`, `index-onepage`, …) are not published. |
| CSS | **Three unrelated header/CSS systems**: `refined.css` (home, about, research, teaching, collaborate, contact, news, talks and cn-*); `site-theme.css` (7 publication pages, different top bar, 9-link pill row); `Research_Lab/legacy.css + design.css` (Lab, in-page anchor nav). Case studies have inline CSS only. |
| JS | Inline scripts per page (mega-menu, count-up, reveal); `Research_Lab/app.js` (35 KB) drives the lab demos. No shared component or data file. |
| Data | Publications are hard-coded HTML (78 records: 47 journal, 5 other, 19 conference, 1 chapter, 6 preprints). No structured data file. `research-portfolio.csv` exists at root. |
| Assets | `images/` 76 MB (six MP4s), `Published Papers/` 105 MB of PDFs; `.git` 172 MB. WebP versions of most photos exist next to JPGs. |
| Security | No keys/tokens found in HTML/JS. All `target="_blank"` links carry `rel="noopener"`. Only third-party origin: Google Fonts. No analytics. |

## 2. Verified defects (before any change)

1. **Canonical/sitemap point at the previous site.** All 7 publication pages had `rel="canonical"` to `https://raja21068.github.io/raja/…`; their JSON-LD `url`, the 3 case studies and the Lab (canonical, `og:url`, `og:image`) did too. `sitemap.xml` listed 13 URLs, **all** under `/raja/` and none of the primary site's pages.
2. **No canonical at all** on the 16 main pages (home, about, research, …, cn-*); no `og:url`.
3. `og:image` / `twitter:image` were relative (`brand-banner.jpg`) — invalid for crawlers/social cards.
4. Identical `<meta description>` on 7 EN main pages; 8 zh pages used one shared description.
5. `hreflang` was one-directional and relative (`cn.html`); zh pages pointed back with a relative `index.html`; no self-reference, no `x-default`.
6. No `robots.txt` (live: 404), no custom `404.html`.
7. Person JSON-LD lacked `@id`, `url`, `image`; no `ProfilePage`/`WebSite`/`BreadcrumbList`.
8. Navigation is inconsistent across sections (3 header systems). On a 390 px phone the publication pages show a clipped pill row ("Confere…") with no way to see the rest without horizontal scrolling inside the bar.
9. Mobile menu on main pages is a hamburger opening a long mega-menu; no persistent access to Research / Papers / Lab.
10. Content inconsistency: hero says "70+ papers", publications page lists 78 records (counts not centralised).
11. Overflow: at 320 px `cn.html` and `cn-research.html` overflowed horizontally by 4 px (decorative hero SVG + CJK text in `.row-card`).
12. `site-theme.css` uses a render-blocking `@import` for Google Fonts; one `<img>` on home lacks `loading`, two lack explicit width/height.

## 3. What is already good (keep)

- Editorial identity (cream/ink/signal-red, Playfair + EB Garamond + DM Sans) is distinctive and suitable — no new identity introduced.
- Hero is concise; skip-link present; images have alt text; semantic landmarks on main pages.
- Research Lab with case studies, EN+zh coverage of main pages, publication counts and filters.

## 4. Features: preserve / refine / reorganise / replace

| Preserve | Refine | Reorganise | Replace |
|---|---|---|---|
| All publication records, Lab demos, EN/zh pages, CV PDFs | SEO metadata, mobile navigation, 320 px layout | Publications navigation on mobile (moved into More sheet) | Nothing removed in this pass |

## 5. Not independently verified in this baseline (see QUALITY_GATE_REPORT.md)

Lighthouse, axe-core, Firefox/WebKit, real-device testing, field metrics. These tools were not available in the environment and installing them was not authorised; no numbers are claimed.
