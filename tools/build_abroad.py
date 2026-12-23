"""Writes study-abroad.html: one path from "what can I apply for?" to the documents.
Header and footer come from fast-ai.html. Pictures: tools/render_art.py. Run: python tools/build_abroad.py"""
import jsonld
from build_hub import ROOT, SITE, chrome, e, write

TITLE = "Study abroad, step by step"
DESC = "A free path for students: your situation, universities and real cost, professor, CV and documents, with prompts for ChatGPT or Claude."
PROF = "https://github.com/raja21068/claude-chatgpt-academic-research-skills/raw/main/19-phd_apply_agnet_localy%20(2).zip"
ZIP = "assets/abroad/scholarship-agent-v4.zip"
CV = "https://github.com/raja21068/claude-chatgpt-academic-research-skills/raw/main/15-%20CV/career-ultimate-v7.zip"
TRUTH = " Use official pages and give me the link and date for every important fact. If you cannot search the web or check something, say so. Do not invent universities, awards, fees, deadlines or people. Write in plain, simple English."

# (id, only for research master's and PhD, tab, question, three things to do, prompt, links)
STEPS = [
 ("situation", False, "My situation", "What can I realistically apply for?",
  ("Fill in your application sheet below.", "Paste the prompt into ChatGPT or Claude.", "Answer its questions, then add what you learn to your sheet."),
  "Act as my free study-abroad coach. My application sheet is below. First correct my question, then tell me the questions I have not thought to ask. Ask me only for important missing information. Then say which countries and kinds of funding are realistic for my level, grades and money, which are not, and why.",
  ((ZIP, "", True),)),
 ("money", False, "Universities and money", "Where can I go, and what will it really cost?",
  ("Turn on web search or deep research.", "Ask about first-year and later-year money separately.", "Open every official link yourself before you believe it."),
  "Using my sheet below, find recognised universities and programmes I am eligible for, including lower-cost ones, and then scholarships and discounts for each. Say which entrance exams each one needs for my intake and their dates (in China, check whether the CSCA applies). Check first-year and later-year funding separately, and whether it is automatic or competitive. Show a table: university, total cost for the whole degree, money needed before arrival, award, conditions to keep it, official link, date checked. Count only confirmed money. Mark the rest as 'ask the university' and draft that email for me.",
  ((ZIP, "", True), ("student-hub/w/scholarship-advisor.html", "Scholarship finder in the Student Hub", False))),
 ("cv", False, "CV and letters", "How do I show what I can do?",
  ("Gather your real marks, projects and work.", "Make one CV for this programme.", "Remove anything you cannot prove or explain."),
  "Using my sheet below and the CV text I paste after it, make a clear one or two page academic CV for my chosen programme, then an outline for my motivation letter. Ask me for missing facts. Never add skills, results or experience I did not give you.",
  ((CV, "CV skill (ZIP)", True), ("student-hub/w/cv-reviewer.html", "CV reviewer", False))),
 ("professor", True, "Find a professor", "Who could supervise my research?",
  ("Read two recent papers by each person first.", "Check they still work there and take students.", "Write to a few, one at a time, each message different."),
  "Using my sheet below, help me find up to 8 possible research supervisors at the universities on my list. For each: official profile link, two recent real papers with links, why my background fits, and any official statement about taking students. Say whether a supervisor's acceptance letter is needed for admission or the scholarship, and by when. Leave out anyone you cannot verify. Do not write mass emails.",
  ((PROF, "Professor finder agent (ZIP)", True), ("student-hub/w/professor-email-coach.html", "Professor email coach", False))),
 ("documents", False, "Documents and dates", "What do I do this week?",
  ("List every document with who issues it.", "Count backwards from the earliest deadline.", "Ask early for anything that needs a translation or a stamp."),
  "Using my sheet below, list the exact documents for my chosen universities, scholarships and visa: who issues each one, translation or legalisation, validity, cost and time needed. Point out what takes months, such as legalisation or household income papers, and check deadlines for each university and region separately. Then make a timeline backwards from the deadlines, with what I must do this week first. Do not predict visa approval.",
  ((ZIP, "", True),)),
]

LEVELS = (("bachelor", "Bachelor"), ("masters", "Master's (taught)"), ("research", "Research master's or PhD"))
# (key, label, hint)
SHEET = (("nationality", "Country of passport, and where you studied", ""), ("marks", "Last qualification and marks", "e.g. high school, 72% out of 100"),
         ("subject", "Subject you want", ""), ("countries", "Countries you are thinking about", ""), ("intake", "When you want to start", "e.g. September 2027"),
         ("budget", "Money you can spend each year, and money you have now", ""), ("tests", "Language tests you have", "or: none yet"),
         ("notes", "What you found out, and open questions", ""))


# what the student gets back from each step
GET = {"situation": "Your realistic options", "money": "Universities and real costs", "cv": "Your CV draft",
       "professor": "Supervisors to contact", "documents": "Your document timeline"}


