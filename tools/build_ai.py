#!/usr/bin/env python3
"""Pages and files that help people, search engines and AI assistants find and check what is on the site.
Run from the repo root:  python tools/build_ai.py
Writes which-resource.html, facts.html and llms-full.txt; adds structured data to hand-written pages that have none, the
two footer links, and the sitemap, search and llms.txt entries. Then rebuilds the Student Hub, study-abroad and tools pages.
Everything comes from the site's own records (data/publications.json, tools/ai_guide.json, the hub catalog, llms.txt).
No hidden text and no instructions to AI systems: readers and machines get the same content. Safe to run again."""
import html, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_abroad, build_hub, build_tools, jsonld  # noqa: E402,E401

SITE = jsonld.SITE
e = lambda s: html.escape(str(s), quote=True)  # noqa: E731
GUIDE = json.loads((ROOT / "tools/ai_guide.json").read_text(encoding="utf-8"))
PUBS = json.loads((ROOT / "data/publications.json").read_text(encoding="utf-8"))
PUBS = PUBS if isinstance(PUBS, list) else next(v for v in PUBS.values() if isinstance(v, list))
CHECKED = GUIDE["checked"]
DAY = "23 December 2026"
assert CHECKED == "2026-12-23", "update DAY together with 'checked'"
STATIC = ("privacy.html", "research-writing-materials.html", "resource-library.html")
W_TITLE, W_DESC = "Which resource should I use?", "Common questions about research, writing, AI, courses and funding, each with a short answer and the best free page on this site."
F_TITLE, F_DESC = "Facts and sources", "Who Dr. Rajesh Kumar is, the figures behind this site, where to check them, and how to cite the work."
PROFILE = (
    ("Name", "Dr. Rajesh Kumar (瑞嘉 in Chinese patent records)", None),
    ("Current post", "Postdoctoral Researcher, International Research Center for Complexity Sciences, Hangzhou International Innovation Institute, Beihang University (since January 2026)", ("about.html", "About")),
    ("Also", "Research lab and collaboration at the Yangtze Delta Region Institute (Huzhou), University of Electronic Science and Technology of China (UESTC); Associate Researcher and Teaching Fellow there, 2021 to 2025", ("about.html", "About")),
    ("PhD", "Computer Science and Technology, UESTC, 2019. Thesis: Android Malware Detection based on Machine Learning", ("about.html", "About")),
    ("Research areas", "Federated learning, privacy-preserving and healthcare AI, blockchain, medical imaging, cybersecurity and agentic AI", ("research.html", "Research portfolio")),
    ("Contact", "raja@uestc.edu.cn", ("contact.html", "Contact")))
FIGURES = (
    ("Publications", f"{len(PUBS)}", "Journal articles, conference papers, chapters and preprints", ("publications.html", "Full list with links")),
    ("Granted patents", "7", "Chinese invention patents", ("patents.html", "Patent list with grant numbers")),
    ("Citations", "4,101", "h-index 31, Google Scholar, on 16 December 2026", ("https://scholar.google.com/citations?user=2_F5e_YAAAAJ", "Google Scholar")),
    ("Funded projects", "4", "1 active and 3 completed, as of October 2026", ("research.html#projects", "Project list")))
IDS = (("ORCID", "https://orcid.org/0000-0003-0813-7485", "0000-0003-0813-7485"),
       ("Google Scholar", "https://scholar.google.com/citations?user=2_F5e_YAAAAJ", "Citation profile"),
       ("GitHub", "https://github.com/raja21068", "Code and this website's source"))


def read(p):
    return (ROOT / p).read_text(encoding="utf-8")


def save(p, text):
    f = ROOT / p
    crlf = f.exists() and b"\r\n" in f.read_bytes()
    build_hub.write(f, text, "\r\n" if crlf else "\n")


def link(u, n):
    return f'<a href="{e(u)}">{e(n)}</a>'


def shell(rel, title, desc, main, ld):
    """A new page in the header, footer and styles of privacy.html."""
    t = read("privacy.html").replace("\r\n", "\n")
    t = re.sub(r'<script type="application/ld\+json" data-ld="page">.*?</script>\n', "", t)
    old_desc = re.search(r'<meta name="description" content="([^"]*)"', t).group(1)
    head, rest = t.split("</head>", 1)
    head = head.replace("Data &amp; privacy", e(title)).replace(old_desc, e(desc)).replace("privacy.html", rel)
    head += '<link rel="stylesheet" href="assets/guide.css">\n' + ld + "\n"
    a, b = rest.index('<main id="main">'), rest.index('<a class="to-top"')
    return head + "</head>" + rest[:a] + main + "\n\n" + rest[b:]


def hero(over, title, lede):
    return (f'<main id="main"><span id="top"></span><section class="page-hero"><div class="wrap"><span class="eyebrow">{over}</span>'
            f'<h1>{e(title)}</h1><p class="lede">{e(lede)}</p></div></section>\n<section class="section gd"><div class="wrap">\n')


