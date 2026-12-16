# Master plan: audit, sitemap, wireframe, plan (for approval — nothing in this document is implemented yet)

Date: 2026-12-16. Basis: the repository (branch `main`, d2559f6), the live site, and an HTTP check of all 132 external links on the 22 English pages. Earlier work already shipped and is **kept**: SEO/canonical/sitemap fixes, mobile bottom navigation, the searchable publication library with BibTeX, the Books section with the full-book reader.

## 1. Audit

### Works well (keep)
- Editorial identity (cream / ink / signal red; Playfair + EB Garamond + DM Sans) is distinctive and already shipped; the owner objected earlier to any visible theme change.
- Research Lab is already strong and is the best candidate for the "Playground": workbenches for Beihang Referee, VisGen, AutoLabel, Federated AI, AutoResearch, Brain Dynamics; three case studies; embedded videos.
- Learn.AI (`/learn.ai/`, separate repository) is a hash-routed single-page app with course pages, Practice (quizzes + coding labs), Visualize, Videos, Textbooks, **My learning** and **Review**: progress tracking already exists. Counts shown on this site (16 courses, 211 lessons, 194 labs) could not be verified from outside because they live in JavaScript data.
- 78 publications in a searchable, filterable, BibTeX-ready library (`data/publications.json`); 8 EN/zh-CN page pairs; 28 pages pass automated checks.

### Needs improvement
| Area | Finding (verified) |
|---|---|
| Homepage | Hero says "Research, done better with AI as the assistant"; no project cards with problem/contribution/tech; no interactive demo on the page; no learning pathways; no insights/blog; no community or newsletter. |
| Navigation | 5 mega-menus (Research, Publications, Teaching, About, Books) + Contact + language + CV = crowded. Three header systems remain (home pages, publication pages, Research Lab). |
| Duplicates/confusing | "Research" page and "Research Lab" overlap (eight prototypes vs lab case studies); News page mixes news and a publication list; Learn.AI, "Academic Research Skills" and "Class Video Library" all sit under Teaching; footer "Health & Wellbeing" (workout, yoga, skincare, music) sits beside research links. |
| Links | Real defects: `github.com/raja21068/-Wire-Free-Robotic-Lawn-Mowers-` returns 404 (research.html); `sujo-old.usindh.edu.pk/…/2741` returns 404 (the 2016 paper whose author list does not include you); `jit.ndhu.edu.tw/article/view/2231` and `floc-conference.org/…/T9Q2` did not respond. About 40 IEEE / ACM / ScienceDirect / OUP / Google Patents links answered 202/403/503 because those sites block scripts: they need a manual spot check, not a fix. |
| Mobile | Solved for navigation; the hero is still tall; publication filters stack as four full-width selects. |
| Performance | Not measured (no Lighthouse available). Known: Google Fonts from a third party, `images/` 76 MB incl. six MP4s, 105 MB of PDFs in the repo. |
| SEO | Done at page level. Open: Learn.AI courses are hash routes (not indexable); no per-project pages; no `Person` ↔ `ScholarlyArticle` linking beyond the publication list; no RSS. |
| Data | "70+ papers" (home) vs 78 records; year 2027 on one record; one record without your name in the author list (questions in `docs/CONTENT_AUDIT.md`). |

### Preserve unchanged
All publications and URLs, Research Lab apps and case studies, Learn.AI and its repository, books and PDFs, Chinese pages, CV downloads, `/health/`, `/music/`, `/workout/`, `/yoga/`, `/skin/` (moved out of research navigation only, not deleted).

## 2. Proposed sitemap
```
Home  (/)
Research  (/research.html)  →  Research Explorer (searchable projects, filters)
   ├─ Research Lab / Playground  (/Research_Lab/)  — existing workbenches + case studies
   ├─ Projects (one page per flagship project, new)
   ├─ Publications (/publications.html, existing library)
   └─ Open Research (code, datasets, challenge)
Learn.AI  (/learn.ai/, existing app)  + pathways page on this site
Insights  (/insights/)  — articles, tutorials, videos, RSS, "The AI Research Brief"
About  (/about.html)  — bio, CV, talks, books, teaching, patents
Collaborate  (/collaborate.html)  — pathways + contact + community links
(Footer / separate "Personal" area: Health & Wellbeing, Music, Books for life)
```
Books stay as a section under About (menu keeps its two pages). Chinese pages stay and are updated page by page after the English version is approved.

