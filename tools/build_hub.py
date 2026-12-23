#!/usr/bin/env python3
"""Build the Student Hub pages from student-hub/data/catalog.json.

    python tools/build_hub.py

Writes student-hub/*.html and student-hub/w/*.html, and adds them to sitemap.xml and
assets/search-index.json. Header, footer and menu script are copied from fast-ai.html,
so run this again after the site menu changes. Running it twice changes nothing.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
import jsonld  # noqa: E402  (same folder)

SITE = jsonld.SITE
HUB = "student-hub/"
TEMPLATE = "fast-ai.html"
REQUIRED = ("id", "title", "action", "student_problem", "category", "academic_stages", "description", "tags",
            "prerequisites", "required_materials", "workflow_path", "guide_steps", "resources",
            "expected_deliverables", "verification_checks", "academic_integrity_note", "privacy_note",
            "related_workflow_ids", "updated_at", "status")
AI_LINKS = (("ChatGPT", "https://chatgpt.com/"), ("Claude", "https://claude.ai/new"),
            ("Gemini", "https://gemini.google.com/app"))


def validate(cat, root=ROOT):
    cats = [c["id"] for c in cat["categories"]]
    ids = [w.get("id") for w in cat["workflows"]]
    if len(set(ids)) != len(ids) or len(set(cats)) != len(cats):
        raise ValueError("duplicate id")
    for c in cat["categories"]:
        for g in c["guides"] + c.get("problems", []):
            if not (Path(root) / g["url"]).is_file():
                raise ValueError(f"category {c['id']}: missing url {g['url']}")
    published = [w.get("id") for w in cat["workflows"] if w.get("status") == "published"]
    for w in cat["workflows"]:
        for f in REQUIRED:
            if f not in w:
                raise ValueError(f"{w.get('id')}: missing field {f}")
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", w["id"]):
            raise ValueError(f"{w['id']}: id must be a slug")
        if w["status"] not in ("published", "draft"):
            raise ValueError(f"{w['id']}: status")
        if w["category"] not in cats:
            raise ValueError(f"{w['id']}: unknown category")
        if not (Path(root) / HUB / w["workflow_path"]).is_file():
            raise ValueError(f"{w['id']}: workflow_path not found")
        for r in w["resources"]:
            u = r["url"]
            if not u.startswith("https://") and (":" in u or not (Path(root) / u).is_file()):
                raise ValueError(f"{w['id']}: resource url {u}")
        if set(w["related_workflow_ids"]) - set(published):
            raise ValueError(f"{w['id']}: related_workflow_ids")
    return cat


def load_catalog(path):
    return validate(json.loads(Path(path).read_text(encoding="utf-8")), Path(path).resolve().parents[2])


def e(s):
    return html.escape(str(s), quote=True)


def relink(markup, up):
    return re.sub(r'\b(href|src)="(?!https?:|mailto:|tel:|data:|#|/)', lambda m: f'{m.group(1)}="{up}', markup)


def chrome(root, up):
    """Header, footer and menu script of the template page, with paths made relative to the hub page."""
    t = (root / TEMPLATE).read_text(encoding="utf-8")
    header = t[t.index('<header class="site-header">'):t.index("</header>") + len("</header>")]
    start = t.index('<a class="to-top"')
    end = t.index("</footer>") + len("</footer>")
    script = re.search(r"<script>\s*\(function\(\)\{\s*var btn=.*?</script>", t[end:], re.S).group(0)
    # hub file names (index, research) must not light up the root pages' menu entries
    script = re.sub(r"var here=.*?;\n", "var here='student-hub/index.html';\n" if up else "var here='-';\n", script, count=1)
    header = header.replace(' class="active" aria-current="page">Watch AI<', '>Watch AI<')
    if up:
        header = header.replace('href="cn-contact.html" lang="zh"', 'href="cn.html" lang="zh"')
    return relink(header, up), relink(t[start:end], up), script


BAR = (("Study &amp; Learn", "learn.html"), ("Projects", "build.html"), ("Research", "research.html"),
       ("Resources", "resources.html"), ("Practice", "challenges.html"), ("My Workspace", "workspace.html"),
       ("Evaluate", "check.html"))
ART = {"hero": (353, 392), "research": (374, 177), "paper": (300, 171), "learn": (466, 253), "build": (397, 272), "write": (424, 207), "check": (423, 203), "career": (442, 207),
       "think": (360, 152), "publish": (457, 205), "verify": (442, 202), "opps": (445, 203), "templates": (457, 208)}
TILES = (("microscope", "Do research", "research.html"), ("file-alt", "Understand a research paper", "w/paper-reading-mentor.html"),
         ("pencil-alt", "Write &amp; improve", "write.html"), ("check-double", "Check AI work", "check.html"),
         ("chart-bar", "Analyse data", "../stats-clinic.html"), ("chalkboard-teacher", "Prepare presentations", "../ai-slides.html"),
         ("calendar-alt", "Plan your studies", "w/exam-planner.html"), ("layer-group", "Free resources", "resources.html"))


def icon(name):
    return f'<i class="fas fa-{name}" aria-hidden="true"></i>'


def art(name, hub):
    w, h = ART[name]
    return f'<img class="sh-art sh-art-{name}" src="{hub}assets/art/{name}.webp" alt="" width="{w}" height="{h}">'


def hub_bar(rel, hub):
    here = rel.rsplit("/", 1)[-1] if rel.count("/") == 1 else ""
    links = ""
    for name, href in BAR:
        cur = ' aria-current="page"' if href == here else ""
        links += f'<li><a class="sh-hit" href="{hub}{href}"{cur}>{name}</a></li>'
    home_cur = ' aria-current="page"' if here == "index.html" else ""
    return (f'<div class="sh-bar"><div class="wrap"><a class="sh-hit sh-brand" href="{hub}index.html"{home_cur}>Student Hub</a>'
            f'<nav aria-label="Student Hub"><ul>{links}</ul></nav></div></div>')


def page(root, rel, title, desc, body, crumbs):
    up = "../" * rel.count("/")
    hub = "../" * (rel.count("/") - 1)
    header, footer, script = chrome(root, up)
    url = SITE + (HUB if rel == HUB + "index.html" else rel)
    full = f"{title} | Dr. Rajesh Kumar"
    trail = ""
    if crumbs:
        items = "".join(f'<li><a class="sh-hit" href="{e(hub + h)}">{e(n)}</a></li>' for n, h in crumbs)
        trail = f'<nav class="sh-crumbs" aria-label="Breadcrumb"><ol>{items}<li aria-current="page">{e(title)}</li></ol></nav>'
    extra_js = f'\n<script defer src="{hub}assets/finder.js"></script>' if 'id="sh-finder"' in body else ""
    if 'id="sh-nav"' in body:
        extra_js += f'\n<script defer src="{hub}assets/navigator.js"></script>'
    if 'id="sh-theory"' in body:
        extra_js += f'\n<script defer src="{hub}assets/theory.js"></script>'
    if 'id="sh-dataset"' in body:
        extra_js += f'\n<script defer src="{hub}assets/data.js"></script>'
    if 'id="sh-research"' in body:
        extra_js += f'\n<script defer src="{hub}assets/research.js"></script>'
    if 'id="sh-zero"' in body:
        extra_js += f'\n<script defer src="{hub}assets/zero.js"></script>'
    trail_ld = [(n, SITE + HUB + ("" if h == "index.html" else h)) for n, h in crumbs or ()]
    if rel.startswith(HUB + "w/"):
        kind, more = "LearningResource", {"isAccessibleForFree": True, "learningResourceType": "Guided workflow"}
    else:
        kind, more = ("WebPage" if rel.endswith(("log.html", "workspace.html")) else "CollectionPage"), {}
    ld = jsonld.script(url, title, desc, kind, trail_ld, **more)
    social = "".join(f'<meta property="{k}" content="{e(v)}">\n' for k, v in (
        ("og:type", "website"), ("og:title", full), ("og:description", desc), ("og:url", url),
        ("og:image", SITE + "brand-banner.jpg")))
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
{social}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}brand-banner.jpg">
<link rel="icon" href="{up}brand/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#F3EDDD">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&amp;family=Playfair+Display:wght@700;800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}css/font-awesome/css/all.min.css">
<link rel="stylesheet" href="{up}refined.css">
<script>document.documentElement.className+=' js'</script>
<link rel="stylesheet" href="{up}assets/site-nav.css">
<link rel="stylesheet" href="{hub}assets/hub.css">
{ld}
</head>
<body id="top">
<a class="skip" href="#main">Skip to main content</a>
{header}
<main id="main" class="sh-main">
{hub_bar(rel, hub)}
<div class="wrap">
{trail}
{body}
</div></main>
{footer}
{script}
<script defer src="{hub}assets/hub.js"></script>{extra_js}
<script defer src="{up}assets/site-nav.js"></script>
</body>
</html>
"""