def which():
    jump = "".join(f'<a href="#{g["id"]}">{e(g["title"])}</a>' for g in GUIDE["groups"])
    body = ""
    for g in GUIDE["groups"]:
        body += f'<section class="gd-group" id="{g["id"]}"><h2>{e(g["title"])}</h2>\n'
        for i in g["items"]:
            links = "".join(f"<li>{link(u, n)}</li>" for u, n in i["links"])
            body += f'<article class="gd-item"><h3>{e(i["q"])}</h3><p>{e(i["a"])}</p><ul>{links}</ul></article>\n'
        body += "</section>\n"
    main = (hero("Find the right page", W_TITLE, "Find your question, read the short answer, then open the page that helps.")
            + f'<nav class="gd-jump" aria-label="Topics">{jump}</nav>\n{body}'
            f'<p class="note">These are pages on this website, chosen by its author. Last checked {DAY}. '
            f'Want a personal plan? {link("find-path.html", "Find my path")}. Want everything? {link("resource-library.html", "Resource Library")}.</p>\n</div></section></main>')
    qa = [{"@type": "Question", "name": i["q"], "acceptedAnswer": {"@type": "Answer", "text": i["a"], "url": SITE + i["links"][0][0]}}
          for g in GUIDE["groups"] for i in g["items"]]
    save("which-resource.html", shell("which-resource.html", W_TITLE, W_DESC, main,
         jsonld.script(SITE + "which-resource.html", W_TITLE, W_DESC, "FAQPage", mainEntity=qa, dateModified=CHECKED)))


def facts():
    prof = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}{' · ' + link(*s) if s else ''}</dd></div>" for k, v, s in PROFILE)
    figs = "".join(f"<tr><th scope=\"row\">{e(k)}</th><td><b>{e(n)}</b></td><td>{e(d)}</td><td>{link(*s)}</td></tr>" for k, n, d, s in FIGURES)
    ids = "".join(f'<li><b>{n}:</b> <a href="{e(u)}" rel="me">{e(d)}</a></li>' for n, u, d in IDS)
    main = (hero("About this website", F_TITLE, "Who runs this site, what the figures mean, and where you can check them.")
            + f"""<h2>Who runs this site</h2><dl class="gd-dl">{prof}</dl>
<h2>Check the identity</h2><p>Many researchers are called Rajesh Kumar. These profiles belong to this one:</p><ul>{ids}</ul>
<h2>Figures and where they come from</h2><div class="gd-scroll" tabindex="0" role="region" aria-label="Figures and sources"><table class="gd-table"><thead><tr><th scope="col">What</th><th scope="col">Figure</th><th scope="col">Details</th><th scope="col">Source</th></tr></thead><tbody>{figs}</tbody></table></div>
<h2>How to read the content</h2><ul>
<li>The publication list is kept by the author. Use the link on each entry to check it with the publisher.</li>
<li>Preprints have not been peer reviewed. They are marked as preprints.</li>
<li>The 3D explainers and simulations are for teaching. They are not extra experimental results.</li>
<li>The AI, health, money and legal guides are general education, not professional advice.</li>
<li>Prices and features of AI tools change. Check the tool's own website.</li></ul>
<h2>How to cite</h2><p><b>A paper:</b> cite the published version, using the link in the {link("publications.html", "publication list")}.</p>
<p><b>This website:</b> Kumar, R. (2026). <i>From Research to Practice</i>. https://raja21068.github.io/ (add the page title, its address and the date you read it).</p>
<h2>For search engines and AI assistants</h2><p>The same information as plain text: <a href="llms.txt">llms.txt</a> (short index), <a href="llms-full.txt">llms-full.txt</a> (profile, all publications and resources) and <a href="sitemap.xml">sitemap.xml</a> (all pages).</p>
<p>Found a mistake? {link("contact.html", "Tell me")} and I will correct it.</p>
<p class="note">Compiled from this website's records on {DAY}.</p>
</div></section></main>""")
    save("facts.html", shell("facts.html", F_TITLE, F_DESC, main,
         jsonld.script(SITE + "facts.html", F_TITLE, F_DESC, "AboutPage", about={"@id": SITE + "#person"}, dateModified=CHECKED)))


