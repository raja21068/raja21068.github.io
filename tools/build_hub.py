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
SITE = "https://raja21068.github.io/"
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
    script = re.sub(r"var here=.*?;\n", "var here='-';\n", script, count=1)
    header = header.replace('class="mega-trigger" type="button" aria-expanded="false" aria-controls="mega-hub"',
                            'class="mega-trigger active" aria-current="page" type="button" aria-expanded="false" aria-controls="mega-hub"')
    return relink(header, up), relink(t[start:end], up), script


BAR = (("Study &amp; Learn", "learn.html"), ("Projects", "build.html"), ("Research", "research.html"),
       ("Resources", "resources.html"), ("Practice", "challenges.html"), ("My Workspace", "workspace.html"))
ART = {"hero": (353, 392), "research": (374, 177), "paper": (300, 171), "learn": (466, 253), "build": (397, 272), "write": (424, 207), "check": (423, 203), "career": (442, 207)}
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
<script defer src="{hub}assets/hub.js"></script>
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


def home(cat):
    tiles = "".join(f'<li><a href="{h}">{icon(i)}<span>{n}</span></a></li>' for i, n, h in TILES)
    cats = "".join(card(f"{c['id']}.html", c["title"], c["summary"]) for c in cat["categories"])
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
<section aria-labelledby="sh-cats"><h2 id="sh-cats">Browse by need</h2><ul class="sh-grid sh-three">{cats}</ul></section>
<section><p class="sh-note">Use the AI you already have, then check the result yourself. Also on this site:
<a href="../solve.html">Discover &amp; Solve</a> and <a href="../fast-ai.html">Fast AI guides</a>.</p></section>
<script type="application/json" id="sh-data">{data}</script>"""


def category(cat, c):
    over = f'<span class="sh-over">{e(c["over"])}</span>' if "over" in c else ""
    head = f'<div>{over}<h1>{e(c["title"])}</h1><p class="sh-lede">{e(c.get("lede", c["summary"]))}</p></div>'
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


def resources_page(x):
    kinds = list(dict.fromkeys(r["type"] for r in x["resources"]))
    out = [f'<div class="sh-head"><div><span class="sh-over">Resources</span><h1>Free research resources</h1>'
           f'<p class="sh-lede">Places to find papers, data, computing and software without paying. Free limits and terms change, so check them on each site.</p></div>{art("research", "")}</div>',
           f'<p><a class="sh-hit" href="examples.html">Templates and examples</a></p>']
    for k in kinds:
        items = ""
        for r in x["resources"]:
            if r["type"] == k:
                note = f'Link loaded on {x["checked_on"]}.' if r["checked"] else "Link not checked: the site blocks automatic checks."
                items += card(r["url"], r["name"], r["text"], f'<p class="sh-out">{e(note)}</p>')
        out.append(f'<section><h2>{e(k)}</h2><ul class="sh-grid">{items}</ul></section>')
    out.append('<section><p class="sh-note">Sheets and templates from this site are on <a href="../free-resources.html">the free downloads page</a>.</p></section>')
    return "\n".join(out)


def challenges_page(x):
    items = ""
    for n, q in enumerate(x["labs"], 1):
        opts = "".join(f'<label class="sh-hit sh-opt"><input type="radio" name="{e(q["id"])}" value="{i}"> <span>{e(o)}</span></label>'
                       for i, o in enumerate(q["options"]))
        items += (f'<li class="sh-card sh-lab" data-lab="{e(q["id"])}" data-answer="{q["answer"]}"><h2>{n}. {e(q["title"])}</h2>'
                  f'<pre class="sh-src">{e(q["source"])}</pre><fieldset><legend>{e(q["question"])}</legend>{opts}</fieldset>'
                  f'<button type="button" class="sh-btn sh-check" hidden>Check answer</button><p class="sh-verdict sh-status" role="status"></p>'
                  f'<details><summary>Show the answer and why</summary><p><b>{e(q["options"][q["answer"]])}</b></p><p>{e(q["why"])}</p></details></li>')
    return (f'<div class="sh-head"><div><span class="sh-over">Practice</span><h1>Check claims yourself</h1>'
            f'<p class="sh-lede">Five short exercises with known answers. No AI needed: this is the judgement you use on AI answers.</p>'
            f'<p id="sh-score" class="sh-status" role="status"></p></div>{art("check", "")}</div><ul class="sh-qs">{items}</ul>')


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


def opportunities(x):
    items = "".join(card(o["url"], o["name"], o["text"], f'<p class="sh-out">{e("Link loaded on " + x["checked_on"] + "." if o["checked"] else "Link not checked: our automatic check could not load it.")}</p>')
                    for o in x["opportunities"])
    return ('<section><h2>Official places to look</h2><p class="sh-note">These are official sites, not listings from us. '
            'Dates, eligibility and amounts change: read them there, and never pay anyone who promises a scholarship.</p>'
            f'<ul class="sh-grid">{items}</ul></section>')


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
<section><h2>Keep a copy</h2><p>Browsers can clear this data. Export a file to keep it or move it to another device.</p>
<div class="sh-row"><button type="button" class="sh-btn" id="sh-export">Export</button>
<label class="sh-btn sh-ghost" for="sh-import">Import a file</label><input type="file" id="sh-import" accept="application/json,.json" class="sh-file-in">
<button type="button" class="sh-btn sh-ghost" id="sh-reset">Reset</button></div>
<p id="sh-work-status" class="sh-status" role="status"></p></section>
</div>
<script type="application/json" id="sh-info">{data}</script>"""