def card(href, title, text, extra=""):
    return (f'<li class="sh-card"><h3><a class="sh-hit" href="{e(href)}">{e(title)}</a></h3>'
            f'<p>{e(text)}</p>{extra}</li>')


def search_items(cat):
    """What the hub search looks through: published workflows first, then existing guides."""
    items = []
    for w in cat["workflows"]:
        if w["status"] == "published":
            items.append({"id": w["id"], "kind": "Workflow", "url": f"w/{w['id']}.html", "title": w["title"],
                          "text": w["description"], "a": f"{w['title']} {w['action']}", "p": w["phrases"],
                          "t": " ".join(w["tags"]), "d": f"{w['student_problem']} {w['description']}"})
    seen = set()
    for c in cat["categories"]:
        for g in c["guides"]:
            if g["url"] not in seen:
                seen.add(g["url"])
                items.append({"id": g["url"], "kind": "Existing guide", "url": "../" + g["url"], "title": g["title"],
                              "text": g["description"], "a": g["title"], "p": g["phrases"], "t": c["title"],
                              "d": g["description"]})
    return items


LEVELS = (("ug", "Undergraduate", ("concept-tutor", "exam-planner", "coding-error-clinic", "fyp-planner", "cv-reviewer")),
          ("ms", "Master\'s", ("paper-reading-mentor", "research-gap-evaluator", "methodology-advisor", "writing-reviewer", "scholarship-advisor")),
          ("phd", "PhD", ("literature-review-mentor", "experimental-design-planner", "outline-mentor", "reviewer-response-mentor", "viva-examiner")))


RESEARCHER = (("../research-workbench.html", "Research Workbench"), ("../toolkit.html", "AI skills for research and teaching"),
              ("../Research_Lab/index.html", "Research Lab"), ("../research-writing-materials.html", "Paper writing resources"),
              ("../course-slides.html", "Teaching materials"))
# the learning-path cards on the hub home page
PATHS = (("learn.html", "Learn", "Understand concepts and apply them."),
         ("research.html", "Research", "Read papers, find a gap and choose a method."),
         ("build.html", "Build", "Scope a feasible project and make a prototype."),
         ("check.html", "Evaluate", "Test evidence, reasoning, assumptions and results."),
         ("write.html", "Write and defend", "Write a paper or thesis and prepare to defend it."),
         ("career.html", "Find opportunities", "Find funding and prepare applications."))
# links from a category page to real research, shown right under its header
PRACTICE = {
    "learn": ("Apply a concept from real research", (
        ("../fedstream.html#learning", "Federated learning: what is shared?"),
        ("../find-the-way.html", "Route planning: objectives and constraints"),
        ("check.html", "Evaluate your understanding and evidence"))),
    "build": ("From research concept to project", (
        ("../find-the-way.html#learning", "Route planning: define objectives and constraints"),
        ("../systems.html", "Explore real systems"),
        ("check.html", "Evaluate your prototype and results"))),
    "research": ("Learn from research in practice", (
        ("../Research_Lab/case-studies/blockchain-federated-ct.html", "Blockchain-federated CT research case study"),
        ("../Research_Lab/case-studies/researchledger.html#learning", "ResearchLedger: connect claims to evidence"),
        ("check.html", "Evaluate methods, evidence and limitations"))),
    "check": ("Practise evaluating a real research workflow", (
        ("../Research_Lab/case-studies/researchledger.html#learning", "Trace a claim to evidence (ResearchLedger activity)"),
        ("../fedstream.html#learning", "Evaluate a privacy claim (FedStream activity)"),
        ("log.html", "Record your evidence and process"))),
}


def links(pairs):
    return "".join(f'<li><a class="sh-hit" href="{e(h)}">{e(n)}</a></li>' for h, n in pairs)


def practice(cid):
    title, pairs = PRACTICE[cid]
    return f'<section class="sh-card"><h2>{title}</h2><ul>{links(pairs)}</ul></section>'


def paths():
    cards = "".join("\n" + card(*p) for p in PATHS)
    return (f'<section aria-labelledby="sh-cats"><h2 id="sh-cats">Choose your learning path</h2><ul class="sh-grid sh-three">{cards}</ul>'
            '<p><a class="sh-hit" href="../index.html#research">Learn from research in practice →</a> · '
            '<a class="sh-hit" href="../resource-library.html">Search the complete resource library →</a> · '
            '<a class="sh-hit" href="../fast-ai.html">Learn AI by Watching →</a></p></section>')


def levels(cat):
    flows = {w["id"]: w["title"] for w in cat["workflows"] if w["status"] == "published"}
    tabs = "".join(f'<button type="button" class="sh-btn sh-ghost" data-shlevel="{k}" aria-expanded="false" aria-controls="sh-level-{k}">{n}</button>' for k, n, _ in LEVELS)
    lists = "".join(f'<ul class="sh-levellist" id="sh-level-{k}" aria-label="{n}">' +
                    "".join(f'<li><a class="sh-hit" href="w/{i}.html">{e(flows[i])}</a></li>' for i in ids) + "</ul>" for k, n, ids in LEVELS)
    tabs += '<button type="button" class="sh-btn sh-ghost" data-shlevel="researcher" aria-expanded="false" aria-controls="sh-level-researcher">Researcher &amp; educator</button>'
    lists += f'<ul class="sh-levellist" id="sh-level-researcher" aria-label="Researcher and educator">{links(RESEARCHER)}</ul>'
    return f'<section class="sh-levels"><h2>Choose a starting point by academic level</h2><div class="sh-row">{tabs}</div>{lists}<p><a class="sh-hit" href="../study-abroad.html">Going abroad? Study abroad, step by step</a></p></section>'


def home(cat):
    tiles = "".join(f'<li><a href="{h}">{icon(i)}<span>{n}</span></a></li>' for i, n, h in TILES)
    data = json.dumps(search_items(cat), ensure_ascii=False).replace("<", "\\u003c")
    return f"""<div class="sh-hero">
<div>
<span class="sh-over">Student Hub</span>
<h1>What do you need help with today?</h1>
<form class="sh-search" id="sh-search" role="search" hidden>
<label for="sh-q">Describe your problem in your own words</label>
<div class="sh-row"><input type="search" id="sh-q" autocomplete="off" placeholder="For example: I can't understand a paper"><button type="button" class="sh-btn sh-ghost" id="sh-clear">Clear</button></div>
</form>
<p id="sh-status" class="sh-status" role="status"></p>
<ul id="sh-results" class="sh-grid"></ul>
<p id="sh-none" hidden>Nothing matches yet. Try other words, or browse the areas below.</p>
<ul class="sh-tiles">{tiles}</ul>
</div>
{art("hero", "")}
</div>
{paths()}{levels(cat)}
<section class="sh-card sh-promo"><h2>Research with zero budget</h2><p>No paid data, software or hardware. Find out what your computer can really do.</p><a class="sh-btn" href="w/zero-budget-research-planner.html">Plan it free &rarr;</a></section>

<section><p class="sh-note">Use the AI you already have, then check the result yourself. Also on this site:
<a href="../solve.html">Discover &amp; Solve</a> and <a href="../fast-ai.html">AI-by-watching guides</a>.</p></section>
<script type="application/json" id="sh-data">{data}</script>"""


