# Content audit — publications (2026-12-16)

Source of truth remains the HTML pages; `data/publications.json` is generated from `publications.html` by `tools/build_pubs.py` (verbatim fields, DOI taken only from `doi.org` links). Nothing was edited, merged or removed.

| Check | Result |
|---|---|
| Records | 78 = 47 journal + 19 conference + 6 preprints + 5 other + 1 book chapter (matches the page badges) |
| Duplicate titles | none |
| Links | 78/78 have a URL; 52 are DOIs; link targets **not** requested over the network |
| ScholarlyArticle JSON-LD | 78 entries in `publications.html` (ItemList) |

## Questions for you (not changed)
1. **"Modelling Choice Selection System of a Public Sector General University in Pakistan" (2016)** — your name does not appear in the author list (authors R. K. Tharwani, H. N. Nizamani, …; author order "Not specified"). Is "R. K." you, or should it be removed from the list?
2. **"Optimizing a Deep Learning Model…" (2018)** — publisher link is `http://` (ijmo.org); no https version checked.
3. **2027 record** — "ANN-guided … SPEEK/MXene …" is listed with year 2027 ("CV lists 2027"); DOI suggests 2026 (`bej.2026.110407`). Confirm the year.
4. Hero says "70+ papers" while the library lists 78 records — pick one definition (e.g. "78 records incl. 6 preprints").
5. BibTeX is generated from the displayed fields: `journal`/`booktitle` = text before the first comma of the source line, the full source line goes into `note`. Volume/pages are therefore not separate BibTeX fields; check key entries before citing.
