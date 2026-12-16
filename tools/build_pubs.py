#!/usr/bin/env python3
"""Extract the 78 records of publications.html into data/publications.json and refresh the managed
ScholarlyArticle JSON-LD block in publications.html. Also wires assets/pubs.{css,js} into the 6 table pages.
Fields are copied verbatim from the page; nothing is inferred except `doi` (taken from a doi.org link)."""
import json, re, html
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
BASE = "https://raja21068.github.io/"
strip = lambda s: html.unescape(re.sub(r"<[^>]+>", "", s)).strip()
p = ROOT / "publications.html"; t = p.read_text(encoding="utf-8")
recs = []
for r in re.findall(r"<tr data-category.*?</tr>", t, re.S):
    cat = re.search(r'data-category="([^"]*)"', r).group(1)
    g = lambda pat: (re.search(pat, r, re.S) or [None, ""])[1]
    href = g(r'class="outlink" href="([^"]+)"')
    doi = re.search(r"doi\.org/(.+)$", href)
    recs.append({"title": strip(g(r'class="papertitle">(.*?)</div>')), "authors": strip(g(r'class="authors">(.*?)</div>')),
                 "category": cat, "source": strip(g(r'class="source"[^>]*>(.*?)</td>')), "year": int(re.search(r'data-year="(\d+)"', r).group(1)),
                 "author_order": strip(g(r'class="position"[^>]*>(.*?)</td>')), "url": html.unescape(href), "doi": doi.group(1) if doi else None})
assert len(recs) == 78, len(recs)
(ROOT / "data").mkdir(exist_ok=True)
(ROOT / "data" / "publications.json").write_text(json.dumps(recs, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
items = []
for i, x in enumerate(recs, 1):
    a = {"@type": "ScholarlyArticle", "headline": x["title"], "datePublished": str(x["year"]),
         "author": [{"@type": "Person", "name": n.strip()} for n in re.split(r",\s*(?:and\s+)?|\s+and\s+", x["authors"]) if n.strip()],
         "isPartOf": {"@type": "Periodical", "name": x["source"].split(",")[0]}}
    if x["url"]: a["url"] = x["url"]
    if x["doi"]: a["identifier"] = {"@type": "PropertyValue", "propertyID": "DOI", "value": x["doi"]}
    items.append({"@type": "ListItem", "position": i, "item": a})
ld = json.dumps({"@context": "https://schema.org", "@type": "ItemList", "name": "Publications of Rajesh Kumar", "numberOfItems": len(items), "itemListElement": items}, ensure_ascii=False)
t = re.sub(r"<!-- pubs-ld:begin -->.*?<!-- pubs-ld:end -->\s*", "", t, flags=re.S)
t = t.replace("</head>", f'<!-- pubs-ld:begin -->\n<script type="application/ld+json">{ld}</script>\n<!-- pubs-ld:end -->\n</head>', 1)
p.write_text(t, encoding="utf-8", newline="")
for f in ["publications", "journal-papers", "conference-papers", "other-articles", "book-chapter", "preprints"]:
    q = ROOT / f"{f}.html"; s = q.read_text(encoding="utf-8")
    s = re.sub(r'\s*<link rel="stylesheet" href="assets/pubs\.css">', "", s); s = re.sub(r'\s*<script defer src="assets/pubs\.js"></script>', "", s)
    s = s.replace("</head>", '<link rel="stylesheet" href="assets/pubs.css">\n</head>', 1).replace("</body>", '<script defer src="assets/pubs.js"></script>\n</body>', 1)
    q.write_text(s, encoding="utf-8", newline="")
print("records", len(recs), "with doi", sum(1 for x in recs if x["doi"]), "no url", sum(1 for x in recs if not x["url"]))