def category(cat, c):
    over = f'<span class="sh-over">{e(c["over"])}</span>' if "over" in c else ""
    head = f'<div>{over}<h1>{e(c.get("page_title", c["title"]))}</h1><p class="sh-lede">{e(c.get("lede", c["summary"]))}</p></div>'
    picture = art(c["art"], "") if "art" in c else ""
    out = [f'<div class="sh-head">{head}{picture}</div>']
    used = set()
    if c.get("problems"):
        cards = []
        for p in c["problems"]:
            url = p["url"][len(HUB):] if p["url"].startswith(HUB) else "../" + p["url"]
            used.add(p["url"])
            cards.append(f'<li class="sh-card sh-task"><p class="sh-ic">{icon(p["icon"])}</p>'
                         f'<h3><a class="sh-hit" href="{e(url)}">{e(p["problem"])}</a></h3><p>{e(p["text"])}</p>'
                         f'<span class="sh-go" aria-hidden="true">&rarr;</span></li>')
        out.append(f'<section><h2>{e(c["heading"])}</h2><ul class="sh-grid sh-problems">{"".join(cards)}</ul></section>')
    flows = [w for w in cat["workflows"] if w["category"] == c["id"] and w["status"] == "published"
             and f"{HUB}w/{w['id']}.html" not in used]
    if flows:
        items = [card(f"w/{w['id']}.html", w["action"], w["description"]) for w in flows]
        more = ""
        if len(items) > 6:
            more = (f'<details class="sh-more"><summary class="sh-btn sh-ghost">Show {len(items) - 6} more</summary>'
                    f'<ul class="sh-grid">{"".join(items[6:])}</ul></details>')
        out.append(f'<section><h2>Work through it</h2><ul class="sh-grid">{"".join(items[:6])}</ul>{more}</section>')
    guides = "".join(card("../" + g["url"], g["title"], g["description"]) for g in c["guides"] if g["url"] not in used)
    if guides:
        out.append(f'<section><h2>More guides and tools</h2><ul class="sh-grid">{guides}</ul></section>')
    return "\n".join(out)


def extras(w):
    """Page tools that only some workflows have: a project brief builder and practice questions."""
    out = ""
    if "brief" in w:
        picks = "".join(f'<label>{e(n)}<select data-label="{e(n)}">' + "".join(f"<option>{e(o)}</option>" for o in opts)
                        + "</select></label>" for n, opts in w["brief"])
        out += (f'<section id="sh-brief" hidden><h2>Write your project brief</h2><p>Choose what is true for you, then paste the brief into the chat.</p>'
                f'<div class="sh-picks">{picks}</div><label for="sh-brief-out">Your brief</label>'
                f'<textarea id="sh-brief-out" rows="5" readonly></textarea>'
                f'<button type="button" class="sh-btn" id="sh-brief-copy">Copy brief</button><p id="sh-brief-status" class="sh-status" role="status"></p></section>')
    if "practice" in w:
        items = ""
        for i, q in enumerate(w["practice"]):
            covers = "".join(f"<li>{e(c)}</li>" for c in q["covers"])
            items += (f'<li class="sh-card"><label for="sh-a{i}"><b>{e(q["question"])}</b></label><textarea id="sh-a{i}" rows="3"></textarea>'
                      f'<details><summary>What a strong answer covers</summary><ul class="sh-list">{covers}</ul></details></li>')
        out += (f'<section class="sh-practice"><h2>Practise a question</h2><p>Answer first, then open the guide and compare. '
                f'Nothing you type is saved or sent.</p><ul class="sh-qs">{items}</ul></section>')
    return out


def workflow(root, cat, w):
    md = (root / HUB / w["workflow_path"]).read_text(encoding="utf-8")
    li = lambda xs: "".join(f"<li>{e(x)}</li>" for x in xs)
    href = "../" + w["workflow_path"]
    name = f"{w['id']}.md"
    size = f"{len(md.encode('utf-8')) / 1024:.1f} KB"
    ai = "".join(f'<li><a class="sh-hit" href="{u}" target="_blank" rel="noopener">Open {n}</a></li>' for n, u in AI_LINKS)
    checks = "".join(f'<li><label class="sh-hit"><input type="checkbox" data-i="{i}"> <span>{e(c)}</span></label></li>'
                     for i, c in enumerate(w["verification_checks"]))
    res = "".join(f'<li><a class="sh-hit" href="{e(r["url"] if r["url"].startswith("https:") else "../../" + r["url"])}">{e(r["title"])}</a></li>'
                  for r in w["resources"])

    def step(n, title, inner, ic):
        return (f'<li><span class="sh-num" aria-hidden="true">{n}</span><section class="sh-step">'
                f'<h2>{title}</h2><div>{inner}</div>{icon(ic)}</section></li>')

    steps = (
        step(1, "Prepare", f'<ul class="sh-list">{li(w["required_materials"])}</ul><p class="sh-note">{e(w["privacy_note"])}</p>', "file-alt")
        + step(2, "Download", f"<p>Download the workflow file, or copy it. It tells the AI how to help you. Keep {e(w['attach'])} ready.</p>", "download")
        + step(3, "Open your AI", f'<p>Attach or paste the instructions, then {e(w["attach"])}. Answer one question at a time.</p>'
               f'<ul class="sh-links sh-inline">{ai}</ul><p class="sh-note">Third-party services, not tested by this site. Nothing is sent for you.</p>', "laptop")
        + step(4, "Verify", "<p>Tick each one only when you have done it. The AI saying you are done does not count.</p>"
               f'<ul class="sh-checks">{checks}</ul><p id="sh-progress" class="sh-status" role="status"></p>'
               '<p id="sh-storage" class="sh-note" hidden>This browser did not give back saved ticks, so earlier ones may be missing.</p>'
               f'<p class="sh-note">Ticks stay in this browser only. {e(w["academic_integrity_note"])}</p>', "check-circle"))
    return f"""<div class="sh-head"><div><h1>{e(w['title'])}</h1>
<p class="sh-lede">{e(w['student_problem'])} {e(w['description'])}</p>
<p class="sh-out">For {e(", ".join(w['academic_stages']))} students.</p></div>{art("paper" if w["id"] == "paper-reading-mentor" else next(c.get("art", "paper") for c in cat["categories"] if c["id"] == w["category"]), "../")}</div>
<div class="sh-two" data-workflow="{e(w['id'])}">
<aside>
<div class="sh-box"><h2>Download the file</h2>
<p class="sh-file">{icon("file-alt")} <span><b>{e(name)}</b><br>{size}</span></p>
<div class="sh-actions" id="sh-actions">
<a class="sh-btn" id="sh-download" href="{e(href)}" download="{e(name)}">{icon("download")} Download the workflow</a>
<button type="button" class="sh-btn sh-ghost" id="sh-copy" hidden>Copy instructions</button>
<a class="sh-btn sh-ghost" href="{e(href)}" target="_blank" rel="noopener">Open in a new tab</a>
</div>
<p id="sh-copy-status" class="sh-status" role="status"></p>
<p><b>You get:</b> {e(w['expected_deliverables'][0])}</p></div>
<h2>Next</h2><ul class="sh-links">{res}</ul>
</aside>
<div>
<h2>Workflow</h2>
<ol class="sh-steps">{steps}</ol>
{extras(w)}<details id="sh-source"><summary>Read the full instructions</summary><pre tabindex="0">{e(md)}</pre></details>
<section><h2>What it looks like</h2>
<p class="sh-note">Illustrative example, not a real conversation or result.</p>
<blockquote class="sh-chat"><p><b>Student:</b> {e(w['example']['student'])}</p><p><b>Mentor:</b> {e(w['example']['mentor'])}</p></blockquote></section>
</div>
</div>"""


def resources_page(root, x):
    kinds = list(dict.fromkeys(r["type"] for r in x["resources"]))
    out = [hero("Resources", "Templates &amp; Examples", "Ready-to-edit templates and a worked example to plan, write and manage your academic work.", "templates"),
           downloads(root, x),
           '<section><h2>Free places for papers, data and computing</h2><p class="sh-note">Free limits and terms change, so check them on each site.</p></section>']
    for k in kinds:
        items = ""
        for r in x["resources"]:
            if r["type"] == k:
                note = f'Link loaded on {x["checked_on"]}.' if r["checked"] else "Link not checked: the site blocks automatic checks."
                items += card(r["url"], r["name"], r["text"], f'<p class="sh-out">{e(note)}</p>')
        out.append(f'<section><h2>{e(k)}</h2><ul class="sh-grid">{items}</ul></section>')
    out.append('<section><p class="sh-note">Sheets and templates from this site are on <a href="../free-resources.html">the free downloads page</a>. AI, research and study websites are on <a href="../tools.html">Useful websites</a>.</p></section>')
    return "\n".join(out)


