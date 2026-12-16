# Test report

Run: `python tests/site_checks.py [--shots DIR]` (serves the repo locally, Playwright + Chromium). Last run: **0 failures, 27 pages**.

| Check | Scope | Result |
|---|---|---|
| Canonical = own URL, one per page | 27 pages | pass |
| og:url / og:image / twitter:image present, absolute | 27 | pass |
| Unique `<title>` and meta description | 27 | pass |
| hreflang reciprocal, absolute, target `lang` correct | 8 EN/zh pairs | pass |
| Sitemap URLs map to files, no `/raja/`, none missing, robots.txt sitemap line, 404 present | — | pass |
| Internal `href`/`src` targets exist | all tracked pages | pass (0 broken) |
| No horizontal overflow, widths 320 360 375 390 412 430 480 768 1024 1440 1920 | 12 pages × 11 widths | pass after 2 fixes (initial: cn.html and cn-research.html overflowed 4 px at 320) |
| Bottom bar present ≤820, absent ≥1024 | same matrix | pass |
| Touch targets ≥ 44 px, More sheet open/close via Esc, backdrop, Back; focus trap; aria-expanded | iPhone-size emulation | pass |
| Language switch keeps page context (research→cn-research, cn-teaching→teaching) | 2 cases | pass |
| Active tab on Home/Research/Papers/Lab/More; page bottom not hidden by bar | — | pass |
| Local request failures | matrix | none |

Failures found and fixed during testing: 4 px overflow (above). Initial pre-change findings are in BASELINE_AUDIT.md.

## Not run (tools unavailable; installing not authorised)
Lighthouse, axe-core, HTML validator, external link checker (DOI/publisher/profile URLs), Rich Results validation, Firefox and WebKit (only Chromium is installed), real devices, screen-reader testing, field Core Web Vitals. The Research Lab demos were **not** functionally re-tested beyond "page loads, no overflow, no local request failure"; no Lab code was changed. No performance numbers are claimed.
