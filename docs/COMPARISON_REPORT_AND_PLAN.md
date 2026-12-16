# Comparison report and redesign plan (for approval; nothing here is implemented yet)

2026-12-16. Builds on `docs/MASTER_PLAN_AUDIT.md` (audit of this repository, link check, sitemap). **Decision already made by the owner: keep the current cream / ink / signal-red theme.** Navy may appear only as a small secondary ink, if at all.

Reference studied: https://nikeshlagun.com.np/ (rendered in a browser; section structure read from the live DOM). It is a **design and engagement** reference only: no text, covers, numbers, branding or layouts are copied.

## 1. How the reference site engages visitors (principles, not features)
| Section (DOM id) | What it does | Principle |
|---|---|---|
| Hero | One promise ("Stop waiting to feel ready"), one proof line (two sourced numbers), two actions, the books as visual proof | One sentence says what you get and for whom |
| `start` "Where do you get stuck?" | Three self-selected paths, each ends in **one small first step** | Visitors choose their own journey; no menu hunting |
| `try` | A 15-second hands-on activity on the page | Experience before reading |
| `books` | Covers, free access, preview | Free value first |
| `news` | A working newsletter form (posts to Substack) with one clear promise ("every Sunday") | A reason to return, and a real mechanism |
| `lab` | Research map: how the ideas connect | Understand the whole direction in a minute |
| `reviews` | Reader feedback | Social proof |
| Stats | Four numbers, each marked "Source: …", "tap to see where it comes from" | Every figure is verifiable |

## 2. Comparison
**What the reference does better:** a single clear promise; self-selected journeys; an immediate interactive moment; a visible, working subscription; sourced numbers; a personal voice ("Hi, I'm Nikesh"); free-first offers.

**What this site already does better:** academic depth (78 publications in a searchable library with BibTeX, 11 patents, 4 funded projects); a real research lab with six workbenches and three case studies; **Learn.AI** (courses, quizzes, labs, progress, review); free books with a full page-turn reader; bilingual EN/zh-CN; mobile bottom navigation; verified SEO structure.

**Engagement features missing here:** visitor onboarding by intent; a 2-minute hands-on moment on the homepage; research vision map; personal "why I work on this" story; working newsletter; research-question suggestions and a challenge; sourced headline numbers; testimonials (only with permission); articles with a plain-language level and a technical level.

## 3. Proposed homepage (cream/ink/red, existing fonts, existing components)
1. **Hero** — headline *Building AI That Researchers and Healthcare Can Trust.* + one supporting line; photo; verified identity line (position, institution, ORCID / Scholar / GitHub); three actions: **Explore Research · Try AI Experiments · Start Learning**.
2. **Proof strip** — 3–4 numbers, each with a visible source and date (publications from `data/publications.json`, patents, funded projects). No visitor counts unless a real source exists.
3. **What brings you here today?** — four cards (Learn AI · Explore research · Build something · Collaborate). Selecting one opens a small panel with 3–4 existing destinations and a single recommended first step. Static, no tracking, works without JavaScript as plain links.
4. **Experience AI research in 2 minutes** — the existing Lab workbench **Federated AI** ("how distribution shift and label poisoning affect federated training in a small model"), embedded with three guided steps, a result chart and a plain explanation. Labelled "synthetic demonstration, not a validated or clinical system". Needs a check that it runs standalone before I commit to it.
5. **Research vision map** — five connected nodes (Medical & healthcare AI · Federated & privacy-preserving learning · Agentic AI · Scientific research automation · Evidence-based & reproducible AI) as accessible SVG; each node lists related projects, papers, demo, code from `data/projects.json`.
6. **Flagship projects (3–6)** — problem · why it matters · contribution · method · visual · demo · paper · code. Visual stories, not text blocks.
7. **Why I work on these problems** — short first-person section; *you write it* (or I draft questions and you answer); photo, optional short video.
8. **Learn.AI pathways** — AI Foundations · ML & Deep Learning · LLMs & Agents · Medical AI · Research Methodology, each mapped to **existing** Learn.AI courses (no duplicates).
9. **Research Insights** — 3 latest, each with "Understand it" and "Explore the science" levels.
10. **The AI Research Notebook** — newsletter (tagline: *One research idea. One experiment. One practical insight.*), exact promise and frequency, working form, RSS alternative.
11. **Participate** — suggest a research question, monthly challenge, project showcase (via GitHub Discussions/Issues), optional one-question feedback.
12. **Collaborate** + footer (research, learning, publications, contact); wellness links move to a separate "Personal" area.

Navigation: Home · Research · Learn.AI · Insights · About · Collaborate (Books under About; Publications under Research; Research contains Lab, Projects, Publications, Demonstrations, Vision).

## 4. Implementation plan (one phase at a time, each with tests and a report)
| Phase | Deliverable | Depends on you |
|---|---|---|
| 2 | Wireframe approval; refine tokens (same theme) | approve section 3 |
| 3 | New homepage shell + "What brings you here" | headline choice; flagship list |
| 4 | 2-minute Federated AI experience | confirm demo is the right one |
| 5 | Research vision map + `data/projects.json` + project cards | project facts (problem, contribution, links) |
| 6 | Insights (static Markdown → HTML + RSS) + Notebook newsletter | newsletter platform account; first articles |
| 7 | Learn.AI pathways page (Learn.AI itself untouched unless you approve changes in that repo) | course-to-pathway mapping |
| 8 | Participation (Discussions, challenge page, showcase) | enable GitHub Discussions; first challenge text |
| 9 | SEO, performance, accessibility, privacy-friendly analytics | allow Lighthouse/axe install; analytics choice |
| 10 | Cross-browser tests, deployment, docs | Firefox/WebKit install |

## 5. Rules I will follow
No invented testimonials, visitor numbers, citations or results; every number sourced; newsletter and suggestion forms must submit to a real service before they appear; simulations are labelled as such; all existing URLs, tools, courses, publications and Chinese pages are kept; GitHub Pages only; no analytics without your choice.

## 6. Decisions requested
1. Headline: **Building AI That Researchers and Healthcare Can Trust.** (this prompt) vs *Building Trustworthy AI for Healthcare and Scientific Research.* (previous prompt) vs keep the current hero.
2. Approve the homepage structure in section 3, or tell me what to remove or reorder.
3. Newsletter platform: Substack (free, works as a plain form like the reference), Buttondown, or another; do you already have an account?
4. Flagship projects: confirm 3–6 from ResearchLedger, AutoResearch, blockchain-federated CT, federated learning for healthcare, Beihang Referee, AutoLabel.
5. May I install Lighthouse and axe-core (dev tools only) in Phase 9?