def challenges_page(x):
    items = ""
    for n, q in enumerate(x["labs"], 1):
        opts = "".join(f'<label class="sh-hit sh-opt"><input type="radio" name="{e(q["id"])}" value="{i}"> <span>{e(o)}</span></label>'
                       for i, o in enumerate(q["options"]))
        claim = (f'<div class="sh-claim"><h3>The claim</h3><p>{e(q["claim"])}</p>'
                 '<p class="sh-note">Before you answer: what evidence would prove it?</p></div>') if "claim" in q else ""
        src = f'<div><h3>The evidence</h3><pre class="sh-src">{e(q["source"])}</pre></div>' if claim else f'<pre class="sh-src">{e(q["source"])}</pre>'
        if claim:
            src = f'<div class="sh-pair">{claim}{src}</div>'
        items += (f'<li class="sh-card sh-lab" data-lab="{e(q["id"])}" data-answer="{q["answer"]}"><h2>{n}. {e(q["title"])}</h2>'
                  f'{src}<fieldset><legend>{e(q["question"])}</legend>{opts}</fieldset>'
                  f'<button type="button" class="sh-btn sh-check" hidden>Select answer</button><p class="sh-verdict sh-status" role="status"></p>'
                  f'<details><summary>Reveal explanation</summary><p><b>{e(q["options"][q["answer"]])}</b></p><p>{e(q["why"])}</p></details>'
                  f'<p class="sh-teach"><label for="sh-teach-{e(q["id"])}">Teach it back: explain the answer to a friend in your own words</label>'
                  f'<textarea id="sh-teach-{e(q["id"])}" data-teach="{e(q["id"])}" rows="3"></textarea></p></li>')
    head = hero("Practice", "Independent Thinking Lab", "Read the claim, look at the evidence and decide for yourself before you ask any AI. Eight exercises with known answers.", "think")
    side = ('<aside class="sh-side"><h2>Progress</h2><p class="sh-meter" aria-hidden="true"><i id="sh-fill"></i></p><p id="sh-score" class="sh-status" role="status"></p>'
            '<div class="sh-card"><h3>Focus</h3><p>Check whether each claim is actually supported by the text in front of you.</p></div></aside>')
    pager = ('<p class="sh-row sh-pager" hidden><button type="button" class="sh-btn sh-ghost" id="sh-prevq">&larr; Previous</button>'
             '<button type="button" class="sh-btn sh-ghost" id="sh-nextq">Next exercise &rarr;</button></p>')
    return f'{head}<h2>Exercise</h2><div class="sh-lab-grid"><div><ul class="sh-qs">{items}</ul>{pager}</div>{side}</div>'


def table(rows):
    head = "".join(f"<th scope=\"col\">{e(c)}</th>" for c in rows[0])
    body = "".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
    return f'<div class="sh-scroll" tabindex="0"><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>'


def examples_page(x):
    items = ""
    for t in x["templates"]:
        ext = t["file"].rsplit(".", 1)[-1].upper()
        items += (f'<li class="sh-card sh-task"><h3>{e(t["name"])}</h3><p>{e(t["text"])}</p><p class="sh-out">{ext}</p>'
                  f'<a class="sh-btn" href="{e(t["file"])}" download>Download</a></li>')
    ex = x["example"]
    return (f'<div class="sh-head"><div><span class="sh-over">Resources</span><h1>Templates and examples</h1>'
            f'<p class="sh-lede">Blank files to fill in, and one worked example.</p></div>{art("write", "")}</div>'
            f'<section><h2>Templates</h2><ul class="sh-grid">{items}</ul></section>'
            f'<section><h2>{e(ex["title"])}</h2><p class="sh-note">Illustrative example with an invented paper.</p>'
            f'<h3>Before</h3>{table(ex["before"])}<h3>After</h3>{table(ex["after"])}</section>')


def hero(over, title, lede, pic, extra=""):
    return (f'<div class="sh-head sh-hero2"><div><span class="sh-over">{over}</span><h1>{title}</h1>'
            f'<p class="sh-lede">{lede}</p>{extra}</div>{art(pic, "")}</div>')


def step_cards(cards):
    items = "".join(f'<li class="sh-card sh-step"><h3>{icon(i)} {t}</h3><p>{d}</p><a class="sh-btn" href="{h}">{b} &rarr;</a></li>'
                    for i, t, d, b, h in cards)
    return f'<ul class="sh-grid sh-four">{items}</ul>'


def rest(cat, c):
    """The category page without its own header, for pages that have a designed one."""
    body = category(cat, c)
    cut = body.find("<section")
    return body[cut:] if cut >= 0 else ""


def write_page(cat, c):
    cards = (("search", "Review my manuscript", "A structured check on clarity, structure and rigour.", "Review manuscript", "w/writing-reviewer.html"),
             ("quote-left", "Check citations", "Check that each reference exists and supports your sentence.", "Check citations", "w/citation-audit.html"),
             ("comment-alt", "Respond to reviewers", "Plan clear, honest replies to each comment.", "Plan responses", "w/reviewer-response-mentor.html"),
             ("clipboard-check", "Check submission readiness", "A last check before you submit.", "Check readiness", "w/submission-readiness-checker.html"))
    return (hero("Write and defend", "Write &amp; Publish", "Improve your manuscript and get through publication with practical tools you can check yourself.", "publish").replace(
                '<p class="sh-lede">', '<p><a href="../research-writing-materials.html">Original research writing materials →</a> · '
                '<a href="https://raja21068.github.io/claude-chatgpt-academic-research-skills/">Paper Writing with AI skills →</a></p><p class="sh-lede">', 1)
            + f'<section><h2>Your publishing workflow</h2>{step_cards(cards)}</section>' + rest(cat, c).replace('<h2>Your publishing workflow</h2>', '<h2>Other ways in</h2>'))


PROMPT_FILES = ("04_Scholarship_Discovery", "02_Country_Discovery", "03_University_Discovery", "05_Grade_and_Award_Analysis",
                "06_Tuition_Discount_Hunter", "07_Low_Cost_University_Hunter", "08_Hidden_and_Local_Language_Search",
                "09_Late_Admission_and_Additional_Rounds", "10_Document_Requirement_Extractor", "11_Application_Document_Coach",
                "12_University_Email_Assistant", "13_Cost_Comparison", "14_Final_Application_Audit", "15_Research_Completeness_Audit")