def outputs(root, cat):
    """{path: (title, description, body, breadcrumb)} for every hub page."""
    out = {HUB + "index.html": ("Student Hub", "Find your study, project or research problem, use a portable AI workflow and check the result yourself.", home(cat), None)}
    crumbs = [("Student Hub", "index.html")]
    by_id = {c["id"]: c for c in cat["categories"]}
    x = json.loads((root / HUB / "data" / "extras.json").read_text(encoding="utf-8"))
    for c in cat["categories"]:
        body = category(cat, c)
        if c["id"] == "career":
            body += opportunities(x)
        out[f"{HUB}{c['id']}.html"] = (c["title"], c["summary"], body, crumbs)
    out[HUB + "workspace.html"] = ("My Workspace", "Your saved ticks, exercise results and notes, kept in this browser.", workspace_page(cat, x), crumbs)
    out[HUB + "resources.html"] = ("Free research resources", "Free places to find papers, data, computing and software.", resources_page(x), crumbs)
    out[HUB + "challenges.html"] = ("Check claims yourself", "Five short exercises in judging claims, with answers.", challenges_page(x), crumbs)
    out[HUB + "examples.html"] = ("Templates and examples", "Blank research templates and one worked example.", examples_page(x), crumbs)
    for w in cat["workflows"]:
        if w["status"] == "published":
            c = by_id[w["category"]]
            out[f"{HUB}w/{w['id']}.html"] = (w["title"], w["description"], workflow(root, cat, w),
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

    urls = [SITE + (HUB if r == HUB + "index.html" else r) for r in out]
    sm = (root / "sitemap.xml").read_bytes().decode("utf-8").replace("\r\n", "\n")
    sm = re.sub(r"  <url>\s*<loc>" + re.escape(SITE + HUB) + r"[^<]*</loc>\s*</url>\n", "", sm)
    sm = sm.replace("</urlset>", "".join(f"  <url>\n    <loc>{u}</loc>\n  </url>\n" for u in urls) + "</urlset>")
    write(root / "sitemap.xml", sm, "\r\n")

    idx_path = root / "assets" / "search-index.json"
    old = idx_path.read_text(encoding="utf-8")
    idx = [x for x in json.loads(old) if not x["u"].startswith(HUB)]
    for rel, (title, desc, body, _) in out.items():
        text = re.sub(r"<(script|pre)\b.*?</\1>", " ", body, flags=re.S)
        heads = " ".join(html.unescape(re.sub(r"<[^>]+>", "", h)) for h in re.findall(r"<h2[^>]*>(.*?)</h2>", text, re.S))
        text = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", text)).split())
        idx.append({"u": rel, "t": title, "d": desc, "h": heads, "x": text[:1500]})
    new = json.dumps(idx, ensure_ascii=False, separators=(",", ":"))
    if new != old:
        idx_path.write_bytes(new.encode("utf-8"))
    return list(out)


if __name__ == "__main__":
    for p in build():
        print(p)
