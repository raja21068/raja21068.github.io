"""Writes tools.html (useful links for students). Header and footer come from fast-ai.html.
Run: python tools/build_tools.py"""
import jsonld
from build_hub import ROOT, SITE, chrome, e, write

# (id, tab name, [(name, url, one line)])
GROUPS = [
 ("ai", "AI tools", [
  ("ChatGPT", "https://chatgpt.com", "Ask, write, plan and study with OpenAI's assistant."),
  ("Claude", "https://claude.ai", "Long documents, writing and code with Anthropic's assistant."),
  ("NotebookLM", "https://notebooklm.google", "Ask questions about your own notes and papers."),
  ("Gemini", "https://gemini.google.com", "Google's assistant."),
  ("Microsoft Copilot", "https://copilot.microsoft.com", "Microsoft's assistant."),
  ("Perplexity", "https://www.perplexity.ai", "Answers with links to check."),
  ("DeepSeek", "https://chat.deepseek.com", "Another free assistant to compare answers."),
  ("AI Humanizer (Rykhet)", "https://humanizer.rykhet.com", "Rewrites AI-sounding text. Check your course rules and say when you used AI.")]),
 ("research", "Research and writing", [
  ("RefCheck (Rykhet)", "https://ref.rykhet.com", "Find made-up or wrong references."),
  ("Rykhet LaTeX", "https://latex.rykhet.com", "Write a paper in LaTeX."),
  ("Overleaf", "https://www.overleaf.com", "Write LaTeX together in the browser."),
  ("AI Editor (Rykhet)", "https://edit.rykhet.com", "Draw diagrams and flowcharts."),
  ("diagrams.net", "https://app.diagrams.net", "Draw diagrams by hand."),
  ("Rykhet PDF", "https://pdf.rykhet.com", "Work with PDF files."),
  ("Paper Presenter (Rykhet)", "https://pp.rykhet.com", "Make slides and a talk video."),
  ("Google Scholar", "https://scholar.google.com", "Search papers and see who cites them."),
  ("Semantic Scholar", "https://www.semanticscholar.org", "Search papers with short summaries."),
  ("arXiv", "https://arxiv.org", "Open preprints. Not yet peer reviewed."),
  ("CORE", "https://core.ac.uk", "Open-access papers."),
  ("DOAJ", "https://doaj.org", "Check open-access journals."),
  ("Zotero", "https://www.zotero.org", "Save and cite your references."),
  ("Elicit", "https://elicit.com", "AI help for literature reviews."),
  ("Consensus", "https://consensus.app", "See what studies say about a question.")]),
 ("study", "Study", [
  ("Khan Academy", "https://www.khanacademy.org", "Lessons and practice in maths and science."),
  ("MIT OpenCourseWare", "https://ocw.mit.edu", "Real MIT course materials."),
  ("OpenStax", "https://openstax.org", "Free textbooks."),
  ("Coursera", "https://www.coursera.org", "University courses; certificates usually cost money."),
  ("freeCodeCamp", "https://www.freecodecamp.org", "Learn to code by doing."),
  ("Wolfram Alpha", "https://www.wolframalpha.com", "Check calculations."),
  ("Anki", "https://apps.ankiweb.net", "Flashcards that bring back what you forget."),
  ("Duolingo", "https://www.duolingo.com", "Practise a language.")]),
 ("code", "Code and data", [
  ("Google Colab", "https://colab.research.google.com", "Run Python in the browser, with limited free GPUs."),
  ("Kaggle", "https://www.kaggle.com", "Datasets and notebooks."),
  ("GitHub", "https://github.com", "Keep and share your code."),
  ("GitHub Student Pack", "https://education.github.com/pack", "Developer tools for verified students."),
  ("Hugging Face", "https://huggingface.co", "Open AI models and demos."),
  ("Canva for Education", "https://www.canva.com/education/", "Posters and slides.")]),
 ("money", "Scholarships", [
  ("Study abroad, step by step", "study-abroad.html", "Our free path: your situation, real cost, CV and documents."),
  ("DAAD", "https://www.daad.de/en/", "Official German study and research funding."),
  ("Chevening", "https://www.chevening.org", "UK government scholarships."),
  ("Fulbright", "https://foreign.fulbrightonline.org", "Study in the United States."),
  ("Erasmus+", "https://erasmus-plus.ec.europa.eu", "European Union study programmes."),
  ("EURAXESS", "https://euraxess.ec.europa.eu", "Research jobs and funding in Europe."),
  ("CampusChina", "https://www.campuschina.org", "Chinese Government Scholarship information.")]),
 ("fun", "Take a break", [
  ("YouTube", "https://www.youtube.com", "Videos, music and free films."),
  ("TED", "https://www.ted.com", "Short talks on big ideas."),
  ("Kanopy", "https://www.kanopy.com", "Films free with many library or university cards."),
  ("Pluto TV", "https://pluto.tv", "Free TV with adverts, in some countries."),
  ("Project Gutenberg", "https://www.gutenberg.org", "Free classic books."),
  ("LibriVox", "https://librivox.org", "Free audiobooks of classic books."),
  ("Internet Archive", "https://archive.org", "Old films, music and books."),
  ("Lichess", "https://lichess.org", "Free chess, no adverts."),
  ("Radio Garden", "https://radio.garden", "Listen to radio around the world."),
  ("NASA+", "https://plus.nasa.gov", "Space shows and live launches."),
  ("Open Culture", "https://www.openculture.com", "Collections of free courses, films and books.")]),
]

