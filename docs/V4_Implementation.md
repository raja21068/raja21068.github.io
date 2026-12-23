# V4 — Unified Academic Experience
From Research to Practice · Upgrade against the current GitHub repository

## Installation: overlay only
This ZIP contains only the revised source files and verification materials, NOT a complete repository. The baseline is GitHub main commit `343294d3fca7fc1a2b36c3a12a5879bc46b82cfb` (latest checked before starting this work). The latest footer-credit removal and existing redesigned resource pages were retained. Uploading the historical V3 ZIP wholesale would risk rolling back subsequent changes, so only the following planned files should be merged.

1. Back up the existing website or create a temporary review branch using `git switch -c v4-review`.
2. Extract the archive elsewhere and merge the files into the root of the current local repository, preserving directory paths. Do not delete unmatched files. Do not replace the Books/ or Published Papers/ folders; retain all existing media, downloads and application assets.
3. If main has changed from the base commit, compare the changes first and resolve conflicts rather than overwriting newer local work. The manifest contains baseline SHA-256 checksums from the fetched sources (line-ending conventions can differ on Windows).
4. Run `node tests/v4_search_smoke.js` and inspect `git diff`. Serve the local repository using `python -m http.server 8000` and review at desktop and phone widths. Check the main nav, menus, search, PDFs, live demonstrations and the major workflows.
5. Commit and deploy yourself only after approval. No GitHub repository changes or deployment were made by this work.

## Strategic and design decisions
- Retained the same cream/red/teal/gold theme, original images, established typography, identity, academic claims and all existing content. No new app framework or paid services.
- Hero: "Research, done better with AI as your assistant." Task-first paths: Learn, Research, Build, Evaluate, Write & share and Find opportunities. The original resource orbit remains, now following the task choices in reading order.
- Academic achievement strip, the same three substantive research examples, the two 3D explainers and optional route challenge remain. Project cards have specific evidence or learning activity links; related activities are not represented as research outcomes.
- Dedicated compact bridges among Learn AI, Research Workbench, writing workflow and research portfolio using existing tools. Added researcher/educator choices inside the existing optional academic-level chooser.
- Homepage opportunities section consolidates access to scholarship, funding and zero-budget research tools. The lecture book ring and three life books stay visible; existing five health links remain.
- "Books" is grouped under a "Resources" desktop menu, retaining its destinations and adding direct Resource Library/free-download access. Five primary dropdowns stay. Existing mobile More navigation remains, with a direct Research Workbench route; English enhanced menu is applied by existing shared JavaScript.
- Improved the two existing resource page titles, added site-search guidance and repaired their original back-to-top anchors. Their category filters, live search, sources and redesigned layouts remain.
- Global search: expanded 137 to 276 unique destination records, including 78 publication links and 19 lecture PDF titles extracted from current source, direct writing materials and existing resource directory entries. Eight categories plus All; search runs against a local JSON index, no paid API or collection of search text. Loading-race protection, keyboard selection, visible focus, close-and-restore focus, explicit category menu and more results. Publication titles/URLs reflect the current author-maintained record, not an independently verified publication census.
- Updated current sitemap dates, site metadata and search index; no new scientific claims or statistics.

## Changed production files (19)
- index.html
- student-hub/index.html
- fast-ai.html
- research-workbench.html
- write-a-paper.html
- research.html
- resource-library.html
- research-writing-materials.html
- Research_Lab/case-studies/autoresearch.html
- Research_Lab/case-studies/blockchain-federated-ct.html
- refined.css
- assets/home-v3.css
- assets/site-nav.js
- assets/search.js
- assets/search.css
- assets/search-index.json
- assets/updated.json
- sitemap.xml
- llms.txt

## Validation
- Compared ten revised HTML files against the current GitHub source: all 856 unique per-page original href occurrences preserved, no missing new local destinations, all original IDs, linked scripts, form counts and headers/footers retained, no newly duplicated IDs.
- Homepage has six task paths, three research cards, both 3D demos, 19 lecture covers, three life books and five wellbeing links.
- JavaScript syntax checks passed for changed JS assets and the inline scripts on the changed pages. A Node DOM simulation passed delayed-index typing, category filtering, result matching, no-results handling, modal focus restoration and cached reopening. This is a unit/simulation check, NOT a rendered browser test.
- Search data contains 276 distinct destinations with all 137 pre-existing entries and all 78 publication links from the current publication page; sitemap parses as XML.
- Remaining local link audit exceptions: the 19 original lecture PDFs were absent from the earlier uploaded local archive (original published URLs retained); one existing Research Lab hash route is handled by the app router, not a static anchor. Their actual live behavior has not been re-tested.
- No complete rendered desktop/mobile browser audit was possible because the local browser executable was unavailable. External link availability, download bytes, actual animations and all unmodified apps have not been fully exercised. Review them before deployment.