def finder(root):
    data = json.loads((root / HUB / "data" / "scholarships.json").read_text(encoding="utf-8"))
    prompts = []
    for name in PROMPT_FILES:
        t = (root / HUB / "assets" / "scholarship" / f"{name}.md").read_text(encoding="utf-8")
        prompts.append({"name": name[3:].replace("_", " "), "text": re.search(r"```text\n(.*?)```", t, re.S).group(1).strip()})
    blob = json.dumps(prompts, ensure_ascii=False).replace("<", "\\u003c")
    opts = lambda xs: "".join(f"<option>{x}</option>" for x in xs)
    countries = ("Any country", "China", "United Kingdom", "Germany", "Japan", "South Korea", "Turkey", "Hungary", "United States", "Canada", "Australia", "Malaysia")
    places = ""
    for p in data["places"]:
        note = f'Link loaded on {data["checked_on"]}.' if p["checked"] else "Link not checked: our automatic check could not load it."
        places += (f'<li class="sh-card sh-place" data-level="{e(" ".join(p["levels"]))}" data-region="{e(p["region"])}" data-type="{e(p["type"])}">'
                   f'<h3><a class="sh-hit" href="{e(p["url"])}">{e(p["name"])}</a></h3><p>{e(p["text"])}</p>'
                   f'<p class="sh-out">{e(", ".join(p["levels"]))} &middot; {e(p["type"])}. {e(note)}</p></li>')
    pick = lambda key: sorted({p[key] for p in data["places"]})
    kinds = "".join(
        f'<li><button type="button" class="sh-kind" data-kind="{k}" aria-pressed="{str(k == "Scholarship").lower()}">'
        f'<img src="../assets/funding/{pic}.webp" alt="" width="560" height="315" loading="lazy"><b>{t}</b><span>{d}</span></button></li>'
        for k, pic, t, d in (
            ("Scholarship", "scholarships", "Scholarships", "Degrees, tuition waivers, government and university funding."),
            ("Travel grant", "travel", "Travel grants", "Conference fees, travel and accommodation."),
            ("Research opportunity", "research", "Research opportunities", "Lab visits, summer research, assistantships and fellowships."),
            ("University application", "university", "University applications", "Requirements, documents, supervisors and deadlines.")))
    return f"""<section id="finder"><span id="scholarships" aria-hidden="true"></span><span id="grants" aria-hidden="true"></span><h2>Find your next opportunity, free</h2>
<p><a class="sh-hit" href="../study-abroad.html">New: Study abroad, step by step</a></p>
<p><a class="sh-hit" href="../assets/abroad/scholarship-agent-v4.zip" download>Download the Scholarship Research Agent V4 (ZIP)</a></p>
<p class="sh-lede">You do not need to pay a consultant to search. Your AI and the official sites do the searching; this page asks the right questions and keeps your results.</p>
<noscript><p>The three steps need JavaScript. The official list below works without it.</p></noscript>
<div id="sh-finder" hidden>
<ul class="sh-kinds">{kinds}</ul>
<div class="sh-card sh-stage sh-box"><h3><span class="sh-num">1</span> Tell it about you</h3>
<div class="sh-fields">
<label>What you are looking for<select name="kind">{opts(("Scholarship", "Travel grant", "Research opportunity", "University application"))}</select></label>
<label>Your level<select name="level">{opts(("Bachelor", "Master", "PhD", "Postdoc"))}</select></label>
<label>Funding you need<select name="funding">{opts(("Fully funded", "Partial funding accepted", "Tuition waiver", "Travel and accommodation covered"))}</select></label>
<label>Country<select name="country">{opts(countries)}</select></label>
<label>Subject or research field<input name="subject" placeholder="Computer science"></label>
<label>Your marks<input name="marks" placeholder="72% or 3.2 of 4"></label>
<label>Your nationality<input name="nationality"></label>
<label>When<input name="intake" placeholder="September 2027"></label>
</div><p class="sh-note">Saved in this browser only. Never type a passport or bank number. Card pictures come from the web and belong to their owners.</p></div>
<div class="sh-card sh-stage sh-box"><h3><span class="sh-num">2</span> Let your AI search</h3>
<p>Use the ChatGPT or Claude you already have. Copy the prompt, turn on web search or deep research, and paste. A free plan is enough to start. If you hit its limit, one paid month costs far less than a consultant; check the current price first.</p>
<label class="sh-l" for="sh-prompt">Your prompt</label><textarea id="sh-prompt" rows="9"></textarea>
<button type="button" class="sh-btn sh-wide" id="sh-pcopy">Copy prompt</button>{ai_pair()}
<p id="sh-pstatus" class="sh-status" role="status"></p>
<details><summary>Search Google yourself (official sites)</summary><ul class="sh-links" id="sh-queries"></ul></details>
<details><summary>More prompts: discounts, documents, emails, costs</summary>
<label class="sh-l" for="sh-which">Choose a prompt</label><select id="sh-which"></select>
<p class="sh-note">Fill in anything still in [BRACKETS] before you send it.</p>
<p><a class="sh-hit" href="assets/scholarship/scholarship-toolkit.zip" download>Download the whole toolkit (ZIP)</a></p></details>
<details><summary>Let an AI agent watch your deadlines</summary>
<p>Always-on agents can recheck pages for you: <b>dots</b> in ChatGPT and <b>Claude Duet</b>. At launch in late 2026 both needed paid plans and were not open to everyone, so check what your plan includes. We have not tested them for this. The calendar reminder in step 3 also works, free.</p>
<label class="sh-l" for="sh-watch">Instruction to give an agent</label><textarea id="sh-watch" rows="4" readonly></textarea></details></div>
<div class="sh-card sh-stage sh-box"><h3><span class="sh-num">3</span> Check it, save it, get reminded</h3>
<p>Open the official page for every result. If you cannot find it there, treat it as not true.</p>
<form id="sh-add"><div class="sh-fields">
<label>Scholarship or university<input name="name" required></label>
<label>Official link<input name="url" type="url" required placeholder="https://"></label>
<label>Deadline<input name="deadline" type="date"></label>
<label>What you checked<select name="status">{opts(("Needs checking", "Confirmed on official page", "Closed"))}</select></label>
</div><button type="submit" class="sh-btn">Save</button></form>
<p id="sh-astatus" class="sh-status" role="status"></p>
<ul id="sh-saved" class="sh-saved"></ul>
<div class="sh-row"><button type="button" class="sh-btn sh-ghost" id="sh-csv">Download as a spreadsheet</button><button type="button" class="sh-btn sh-ghost" id="sh-ics">Add deadlines to my calendar</button></div></div>
</div></section>
<section class="sh-warn"><h2>Before you pay anyone</h2><ul>
<li>Nobody can guarantee a scholarship or a visa. A promise like that is a warning sign.</li>
<li>Most applications go through an official portal that you can use yourself. Ask what the fee buys that the portal does not give you.</li>
<li>Pay application or tuition fees only by the method on the university's own website.</li>
<li>Never give anyone your email or portal password.</li>
<li>Never let anyone write false marks, letters or experience for you. It can end your application and your visa.</li>
<li>Unsure? Email the university's admissions office and ask. That costs nothing.</li></ul></section>
<section><h2>Official places to look</h2><p class="sh-note">A starting list, not every scholarship and not live. Dates, eligibility and amounts change: read them on the official site.</p>
<form id="sh-filter" class="sh-fields" hidden>
<label>Degree level<select name="level"><option value="">All levels</option>{opts(("Bachelor", "Master", "PhD"))}</select></label>
<label>Region<select name="region"><option value="">All regions</option>{opts(pick("region"))}</select></label>
<label>Type<select name="type"><option value="">All types</option>{opts(pick("type"))}</select></label>
</form><p id="sh-fcount" class="sh-status" role="status"></p><ul class="sh-grid">{places}</ul></section>
<script type="application/json" id="sh-prompts">{blob}</script>"""


def career_page(root, cat, c):
    cards = (("graduation-cap", "Scholarships", "Search for funding yourself in three steps.", "Start", "#finder"),
             ("flask", "Write to a professor", "A short, specific email about research you read.", "Write it", "w/professor-email-coach.html"),
             ("id-card", "CV and portfolio", "Build a clear academic CV from your real experience.", "Get started", "w/cv-reviewer.html"),
             ("users", "Interview practice", "One question at a time, with specific feedback.", "Practise now", "w/interview-simulator.html"))
    return (hero("Find opportunities", "Career &amp; Opportunities", "Find funding and research experience, and prepare your application, without paying a middleman.", "opps")
            + f'<section><h2>Find opportunities and prepare</h2>{step_cards(cards)}</section>' + finder(root) + rest(cat, c))


def downloads(root, x):
    cards = ""
    for i, t, d, f in (("table", "Literature review matrix", "Compare studies side by side.", "../assets/templates/literature-matrix.xlsx"),
                       ("flask", "Experiment log", "One row per run, including the failures.", "assets/templates/experiment-log.csv"),
                       ("calendar-alt", "Supervisor meeting agenda", "Plan the meeting and note the actions.", "assets/templates/supervisor-meeting-agenda.md"),
                       ("check-square", "Paper submission checklist", "Check the paper before you send it.", "assets/templates/paper-submission-checklist.md")):
        size = max(1, round((root / HUB / f).stat().st_size / 1024))
        cards += (f'<li class="sh-card sh-step"><h3>{icon(i)} {t}</h3><p>{d}</p><p class="sh-out">{f.rsplit(".", 1)[-1].upper()} &middot; {size} KB</p>'
                  f'<a class="sh-btn" href="{f}" download>Download</a></li>')
    return (f'<section><h2>Download useful resources</h2><ul class="sh-grid sh-four">{cards}</ul>'
            f'<p><a class="sh-hit" href="examples.html">All templates and a worked example &rarr;</a></p></section>')


