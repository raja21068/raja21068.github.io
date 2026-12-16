# Comparative analysis (desktop and mobile, rendered 2026-12-16, Chromium)

Screenshots: `docs/screenshots/before_{primary,previous,reference}_*`. Reference site belongs to a different person with the same name (an AI engineer); it is used **only** as a design/navigation reference. Nothing of its content, name, branding or contact data is used.

| Aspect | Primary (raja21068.github.io) | Previous (/raja/) | Reference (rajeshkumar.ai) |
|---|---|---|---|
| Visual | Cream/ink/red editorial; distinctive, calm | Blue gradient hero, Tailwind template look, dense | Dark teal tech theme, large light-weight headline; single-page app |
| Credibility content | Short hero; no metrics on first screen | **Richer**: research-impact block, education, experience, projects on one page | Experience-led, no academic material |
| Desktop nav | Compact mega-menu (Research, Publications, Teaching, About, Contact, 中文, CV) | 9 flat links | 7 buttons (not links — SPA, weak SEO) |
| Mobile nav | Hamburger only (before); inconsistent per section | Hamburger (observed 390 px) | **Hybrid**: slim top bar + persistent bottom bar (Home / Experience / Education / Skills / More) |
| Mobile hero | 2-line announcement + brand bar + large H1: CTA below fold edge | n/a | Compact; first CTA visible, second partly cut by the bar |
| Strengths to adopt | — | Impact/metrics, education & experience summary | Persistent bottom bar, short labels, thumb reach |
| Weaknesses to avoid | 3 inconsistent headers; hidden Lab/Papers on mobile | Template look, gradients, no canonical care | Navigation items are buttons, not links, console errors on load (CSP blocks its own analytics beacon; service-worker registration fails) |

## Mobile navigation decision

Options A (hamburger), B (bottom bar), C (hybrid), D (floating). Prototyped B/C as the implemented hybrid: compact top brand bar + persistent bottom bar `Home | Research | Papers | Lab | More`, with More as an accessible bottom sheet. Option D was not built (no usability advantage identified; covers content).

Evidence is from automated task checks (see TEST_REPORT.md), not a human usability study: reaching any of Home / Research / Papers / Lab is **1 tap** from any page (previously, by inspection of the markup: hamburger → mega-menu trigger → link = 3 taps; Papers/Lab sub-pages had no persistent access). Reference site comparison: same 1-tap model, but its tabs are JS buttons with no URLs.