## 3. Homepage wireframe (desktop; mobile stacks, bottom bar stays)
```
[Logo]  Home  Research  Learn.AI  Insights  About  Collaborate        [中文] [CV]
------------------------------------------------------------------------------
HERO     Building trustworthy AI for healthcare and scientific research.
         (1-line description)   [Explore Research] [Start Learning] [Collaborate]
         photo + 2-line verified identity (position, institution, ORCID/Scholar/GitHub)
------------------------------------------------------------------------------
RESEARCH AREAS (5 compact items, one line each, linked to Research Explorer filters)
------------------------------------------------------------------------------
FLAGSHIP PROJECTS (3–6)  image | problem | contribution | tech | [Demo] [Paper] [Code]
------------------------------------------------------------------------------
TRY IT: one live demonstration from the Research Lab (no sign-up)
------------------------------------------------------------------------------
LEARN.AI  4 pathways -> real courses (counts verified before display)
------------------------------------------------------------------------------
SELECTED PUBLICATIONS (6)  title | authors | venue year | DOI | summary | project/code
------------------------------------------------------------------------------
INSIGHTS (3 latest)        |  COMMUNITY (GitHub Discussions, challenge)
------------------------------------------------------------------------------
COLLABORATE (5 audiences, one inquiry path)   |  THE AI RESEARCH BRIEF (signup)
------------------------------------------------------------------------------
FOOTER (research, learning, publications, contact)
```

## 4. Design system direction
Keep the shipped tokens (cream / ink / signal red, same typography). Adding a deep navy as a *secondary* ink for headings and dark bands, plus one accent, is possible without changing the page background. The prompt's "dark navy primary" would be a visible theme change — **decision needed (Q1)**.

## 5. Feasibility notes (GitHub Pages, no backend, no cost)
| Feature | Approach | Cost / limit |
|---|---|---|
| Research Explorer | static `data/projects.json` + client-side filters (same pattern as publications) | none; I need the project facts from you |
| Playground | link/embed existing Lab workbenches; one featured demo on the home page | none |
| Learning pathways & progress | pathways page here pointing to existing Learn.AI courses; progress, quizzes, labs already in Learn.AI | any new Learn.AI feature is a change in that other repository |
| Insights / blog | static articles generated from Markdown by a small script; `feed.xml` (RSS) | you must write the articles (I will not invent content) |
| Newsletter | needs a third-party service (e.g. Buttondown, Substack, Mailchimp). A form on a static site posts to them | free tiers exist; needs your account and a privacy note |
| Community / challenge | GitHub Discussions and Issues for submissions; challenge page is static text | needs Discussions enabled; no verified participants or counts will be shown until they exist |
| Contact form | `mailto:` as today, or a form service (Formspree etc.) | form service = third party + spam handling |

## 6. Phases (each ends with summary, files changed, tests, open issues)
1. Audit and plan (this document). 2. Design tokens + homepage. 3. Navigation + page architecture. 4. Research Explorer + featured demo. 5. Learn.AI pathways. 6. Insights + community + newsletter. 7. SEO, performance, accessibility, cross-browser tests (needs Lighthouse/axe approval). 8. Deployment and docs.

## 7. Decisions needed before any structural change
1. **Visual identity:** keep cream/ink/red (recommended), or switch to navy as the primary colour?
2. **Headline:** keep the current hero, or use "Building Trustworthy AI for Healthcare and Scientific Research."?
3. **Navigation:** approve Home · Research · Learn.AI · Insights · About · Collaborate (Books move under About; Publications under Research).
4. **Flagship projects (3–6):** which? Candidates from the existing portfolio: ResearchLedger, AutoResearch, blockchain-federated CT analysis, Federated learning for healthcare, Beihang Referee, AI medical image annotation (AutoLabel).
5. **Content you must supply:** the first Insights articles, the first monthly challenge, newsletter service choice, whether to enable GitHub Discussions.
6. **Tools:** may I install Lighthouse and axe-core (npm, dev-only) to measure performance and accessibility?
7. **Broken links:** fix the lawn-mower repository link and the usindh.edu.pk link (need the correct URLs or removal).