TITLE = "Useful websites for students"
DESC = "AI tools, research and study websites, scholarships and free entertainment for students, in one place."


def build(root=ROOT):
    raise SystemExit("Retired: tools.html is now the Useful websites part of resource-library.html. Edit that page.")
    header, footer, script = chrome(root, "")
    header = header.replace('class="mega-trigger active" aria-current="page"', 'class="mega-trigger"')
    header = header.replace('<a href="tools.html">Tools</a>', '<a href="tools.html" class="active" aria-current="page">Tools</a>')
    tabs = "".join(f'<button type="button" data-tab="{i}" aria-pressed="false">{n}</button>' for i, n, _ in GROUPS)
    body = "".join(
        f'<section class="tl-group" id="{i}"><h2>{n}</h2><ul>' + "".join(
            f'<li><a href="{u}" target="_blank" rel="noopener"><b>{e(t)}</b><small>{e(d)}</small></a></li>' for t, u, d in items)
        + "</ul></section>" for i, n, items in GROUPS)
    url = SITE + "tools.html"
    write(root / "tools.html", f"""<!doctype html>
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
<link rel="stylesheet" href="assets/tools.css">
{jsonld.script(url, TITLE, DESC, "CollectionPage")}
</head>
<body id="top">
<a class="skip" href="#main">Skip to main content</a>
{header}
<main id="main"><div class="wrap tl-wrap">
<h1>{TITLE}</h1>
<p class="tl-lede">Pick a group, or type what you need.</p>
<label class="sr-only" for="tl-q">Search the websites</label>
<input id="tl-q" class="tl-q" type="search" placeholder="Try: references, chess, scholarship" autocomplete="off">
<div class="tl-tabs" role="group" aria-label="Group">{tabs}</div>
<p id="tl-none" class="tl-none" role="status" hidden>Nothing found. Try another word.</p>
{body}
<p class="tl-note">These are other people\'s websites and we have not tested them. Many have paid plans or need an account, and some work only in certain countries. The Rykhet tools are made by <a href="https://rykhet.com" target="_blank" rel="noopener">Rykhet AI</a>. Check what an AI tool tells you, and do not paste private data into it.</p>
</div></main>
{footer}
{script}
<script defer src="assets/tools.js"></script>
<script defer src="assets/site-nav.js"></script>
</body>
</html>
""", "\n")
    sm = (root / "sitemap.xml").read_bytes().decode("utf-8").replace("\r\n", "\n")
    if url not in sm:
        write(root / "sitemap.xml", sm.replace("</urlset>", f"  <url>\n    <loc>{url}</loc>\n  </url>\n</urlset>"), "\r\n")


if __name__ == "__main__":
    build()