def card(n, pic, control, hint):
    return (f'<li><img src="assets/abroad/{pic}.webp" alt="" width="420" height="340" loading="lazy">'
            f'<span class="sa-num">{n}</span>{control}<small>{hint}</small></li>')


def step(n, s):
    sid, research, tab, question, todo, prompt, links = s
    agent, more = links[0][0], links[1:]
    ls = " ".join(f'<a href="{u}"' + (' download' if dl else '') + f'>{t}</a>' for u, t, dl in more)
    flow = (card(1, "agent", f'<a class="sa-agent" href="{agent}" download>Download agent</a>', "Upload it to ChatGPT or Claude.")
            + card(2, "prompt", '<button type="button" class="sa-copy">Copy prompt</button>', "Paste it there. Your sheet goes with it.")
            + card(3, "result", f'<b>{GET[sid]}</b>', "You get this back. Check the links."))
    return (f'<section class="sa-step" id="{sid}"' + (' data-research' if research else '') + '>'
            f'<img src="assets/abroad/{sid}.webp" alt="" width="640" height="520" loading="lazy">'
            f'<div><p class="sa-n">{tab}</p><h2>{question}</h2><ol>{"".join(f"<li>{t}</li>" for t in todo)}</ol></div>'
            f'<div class="sa-do"><ul class="sa-flow">{flow}</ul><p class="sa-said" role="status"></p>'
            f'<details><summary>See the prompt</summary><p class="sa-prompt">{e(prompt + TRUTH)}</p></details>'
            + (f'<p class="sa-links">{ls}</p>' if ls else '') + '</div></section>')


def build(root=ROOT):
    header, footer, script = chrome(root, "")
    header = header.replace('class="mega-trigger active" aria-current="page"', 'class="mega-trigger"')
    levels = "".join(f'<button type="button" data-level="{k}" aria-pressed="{str(k == "bachelor").lower()}">{e(n)}</button>' for k, n in LEVELS)
    tabs = "".join(f'<li{" data-research" if s[1] else ""}><button type="button" data-step="{s[0]}">{s[2]}</button></li>' for s in STEPS)
    fields = "".join(f'<label><span>{l}</span>' + (f'<textarea data-k="{k}" rows="3"></textarea>' if k == "notes" else f'<input data-k="{k}" placeholder="{h}">') + '</label>'
                     for k, l, h in SHEET)
    url = SITE + "study-abroad.html"
    write(root / "study-abroad.html", f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{TITLE} | Dr. Rajesh Kumar</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}brand-banner.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}brand-banner.jpg">
<link rel="icon" href="brand/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#F3EDDD">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&amp;family=Playfair+Display:wght@700;800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/font-awesome/css/all.min.css">
<link rel="stylesheet" href="refined.css">
<script>document.documentElement.className+=' js'</script>
<link rel="stylesheet" href="assets/site-nav.css">
<link rel="stylesheet" href="assets/abroad.css">
{jsonld.script(url, TITLE, DESC, "CollectionPage")}
</head>
<body id="top">
<a class="skip" href="#main">Skip to main content</a>
{header}
<main id="main"><div class="wrap sa-wrap">
<div class="sa-hero"><div><h1>{TITLE}</h1>
<p>Do it yourself, free, with the ChatGPT or Claude you already have. You do not need to pay a consultant to find out what is possible.</p>
<p class="sa-q">What will you study?</p>
<div class="sa-levels" role="group" aria-label="Study level">{levels}</div></div>
<img src="assets/abroad/hero.webp" alt="" width="1200" height="760"></div>
<ol class="sa-rail">{tabs}</ol>
{"".join(step(n, s) for n, s in enumerate(STEPS, 1))}
<details class="sa-sheet" open><summary>My application sheet</summary>
<p>Saved only in this browser. Each prompt you copy includes it. Never write passport, ID or bank numbers here.</p>
<div class="sa-fields">{fields}</div>
<button type="button" id="sa-save">Download my sheet</button></details>
<div class="sa-pay"><h2>Before you pay anyone</h2>
<ul><li>Read the university's own international admissions page, and write to the office yourself. Asking is free.</li>
<li>Nobody can guarantee a scholarship or a visa.</li>
<li>Do not pay into a personal account, and do not give anyone your passwords.</li>
<li>Never let anyone change your marks or write false documents for you.</li></ul></div>
<p class="sa-note">ChatGPT, Claude and the toolkit can be wrong, and we have not tested them on your case. Check dates, fees and conditions on official pages. No scholarship, admission or visa is guaranteed.</p>
</div></main>
{footer}
{script}
<script defer src="assets/abroad.js"></script>
<script defer src="assets/site-nav.js"></script>
</body>
</html>
""", "\n")
    sm = (root / "sitemap.xml").read_bytes().decode("utf-8").replace("\r\n", "\n")
    if url not in sm:
        write(root / "sitemap.xml", sm.replace("</urlset>", f"  <url>\n    <loc>{url}</loc>\n  </url>\n</urlset>"), "\r\n")


if __name__ == "__main__":
    build()