def workspace_page(cat, x):
    info = {"flows": [{"id": w["id"], "title": w["title"], "n": len(w["verification_checks"])} for w in cat["workflows"] if w["status"] == "published"],
            "labs": len(x["labs"])}
    data = json.dumps(info, ensure_ascii=False).replace("<", "\\u003c")
    return f"""<div class="sh-head"><div><span class="sh-over">My Workspace</span><h1>Your saved work</h1>
<p class="sh-lede">Ticks, exercise results and notes are kept in this browser only. Nothing is uploaded and there is no account.</p></div></div>
<noscript><p>Saved work needs JavaScript.</p></noscript>
<div id="sh-work" hidden>
<section><h2>Progress</h2><ul class="sh-links" id="sh-progress-list"></ul></section>
<section><h2>Notes</h2><label for="sh-notes">Next steps, questions for your supervisor</label><textarea id="sh-notes" rows="6"></textarea>
<p id="sh-notes-status" class="sh-status" role="status"></p></section>
<section><h2>AI-use log</h2><p><a class="sh-hit" href="log.html">Record how you used AI</a></p></section>
<section><h2>Keep a copy</h2><p>Browsers can clear this data. Export a file to keep it or move it to another device.</p>
<div class="sh-row"><button type="button" class="sh-btn" id="sh-export">Export</button>
<label class="sh-btn sh-ghost" for="sh-import">Import a file</label><input type="file" id="sh-import" accept="application/json,.json" class="sh-file-in">
<button type="button" class="sh-btn sh-ghost" id="sh-reset">Reset</button></div>
<p id="sh-work-status" class="sh-status" role="status"></p></section>
</div>
<script type="application/json" id="sh-info">{data}</script>"""


def log_page():
    fields = (("tool", "Which AI tool?", 1), ("asked", "What did you ask it?", 3), ("got", "What did it give you?", 3),
              ("checked", "What did you check, and how?", 3), ("changed", "What did you change or decide yourself?", 3))
    form = "".join(f'<p><label for="sh-log-{k}">{n}</label>' + (f'<input id="sh-log-{k}" type="text">' if r == 1 else f'<textarea id="sh-log-{k}" rows="{r}"></textarea>') + "</p>"
                   for k, n, r in fields)
    return f"""<div class="sh-head"><div><span class="sh-over">My Workspace</span><h1>My AI-use log</h1>
<p class="sh-lede">Note how you used AI while it is fresh. Download it to show your supervisor. You type it yourself, so it is your record, not proof. It stays in this browser.</p></div></div>
<noscript><p>The log needs JavaScript.</p></noscript>
<form id="sh-log" class="sh-logform" hidden>{form}
<div class="sh-row"><button type="submit" class="sh-btn">Add to my log</button><button type="button" class="sh-btn sh-ghost" id="sh-log-down">Download</button></div>
<p id="sh-log-status" class="sh-status" role="status"></p></form>
<section><h2>Entries</h2><ul class="sh-loglist" id="sh-log-list"></ul></section>"""


def theory():
    """"Class vs. Real World": four examples and a form that writes a learning prompt, on the Study & Learn page."""
    def pic(name, alt, w=338, h=254):
        return f'<img src="../assets/theory/{name}.webp" alt="{alt}" width="{w}" height="{h}" loading="lazy">'
    pairs = "".join(
        f'<li><figure>{pic(a, an)}<figcaption><b>Classroom</b>{an}</figcaption></figure><span aria-hidden="true">&rarr;</span>'
        f'<figure>{pic(b, bn)}<figcaption><b>Real world</b>{bn}</figcaption></figure></li>'
        for a, an, b, bn in (("calculus", "Calculus and optimization", "solar", "Optimizing solar energy production"),
                             ("graph", "Graph theory", "robots", "Robot navigation and route planning"),
                             ("statistics", "Probability and statistics", "bottles", "Detecting defects in manufacturing"),
                             ("code", "C programming and data structures", "arm", "Embedded systems and robotics")))
    levels = "".join(f'<label><input type="radio" name="level" value="{e(o)}"{" checked" if i == 0 else ""}> {e(o)}</label>'
                     for i, o in enumerate(("Undergraduate", "Master's", "PhD")))
    fields = "".join(f"<option>{e(o)}</option>" for o in ("Artificial intelligence", "Data science", "Engineering", "Robotics",
                     "Energy and environment", "Health", "Business and finance", "Agriculture", "Not sure yet"))
    steps = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in (
        ("Understand", '<a href="w/concept-tutor.html">Concept Tutor</a>'), ("Connect", "Find real uses"), ("Apply", "Try a small exercise"),
        ("Verify", "Test your result"), ("Teach it back", '<a href="w/teach-back-coach.html">Teach-Back Coach</a>')))
    return (f'<section class="sh-navigator" id="sh-theory"><h2>Class vs. <span class="sh-real">Real World</span></h2><p class="sh-askwhy">Why am I learning this, and where will I use it?</p>'
            f'<ul class="sh-pairs">{pairs}</ul>'
            f'{pic("bridge", "Books and a university joined by a bridge to factories and gears", 708, 397).replace("<img ", "<img class=sh-navpic ")}'
            f'<div class="sh-box"><h3>Turn theory into practice</h3><form><fieldset><legend>Your level</legend>{levels}</fieldset>'
            f'<label class="sh-f">What are you studying?<input name="topic" maxlength="300" placeholder="e.g. Linear algebra"></label>'
            f'<label class="sh-f">Where would you like to use it?<select name="field">{fields}</select></label></form>'
            f'<button type="button" class="sh-btn sh-wide" id="sh-theory-copy">Copy my learning prompt</button>{ai_pair()}'
            f'<p class="sh-status" role="status"></p>'
            f'<details><summary>See the prompt</summary><textarea rows="10" readonly aria-label="Your learning prompt"></textarea></details></div>'
            f'<ol class="sh-five">{steps}</ol>'
            f'<p class="sh-note">Keep notes in <a href="workspace.html">My Workspace</a>. Check what the AI says. '
            f'Example pictures come from the web and belong to their owners.</p></section>')


def dataset_finder():
    """"Find a dataset": a short form that writes a search prompt, on the Dataset Selector page."""
    def select(name, label, opts):
        return f'<label class="sh-f">{label}<select name="{name}">' + "".join(f"<option>{e(o)}</option>" for o in opts) + "</select></label>"
    ram = "".join(f'<label><input type="radio" name="ram" value="{o}"{" checked" if o == "16 GB" else ""}> {o}</label>' for o in ("8 GB", "16 GB", "32 GB", "64 GB or more"))
    form = ('<label class="sh-f">Research topic<input name="topic" maxlength="300" placeholder="e.g. Energy consumption forecasting"></label>'
            + select("kind", "Type of data", ("Any", "Tables", "Images", "Text", "Audio", "Time series"))
            + f'<fieldset><legend>Your computer memory</legend>{ram}</fieldset>'
            + select("size", "Largest download you want", ("Under 1 GB", "Under 10 GB", "Under 50 GB", "Any size"))
            + '<fieldset><legend>Graphics card</legend><label><input type="checkbox" name="gpu"> I have one</label></fieldset>')
    sources = "".join(f'<li><a class="sh-hit" href="{u}" target="_blank" rel="noopener"><b>{n}</b></a><span>{d}</span></li>' for n, u, d in (
        ("UCI Repository", "https://archive.ics.uci.edu/", "Tables for machine learning"),
        ("Kaggle", "https://www.kaggle.com/datasets", "Practical datasets with notebooks"),
        ("Google Dataset Search", "https://datasetsearch.research.google.com/", "Searches many repositories"),
        ("Hugging Face", "https://huggingface.co/datasets", "Text, images and audio"),
        ("OpenML", "https://www.openml.org/", "Machine learning benchmarks"),
        ("Zenodo", "https://zenodo.org/", "Data shared with research papers")))
    steps = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in (
        ("1. Project", '<a href="../build.html">What should I study?</a>'), ("2. Dataset", "You are here"),
        ("3. Compute", '<a href="zero-budget-research-planner.html">Can my computer run it?</a>'),
        ("4. Plan", '<a href="experimental-design-planner.html">How do I test it?</a>')))
    return (f'<section class="sh-navigator" id="sh-dataset"><img class="sh-navpic" src="../../assets/theory/datasets.webp" alt="A laptop with data folders and a magnifying glass" width="900" height="506">'
            f'<div class="sh-box"><h2>Find a dataset for your research</h2><form>{form}</form>'
            f'<button type="button" class="sh-btn sh-wide" id="sh-dataset-copy">Copy my dataset search prompt</button>{ai_pair()}'
            f'<p class="sh-status" role="status"></p>'
            f'<details><summary>See the prompt</summary><textarea rows="10" readonly aria-label="Your dataset search prompt"></textarea></details></div>'
            f'<h3>Or search yourself</h3><ul class="sh-sources">{sources}</ul><ol class="sh-five sh-four-steps">{steps}</ol>'
            f'<p class="sh-note">Your answers stay in this browser. Open every dataset page and read its licence before you use it.</p></section>')