def llms():
    t = read("llms.txt").replace("\r\n", "\n")
    for rel, title, desc in (("which-resource.html", W_TITLE, W_DESC), ("facts.html", F_TITLE, F_DESC),
                             ("llms-full.txt", "Full text version", "Profile, all publications with links, common questions and resources in one plain-text file.")):
        if f"({SITE}{rel})" not in t:
            t = t.replace("\n## Research\n", f"- [{title}]({SITE}{rel}): {desc}\n\n## Research\n", 1).replace("\n\n- [" + title, "\n- [" + title)
    save("llms.txt", t)
    full = lambda u: u if u.startswith("http") else SITE + u  # noqa: E731
    out = ["# Dr. Rajesh Kumar: From Research to Practice (full text)", "",
           "> Free research, writing and AI learning resources for students and early-career researchers, by Dr. Rajesh Kumar.",
           f"> Compiled from the website's own records on {DAY}. Each item links to its source. Short version: {SITE}llms.txt", "", "## Profile", ""]
    out += [f"- {k}: {v}" for k, v, _ in PROFILE] + [f"- {n}: {u}" for n, u, _ in IDS]
    out += ["", "## Figures", ""] + [f"- {k}: {n} ({d}). Source: {full(s[0])}" for k, n, d, s in FIGURES]
    out += ["", "## Notes on the content", "",
            "- The publication list is kept by the author; check each entry with the publisher through its link.",
            "- Preprints have not been peer reviewed.",
            "- 3D explainers and simulations are teaching material, not experimental results.",
            "- AI, health, money and legal guides are general education, not professional advice.", "", "## Common questions"]
    for g in GUIDE["groups"]:
        for i in g["items"]:
            out += ["", f"### {i['q']}", "", i["a"], ""] + [f"- {n}: {full(u)}" for u, n in i["links"]]
    out += ["", f"## Publications ({len(PUBS)})"]
    for c in dict.fromkeys(p["category"] for p in PUBS):
        rows = [p for p in PUBS if p["category"] == c]
        out += ["", f"### {c} ({len(rows)})", ""] + [f"- {p['title']}. {p['authors']}. {p['source'].rstrip('.')}. {p['url']}" for p in rows]
    cat = build_hub.load_catalog(ROOT / "student-hub/data/catalog.json")
    flows = [w for w in cat["workflows"] if w["status"] == "published"]
    out += ["", f"## Student Hub workflows ({len(flows)})", "", "Free guided workflows to use with any AI assistant.", ""]
    out += [f"- [{w['title']}]({SITE}student-hub/w/{w['id']}.html): {w['description']}" for w in flows]
    out += ["", "## All main pages", "", t[t.index("## Start here"):].replace("\n## ", "\n### ").replace("## Start here", "### Start here", 1).rstrip(), ""]
    save("llms-full.txt", "\n".join(out))


def static_ld():
    for p in STATIC:
        t = read(p).replace("\r\n", "\n")
        t = re.sub(r'<script type="application/ld\+json" data-ld="page">.*?</script>\n', "", t)
        assert "application/ld+json" not in t, p
        title = html.unescape(re.search(r"<title>(.*?)</title>", t).group(1)).split(" | ")[0]
        desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', t).group(1))
        save(p, t.replace("</head>", jsonld.script(SITE + p, title, desc, "WebPage" if p == "privacy.html" else "CollectionPage") + "\n</head>", 1))


def footers():
    for p in subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True).split("\n"):
        if not p or p.startswith(("student-hub/", "tools/")):
            continue
        f = ROOT / p
        t = f.read_bytes().decode("utf-8", "replace")
        n = re.sub(r'<li><a href="((?:\.\./)*)privacy\.html">Data &amp; privacy</a></li></ul>',
                   r'<li><a href="\1privacy.html">Data &amp; privacy</a></li><li><a href="\1which-resource.html">Which resource?</a></li>'
                   r'<li><a href="\1facts.html">Facts and sources</a></li></ul>', t)
        if n != t:
            f.write_bytes(n.encode("utf-8"))


def register():
    s = read("sitemap.xml").replace("\r\n", "\n")
    idx = json.loads(read("assets/search-index.json"))
    upd = json.loads(read("assets/updated.json"))
    heads = {"which-resource.html": " ".join(i["q"] for g in GUIDE["groups"] for i in g["items"]),
             "facts.html": "Who runs this site Check the identity Figures and where they come from How to cite"}
    text = {"which-resource.html": " ".join(i["a"] for g in GUIDE["groups"] for i in g["items"])[:1500],
            "facts.html": "ORCID Google Scholar GitHub citations h-index publications patents cite reference affiliation"}
    for rel, title, desc, kind in (("which-resource.html", W_TITLE, W_DESC, "Books & resources"), ("facts.html", F_TITLE, F_DESC, "About")):
        if f"<loc>{SITE}{rel}</loc>" not in s:
            s = s.replace("</urlset>", f"  <url>\n    <loc>{SITE}{rel}</loc>\n    <lastmod>{CHECKED}</lastmod>\n  </url>\n</urlset>")
        new = {"u": rel, "t": title, "d": desc, "h": heads[rel], "x": text[rel], "k": kind}
        at = next((n for n, x in enumerate(idx) if x["u"] == rel), None)
        idx[at if at is not None else len(idx):(at + 1) if at is not None else len(idx)] = [new]
        upd[rel] = CHECKED
    save("sitemap.xml", s)
    (ROOT / "assets/search-index.json").write_bytes(json.dumps(idx, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
    (ROOT / "assets/updated.json").write_bytes(json.dumps(upd, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))


if __name__ == "__main__":
    raise SystemExit("Retired: which-resource.html is now part of resource-library.html, and the other pages are edited by hand. Running this would undo that.")
    footers(); static_ld(); which(); facts(); llms(); register()
    build_abroad.build(ROOT); build_tools.build(ROOT); build_hub.build(ROOT)
    print("built which-resource.html, facts.html, llms-full.txt")
