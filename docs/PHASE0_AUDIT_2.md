# Platform 2.0 — Phase 0 audit (read-only; 16 Dec 2026)

Method: `tools/audit_phase0.py` (static parse of all 32 root HTML pages, local-link check, 390 px overflow check, console errors in Chromium) plus manual reading of patents, research, about and the CV PDF. Raw data: `docs/audit_phase0.json`. No site content was changed by the audit. Earlier reports (`MASTER_PLAN_AUDIT.md`, `CONTENT_AUDIT.md`, `SEO_REPORT.md`, `MOBILE_UX_REPORT.md`) still hold; this one records what changed since and what the new brief adds.

## 1. Inventory
32 root pages (EN 18 + CN 9 + 404 + 4 legacy variants), Research_Lab (SPA + 3 case studies), `learn.ai/`, `claude-chatgpt-academic-research-skills/`, 78-record publication library, 3 books with 322-page reader. Not in this repository (not inspected): the contents of `learn.ai/` and `/raja/` beyond their links.

## 2. Automated results
| Check | Result |
|---|---|
| Broken local links | 5, all in `404.html` and all root-absolute (`/research.html` etc.). They work on the live site; false positives |
| Console errors (390 px, 32 pages) | 0 real. `books.html` showed one Google Fonts connection drop; transient |
| Horizontal overflow at 390 px | none |
| Orphan pages (no inbound link) | 404, index-classic, index-onepage, cn-classic, cn-onepage (intended legacy variants) |
| Canonical / Open Graph | present on all content pages |
| H1 count | exactly 1 on every page |
| Images without alt | 0 |
| JSON-LD | present on every page except 404 |
| Meta description length | `index.html` 204 chars (trimmed in search results); `index-classic` 326; `patents` 54 |
| External links | 166 distinct; **not** re-checked in this pass |

## 3. Factual consistency (Part 3): findings
**P0 — need your decision; I have not changed any of these**
1. **CV vs site headline numbers disagree.** CV (`images/CV.pdf`, dated Oct 2026): 3,900+ citations, **72** publications in the header but **78** in the body, **15 patent filings**, **7 funded projects**. Site: 4,101 citations (Google Scholar, 16 Dec 2026), 78 publications, **7 granted patents**, **4 funded projects**. The CV is internally inconsistent (72 vs 78).
2. **Start of the Beihang appointment:** CV says 2025–present, "Postdoctoral Fellow"; About says Jan 2026–present, "Postdoctoral Researcher". One of them is wrong.
3. **About timeline overlap:** "Jul 2021 – Present Associate Researcher / Teaching Fellow" while its own text says the post ran 2021–2025 and the lab continues from 2026. Confirm how the present role at Yangtze Delta Region Institute should read.
4. **Funded projects show no role.** The brief requires PI / co-investigator / participant. `research.html` and the CV list project numbers and funding only. I cannot infer roles; please supply them (4 projects).
5. **Patents:** the site and CV disagree in kind (7 granted vs 15 "filings"). The patents page itself is careful (7 granted, 2 published applications, 2 UK design records kept separate). The CV needs the same split.

**P1**
6. CV prints a personal phone number and a `@uestc.edu.cn` email while the site uses a contact page. Decide whether the public PDF should carry them.
7. CV links `raja21068.github.io/raja` (legacy site) as the portfolio.
8. Citation figures per paper in the CV ("500+", "140+", "150+") have no retrieval date.
9. The 4,101 / h-index 31 figures were typed from your Scholar screenshot; they carry source and date on the page but are not machine-verifiable (Scholar blocks automated access).

## 4. Brief vs current state (what already exists)
| Brief item | State |
|---|---|
| Hero, visitor journeys, 2-minute federated experience | Done and live. Journeys redesigned today |
| Research vision map | Done (three direction cards, 8 topics; agent memory labelled emerging, no published results) |
| Flagship projects | 2 cards. Today I replaced a duplicate federated card with AutoResearch (numbers from the case study); uncommitted |
| Research Lab, ResearchLedger, AutoResearch, CT case studies | Exist. Not yet improved per Part 6 (architecture diagrams, quick-start, validation-status wording) |
| Publications: filters, DOI, BibTeX, citation copy | Done (78 records, year/type/sort/query). **Missing:** topic filter, first-author highlight, project-to-paper links |
| Learning pathways, Academic Research Skills | Pathways page live (4 routes). Brief wants 8 tracks incl. Agentic AI, Memory, Research Automation: no such Learn.AI courses are visible to me, so not built |
| Agentic AI Research Lab, challenge, notebook | Page live. Notebook and challenge marked not launched/proposed; no fake forms |
| GitHub Discussions | **Not verified.** I will not link until you enable it |
| Research Insights editorial section (5 items) | Not built; needs your content |
| "Why I work on these problems" | Not built; needs your words |
| Chinese site parity | Gap: CN homepage lacks learning pathways, Agentic Lab, new vision map, redesigned journeys |
| Legacy /raja migration notice | Not done; the legacy site lives outside this repo |
| Lighthouse (live, 16 Dec) | Perf 93–96, A11y 96–99, BP 100, SEO 100. Known: footer heading order, publication year-label contrast |

## 5. Proposed order (each phase ends with tests; nothing deployed without your OK)
1. **Phase 1 — corrections:** needs your answers to items 1–5 above. Then fix About/CV/site together and rebuild the CV from verified facts.
2. **Phase 2/3 leftovers:** footer heading order, publication contrast, index meta description length.
3. **Phase 4:** AutoResearch and ResearchLedger case-study upgrades (diagram + status labels) using only paper facts.
4. **Phase 5:** publication topic filter and project↔paper links (needs a topic tag per record; I can propose tags for your review).
5. **Phase 8:** Chinese homepage sync (natural translation; I will flag wording for your review).
6. **Phase 7:** only after you choose a newsletter service and decide on Discussions.