def research_navigator():
    """"Start your research": six stages, a form that writes instructions, and a Go / No-Go check. On the Research page."""
    def select(name, label, opts):
        return f'<label class="sh-f">{label}<select name="{name}">' + "".join(f"<option>{e(o)}</option>" for o in opts) + "</select></label>"
    cards = "".join(
        f'<li><a class="sh-stagecard sh-hit" href="{u}"><img src="../assets/{pic}.webp" alt="" width="560" height="315" loading="lazy">'
        f'<b>{n}. {t}</b><span>{d}</span></a></li>' for n, pic, t, d, u in (
            (1, "research/idea", "Discover a research idea", "Find a question you can really answer.", "build.html#sh-nav"),
            (2, "research/novelty", "Evaluate novelty", "Search for competing work and challenge your idea.", "w/research-gap-evaluator.html"),
            (3, "theory/datasets", "Find suitable datasets", "Check availability, licence, quality and size.", "w/dataset-selector.html"),
            (4, "research/method", "Design the method", "Hypothesis, baselines and measures.", "w/experimental-design-planner.html"),
            (5, "funding/research", "Run experiments", "Build, test, analyse and check.", "w/implementation-mentor.html"),
            (6, "research/write", "Write and publish", "Write what your evidence supports.", "../write-a-paper.html")))
    levels = "".join(f'<label><input type="radio" name="level" value="{e(o)}"{" checked" if i == 0 else ""}> {e(o)}</label>'
                     for i, o in enumerate(("Undergraduate", "Master's", "PhD", "Researcher")))
    form = (f'<fieldset><legend>Your level</legend>{levels}</fieldset>'
            '<label class="sh-f">Research field or topic<input name="topic" maxlength="300" placeholder="e.g. Artificial intelligence"></label>'
            + select("stage", "Where you are now", ("I need a research idea", "I have an idea and need to check it", "I need data", "I am designing the method", "I am running experiments", "I am writing"))
            + select("compute", "Computer you can use", ("Ordinary laptop", "Free cloud computing", "My own graphics card", "University servers"))
            + select("goal", "Your goal", ("Final-year project", "Master's thesis", "PhD proposal", "Conference paper", "Journal paper")))
    gate = "".join(
        f'<label class="sh-f">{n}<small>{q}</small><select name="{n.lower().split()[0]}" data-name="{n}">'
        + "".join(f"<option>{o}</option>" for o in ("Not checked", "Strong", "Unclear", "Weak")) + "</select></label>"
        for n, q in (("Novelty", "Has this already been done?"), ("Feasibility", "Can I build it with what I have?"),
                     ("Data", "Can I get suitable data?"), ("Rigour", "Can I test what I claim?"),
                     ("Significance", "Does it solve a problem that matters?"), ("Reproducibility", "Could someone else get the same result?")))
    return (f'<section class="sh-navigator" id="sh-research"><h2>Start your research</h2><ul class="sh-kinds sh-stages">{cards}</ul>'
            f'<img class="sh-navpic" src="../assets/research/hero.webp" alt="A small laboratory with books, a screen and a microscope" width="900" height="506" loading="lazy">'
            f'<div class="sh-box"><h3>Start your research journey</h3><form id="sh-research-form">{form}</form>'
            f'<button type="button" class="sh-btn sh-wide" id="sh-research-copy">Copy my research instructions</button>{ai_pair()}'
            f'<p class="sh-status" role="status"></p>'
            f'<details><summary>See the instructions</summary><textarea rows="12" readonly aria-label="Your research instructions"></textarea></details></div>'
            f'<h3 class="sh-gatehead">Go / No-Go check</h3><p>Do this before you spend weeks on an idea. Ask your AI, open its sources, then record your own judgment.</p>'
            f'<form id="sh-gate">{gate}</form><p class="sh-verdict" role="status"></p>'
            f'<p class="sh-note">Your answers stay in this browser. This is a way to think, not a measurement or a promise of publication. '
            f'Talk to your supervisor too. See also the <a href="../research-workbench.html">Research Workbench</a>. Pictures come from the web and belong to their owners.</p></section>')


def zero_budget():
    """"Research with zero budget": four pathways and a form that writes a prompt, on the Zero-Budget Research Planner."""
    cards = "".join(
        f'<li><button type="button" class="sh-kind" data-path="{t}" aria-pressed="false">'
        f'<img src="../../assets/zero/{pic}.webp" alt="" width="560" height="315" loading="lazy"><b>{t}</b><span>{d}</span></button></li>'
        for pic, t, d in (
            ("open-data", "Open-data research", "Use public datasets to answer a research question."),
            ("simulation", "Simulation-based research", "Study systems with computer models and controlled experiments."),
            ("efficient", "Computationally efficient AI", "Classical machine learning, small models and efficient algorithms."),
            ("evidence", "Evidence-based research", "Systematic reviews, secondary data and meta-analysis where it fits.")))
    def radios(name, legend, opts, on):
        items = "".join(f'<label><input type="radio" name="{name}" value="{e(o)}"{" checked" if o == on else ""}> {e(o)}</label>' for o in opts)
        return f'<fieldset><legend>{legend}</legend>{items}</fieldset>'
    form = ('<label class="sh-f">Research interest<input name="topic" maxlength="300" placeholder="e.g. Privacy-preserving AI"></label>'
            + radios("hardware", "Available hardware", ("Ordinary laptop, no GPU", "Personal GPU", "Free cloud computing"), "Ordinary laptop, no GPU")
            + radios("time", "Available research time", ("2 weeks", "1 month", "3 months"), "1 month"))
    ai = " ".join(f'<a class="sh-btn sh-ghost" href="{u}" target="_blank" rel="noopener">Open {n}</a>' for n, u in AI_LINKS if n in ("ChatGPT", "Claude"))
    steps = "".join(f'<li><b>{a}</b><span><a href="{u}">{t}</a></span></li>' for a, u, t in (
        ("Is it new?", "research-gap-evaluator.html", "Research Gap Evaluator"), ("Is there data?", "dataset-selector.html", "Dataset Selector"),
        ("Can my computer do it?", "#sh-zero", "This planner"), ("Is it sound?", "experimental-design-planner.html", "Experiment Planner")))
    tools = "".join(f'<li><a class="sh-hit" href="{u}" target="_blank" rel="noopener"><b>{n}</b></a><span>{d}</span></li>' for n, u, d in (
        ("Google Colab", "https://colab.research.google.com/", "Online notebooks with limited free accelerators"),
        ("Kaggle Notebooks", "https://www.kaggle.com/code", "Data experiments with limited free GPU time"),
        ("GitHub Codespaces", "https://github.com/features/codespaces", "Cloud coding; use beyond the free quota is charged"),
        ("Jupyter", "https://jupyter.org/", "Notebooks on your own computer"),
        ("Ollama", "https://ollama.com/", "Small AI models on your own computer")))
    return (f'<section class="sh-navigator" id="sh-zero"><h2>Research with zero budget</h2><p>No paid data, software, cloud or new hardware.</p>'
            f'<ul class="sh-kinds">{cards}</ul><div class="sh-zbox"><h3>Plan research within your resources</h3><form>{form}</form>'
            f'<p class="sh-zerocost">Additional research budget <b>$0</b></p>'
            f'<button type="button" class="sh-btn sh-zcopy" id="sh-zero-copy">Copy zero-budget research prompt</button><p class="sh-zai">{ai}</p>'
            f'<p class="sh-status" role="status"></p>'
            f'<details><summary>See the prompt</summary><textarea rows="12" readonly aria-label="Your zero-budget prompt"></textarea></details></div>'
            f'<ol class="sh-five sh-four-steps">{steps}</ol><h3>Free places to run your work</h3><ul class="sh-sources">{tools}</ul>'
            f'<p class="sh-note">Free limits change and are not guaranteed; check each site. Zero budget means careful science, not lower standards. '
            f'Pictures come from the web and belong to their owners.</p></section>')


