#!/usr/bin/env python3
"""Publication library checks: data integrity + browser behaviour. Run from repo root."""
import functools, http.server, json, re, socketserver, sys, threading, collections
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
fails = []
def fail(m): fails.append(m)
d = json.load(open(ROOT / "data/publications.json", encoding="utf-8"))
if len(d) != 78: fail(f"expected 78 records, got {len(d)}")
c = collections.Counter(x["category"] for x in d)
if dict(c) != {"Journal articles": 47, "Conference papers": 19, "Preprints": 6, "Other peer-reviewed articles": 5, "Book chapters": 1}: fail(f"category counts {dict(c)}")
tt = collections.Counter(re.sub(r"\W+", " ", x["title"].lower()).strip() for x in d)
dups = [k for k, v in tt.items() if v > 1]
if dups: fail(f"duplicate titles: {dups}")
# Known data questions for the owner to confirm (reported in docs/CONTENT_AUDIT.md; records are NOT altered here)
KNOWN_NO_AUTHOR = {"Modelling Choice Selection System of a Public Sector General University in Pakistan"}
KNOWN_HTTP = {"Optimizing a Deep Learning Model in Order to Have a Robust Neural Network Topology"}
for x in d:
    if "Rajesh Kumar" not in x["authors"] and x["title"] not in KNOWN_NO_AUTHOR: fail(f"author missing: {x['title'][:50]}")
    if not x["url"].startswith("https://") and x["title"] not in KNOWN_HTTP: fail(f"url: {x['title'][:50]}")
html = (ROOT / "publications.html").read_text(encoding="utf-8")
if html.count('"@type": "ScholarlyArticle"') != 78 and html.count('"@type":"ScholarlyArticle"') != 78 and len(re.findall(r'"@type": ?"ScholarlyArticle"', html)) != 78: fail("ScholarlyArticle count != 78")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT))); P = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, permissions=["clipboard-read", "clipboard-write"])
    pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{P}/publications.html", wait_until="load"); pg.wait_for_timeout(300)
    vis = lambda: pg.evaluate("[...document.querySelectorAll('#papers tbody tr')].filter(r=>!r.hidden&&r.style.display!='none').length")
    if vis() != 78: fail(f"initial visible {vis()}")
    pg.fill("#search", "federated"); pg.wait_for_timeout(200)
    n = vis()
    if not 5 <= n <= 20: fail(f"federated search gave {n}")
    if "q=federated" not in pg.url: fail("URL state not updated: " + pg.url)
    if pg.get_attribute(".pub-topics button[data-kw=federated]", "aria-pressed") != "true": fail("topic chip not pressed")
    pg.click(".pub-reset"); pg.wait_for_timeout(200)
    if vis() != 78 or "?" in pg.url: fail("reset failed")
    pg.click(".pub-topics button[data-kw=blockchain]"); pg.wait_for_timeout(200)
    if pg.input_value("#search") != "blockchain" or vis() < 10: fail("blockchain chip")
    pg.goto(f"http://127.0.0.1:{P}/publications.html?q=agent&year=2026", wait_until="load"); pg.wait_for_timeout(300)
    if pg.input_value("#search") != "agent" or pg.input_value("#year") != "2026" or not 1 <= vis() <= 6: fail(f"deep-link state restore: {vis()}")
    pg.goto(f"http://127.0.0.1:{P}/publications.html", wait_until="load"); pg.wait_for_timeout(300)
    box = pg.locator(".bib").first.bounding_box()
    if box["height"] < 44: fail(f"bib button {box}")
    pg.locator(".bib").first.click(); pg.wait_for_timeout(300)
    clip = pg.evaluate("navigator.clipboard.readText()")
    if not (clip.startswith("@article{") and "title = {" in clip and "doi = {10.1016/j.bej.2026.110407}" in clip and clip.count("{") == clip.count("}")): fail("BibTeX content: " + clip[:200])
    for i in (0, 4, 30, 77):
        bt = pg.evaluate(f"window.__pubsBibtex({i})")
        if bt.count("{") != bt.count("}") or not re.match(r"@\w+\{[a-z]+\d{4}[a-z]+,", bt): fail(f"bibtex {i} malformed: {bt[:80]}")
    sw = pg.evaluate("document.documentElement.scrollWidth")
    if sw > 391: fail(f"overflow {sw}")
    pg.goto(f"http://127.0.0.1:{P}/journal-papers.html", wait_until="load"); pg.wait_for_timeout(300)
    if pg.locator(".bib").count() != 47: fail(f"journal bib buttons {pg.locator('.bib').count()}")
    if errs: fail(f"page errors {errs}")
    pg.screenshot(path=str(ROOT / "docs/screenshots/after_journal-papers_390.png"))
    pg.goto(f"http://127.0.0.1:{P}/publications.html", wait_until="load"); pg.wait_for_timeout(300)
    pg.screenshot(path=str(ROOT / "docs/screenshots/after_publications_library_390.png"))
    b.close()
print(json.dumps({"failures": fails}, indent=1)); sys.exit(1 if fails else 0)
