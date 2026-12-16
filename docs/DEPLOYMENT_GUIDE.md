# Deployment and rollback

Work is on branch `redesign/2026-12`; `main` (production) is unchanged. Rollback reference: tag `pre-redesign-2026-12-16` (= `main` at `28fb908`).

## Preview locally
```
python -m http.server 8000      # from the repo root, then open http://localhost:8000/
python tests/site_checks.py     # regression suite (needs: pip install playwright; playwright install chromium)
python tools/seo_fix.py         # re-generates SEO head blocks, sitemap.xml, robots.txt (idempotent)
python tools/inject_nav.py      # re-adds mobile nav assets to any new page
```
A new page: add it to `EN`/`ZH` in `tools/seo_fix.py`, run both tools, run the tests.

## Deploy (needs your decision — nothing was pushed)
1. Review: `git diff main..redesign/2026-12 --stat`.
2. Merge to `main` and push (GitHub Pages publishes in ~1–2 min).
3. Verify: https://raja21068.github.io/sitemap.xml, /robots.txt, a non-existent URL shows the custom 404, view-source of `/` shows canonical `https://raja21068.github.io/`; submit the sitemap in Google Search Console and request re-indexing of `/` and `/publications.html`.

## Rollback
`git revert -m 1 <merge-commit>` and push, or (if nothing else landed) `git reset --hard pre-redesign-2026-12-16` on a branch and force-push only with your explicit approval.

## Previous site (`/raja/`)
Untouched. GitHub Pages cannot do server redirects; safe consolidation = (a) keep it online, (b) its `<link rel="canonical">` pointing to the matching root URL, (c) add a visible "moved" banner, (d) only later retire it. Not done without your authorisation.