def ai_pair():
    """ChatGPT and Claude side by side, under a form's copy button."""
    return '<p class="sh-zai">' + "".join(f'<a class="sh-btn sh-ghost" href="{u}" target="_blank" rel="noopener">Open {n}</a>'
                                        for n, u in AI_LINKS if n in ("ChatGPT", "Claude")) + "</p>"


def navigator():
    """"Find your next project": a short form that writes a research prompt, on the Projects page."""
    def radios(name, legend, opts, on):
        items = "".join(f'<label><input type="radio" name="{name}" value="{e(o)}"{" checked" if o == on else ""}> {e(o)}</label>' for o in opts)
        return f'<fieldset><legend>{legend}</legend>{items}</fieldset>'
    def select(name, label, opts):
        return f'<label class="sh-f">{label}<select name="{name}">' + "".join(f"<option>{e(o)}</option>" for o in opts) + "</select></label>"
    def text(name, label, hint):
        return f'<label class="sh-f">{label}<input name="{name}" maxlength="300" placeholder="{hint}"></label>'
    def card(n, control, hint):
        return f'<li><span class="sh-navnum">{n}</span>{control}<small>{hint}</small></li>'
    form = (radios("level", "Your level", ("Undergraduate", "Master's", "PhD"), "Undergraduate")
            + text("interest", "What interests you?", "e.g. AI for farming")
            + text("skills", "What can you do already?", "e.g. basic Python")
            + select("time", "Time you have", ("About 1 month", "About 3 months", "One semester", "A full academic year"))
            + select("hardware", "Computer you can use", ("My own laptop, no graphics card", "Free cloud computing", "My own graphics card", "University servers"))
            + radios("goal", "Your goal", ("Learn a new skill", "Build a portfolio", "Complete a final-year project", "Develop a research proposal"), "Complete a final-year project"))
    flow = (card(1, "<b>My profile</b>", "Fill in the form above.")
            + card(2, "<b>Copy the prompt</b>", "Paste it into your AI, with web search on.")
            + card(3, "<b>My project plan</b>", "Method, experiments and deliverables. Check the links."))
    return (f'<section class="sh-navigator" id="sh-nav"><img class="sh-navpic" src="../assets/theory/project.webp" alt="A compass above a laptop and books" width="1056" height="592">'
            f'<div class="sh-box"><h2>Find your next project</h2><form>{form}</form>'
            f'<button type="button" class="sh-btn sh-wide" id="sh-nav-copy">Copy my project prompt</button>{ai_pair()}'
            f'<p id="sh-nav-status" class="sh-status" role="status"></p>'
            f'<details><summary>See the prompt</summary><textarea id="sh-nav-out" rows="12" readonly aria-label="Your project prompt"></textarea></details></div><ul class="sh-flow">{flow}</ul>'
            f'<p class="sh-note">Your answers stay in this browser. The AI can be wrong: open each link and check the data exists before you start.</p></section>')


def outputs(root, cat):
    """{path: (title, description, body, breadcrumb)} for every hub page."""
    out = {HUB + "index.html": ("Student Hub", "Find your study, project or research problem, use a portable AI workflow and check the result yourself.", home(cat), None)}
    crumbs = [("Student Hub", "index.html")]
    by_id = {c["id"]: c for c in cat["categories"]}
    x = json.loads((root / HUB / "data" / "extras.json").read_text(encoding="utf-8"))
    for c in cat["categories"]:
        if c["id"] == "career":
            body = career_page(root, cat, c)
        elif c["id"] == "write":
            body = write_page(cat, c)
        else:
            body = category(cat, c)
        if c["id"] == "build":
            body = body.replace("<section>", navigator() + "\n<section>", 1)
        if c["id"] == "research":
            body = body.replace("<section", research_navigator() + "\n<section", 1)
        if c["id"] == "learn":
            body = body.replace("<section>", theory() + "\n<section>", 1)
        if c["id"] in PRACTICE:  # after the finder blocks above, so that it stays directly under the header
            head, rest_ = body.split("\n", 1)
            body = head + practice(c["id"]) + "\n" + rest_
        out[f"{HUB}{c['id']}.html"] = (c.get("page_title", c["title"]), c.get("page_description", c["summary"]), body, crumbs)
    out[HUB + "workspace.html"] = ("My Workspace", "Your saved ticks, exercise results and notes, kept in this browser.", workspace_page(cat, x), crumbs)
    out[HUB + "resources.html"] = ("Free research resources", "Free places to find papers, data, computing and software.", resources_page(root, x), crumbs)
    out[HUB + "challenges.html"] = ("Independent Thinking Lab", "Eight short exercises in judging claims and evidence, with answers.", challenges_page(x), crumbs)
    out[HUB + "log.html"] = ("My AI-use log", "Record what you asked AI, what you checked and what you changed.", log_page(), crumbs)
    out[HUB + "examples.html"] = ("Templates and examples", "Blank research templates and one worked example.", examples_page(x), crumbs)
    for w in cat["workflows"]:
        if w["status"] == "published":
            c = by_id[w["category"]]
            body = workflow(root, cat, w)
            if w["id"] == "zero-budget-research-planner":
                assert '<div class="sh-two"' in body
                body = body.replace('<div class="sh-two"', zero_budget() + '\n<div class="sh-two"', 1)
            if w["id"] == "dataset-selector":
                assert '<div class="sh-two"' in body
                body = body.replace('<div class="sh-two"', dataset_finder() + '\n<div class="sh-two"', 1)
            out[f"{HUB}w/{w['id']}.html"] = (w["title"], w["description"], body,
                                              crumbs + [(c["title"], f"{c['id']}.html")])
    return out


def write(path, text, newline):
    data = text.replace("\r\n", "\n").replace("\n", newline).encode("utf-8")
    if not path.exists() or path.read_bytes() != data:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)


def build(root=ROOT):
    root = Path(root)
    cat = load_catalog(root / HUB / "data" / "catalog.json")
    out = outputs(root, cat)
    for rel, (title, desc, body, crumbs) in out.items():
        write(root / rel, page(root, rel, title, desc, body, crumbs), "\n")

    # sitemap: keep the entries and their order, drop hub pages that are gone, add new ones at the end
    urls = [SITE + (HUB if r == HUB + "index.html" else r) for r in out]
    raw = (root / "sitemap.xml").read_bytes().decode("utf-8")
    sm, seen = raw.replace("\r\n", "\n"), set()

    def keep(m):
        u = m.group(1)
        if not u.startswith(SITE + HUB):
            return m.group(0)
        if u not in urls or u in seen:
            return ""
        seen.add(u)
        return m.group(0)
    sm = re.sub(r"  <url>\s*<loc>([^<]*)</loc>.*?</url>\n", keep, sm, flags=re.S)
    sm = sm.replace("</urlset>", "".join(f"  <url>\n    <loc>{u}</loc>\n  </url>\n" for u in urls if u not in seen) + "</urlset>")
    write(root / "sitemap.xml", sm, "\r\n" if "\r\n" in raw else "\n")

    # search index: refresh the hub pages in place; keep categories ("k") and links to a part of a page ("page.html#part")
    idx_path = root / "assets" / "search-index.json"
    old = idx_path.read_text(encoding="utf-8")
    fresh = {}
    for rel, (title, desc, body, _) in out.items():
        text = re.sub(r"<(script|pre)\b.*?</\1>", " ", body, flags=re.S)
        heads = " ".join(html.unescape(re.sub(r"<[^>]+>", "", h)) for h in re.findall(r"<h2[^>]*>(.*?)</h2>", text, re.S))
        text = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", text)).split())
        fresh[rel] = {"u": rel, "t": title, "d": desc, "h": heads, "x": text[:1500], "k": "Student Hub"}
    idx = []
    for x in json.loads(old):
        if x["u"] in fresh:
            idx.append({**fresh.pop(x["u"]), "k": x.get("k", "Student Hub")})
        elif not x["u"].startswith(HUB) or ("#" in x["u"] and x["u"].split("#")[0] in out):
            idx.append(x)
    idx += fresh.values()
    new = json.dumps(idx, ensure_ascii=False, separators=(",", ":"))
    if new != old:
        idx_path.write_bytes(new.encode("utf-8"))
    return list(out)


if __name__ == "__main__":
    for p in build():
        print(p)
