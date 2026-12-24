#!/usr/bin/env python3
"""Regression checks for the static site. Run from repo root:  python tests/site_checks.py [--shots DIR]
Serves the repo on a random local port (no external server needed) and checks:
  static : canonical/og/hreflang/sitemap/robots/titles/descriptions, no /raja/ references, internal link targets
  browser: horizontal overflow at 11 widths, bottom-nav presence/absence, More sheet behaviour, touch targets,
           console errors, failed local requests
Exit code 1 on any failure; a JSON summary is printed at the end.
"""
import http.server, json, re, socketserver, subprocess, sys, threading, functools
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://raja21068.github.io/"
SHOTS = None
if "--shots" in sys.argv:
    SHOTS = Path(sys.argv[sys.argv.index("--shots") + 1]); SHOTS.mkdir(parents=True, exist_ok=True)

pages = [p for p in subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True).split() if p != "404.html" and not p.startswith("tools/")]  # 404 is noindex, served at any depth; tools/ holds build files
pages = [p for p in pages if not re.fullmatch(r"google[0-9a-f]+\.html", p)]  # Search Console verification file, not a page
pages = [p for p in pages if not re.search(r'<meta name="robots" content="[^"]*noindex', (ROOT / p).read_text(encoding="utf-8"))]  # noindex pages stay out of the sitemap
moved = [p for p in pages if 'http-equiv="refresh"' in (ROOT / p).read_text(encoding="utf-8")]  # old addresses that only forward
pages = [p for p in pages if p not in moved]
fails, notes = [], []
def fail(m): fails.append(m)
for p in moved:
    t = (ROOT / p).read_text(encoding="utf-8")
    to = re.search(r'http-equiv="refresh" content="0; url=([^"#]+)#([^"]+)"', t)
    dest = (ROOT / p).parent / to[1] if to else None
    if not to or not dest.exists() or f'id="{to[2]}"' not in dest.read_text(encoding="utf-8"): fail(f"{p}: forwards to a missing place")
    if BASE + p in (ROOT / "sitemap.xml").read_text(encoding="utf-8"): fail(f"{p}: forwarding page in the sitemap")

# ---------------- static ----------------
def url_for(rel):
    if rel == "index.html": return BASE
    if rel.endswith("/index.html"): return BASE + rel[:-10]
    return BASE + rel

titles, descs = {}, {}
for rel in pages:
    t = (ROOT / rel).read_text(encoding="utf-8")
    if "/raja/" in t and "raja21068.github.io/raja" in t: fail(f"{rel}: still references /raja/")
    c = re.findall(r'<link rel="canonical" href="([^"]+)"', t)
    if len(c) != 1: fail(f"{rel}: {len(c)} canonical tags")
    elif c[0] != url_for(rel): fail(f"{rel}: canonical {c[0]} != {url_for(rel)}")
    for prop in ("og:url", "og:image", "twitter:image"):
        m = re.findall(r'(?:property|name)="%s" content="([^"]+)"' % prop, t)
        if len(m) != 1: fail(f"{rel}: {len(m)} {prop}")
        elif not m[0].startswith("https://"): fail(f"{rel}: {prop} not absolute: {m[0]}")
    ti = re.search(r"<title>(.*?)</title>", t, re.S).group(1).strip()
    d = re.findall(r'<meta name="description" content="([^"]+)"', t)
    if len(d) != 1: fail(f"{rel}: {len(d)} meta descriptions")
    titles.setdefault(ti, []).append(rel); descs.setdefault(d[0] if d else "", []).append(rel)
    if t.count("<h1") != 1: notes.append(f"{rel}: {t.count('<h1')} <h1> elements")
    # hreflang reciprocity
    hl = dict(re.findall(r'hreflang="([^"]+)" href="([^"]+)"', t))
    if hl:
        for lang, href in hl.items():
            if lang == "x-default": continue
            target = href.replace(BASE, "") or "index.html"
            tp = ROOT / target
            if not tp.exists(): fail(f"{rel}: hreflang {lang} -> missing {href}"); continue
            tt = tp.read_text(encoding="utf-8")
            back = dict(re.findall(r'hreflang="([^"]+)" href="([^"]+)"', tt))
            if back != hl: fail(f"{rel}: hreflang set not reciprocal with {target}")
            if lang == "zh-CN" and not re.search(r'<html lang="zh', tt): fail(f"{target}: not lang zh")
for k, v in titles.items():
    if len(v) > 1: fail(f"duplicate title {k!r}: {v}")
for k, v in descs.items():
    if len(v) > 1: fail(f"duplicate description: {v}")

sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
locs = re.findall(r"<loc>([^<]+)</loc>", sm)
for u in locs:
    rel = u.replace(BASE, "") or "index.html"
    if rel.endswith("/"): rel += "index.html"
    if not (ROOT / rel).exists(): fail(f"sitemap: {u} has no file")
    if "/raja/" in u: fail(f"sitemap: {u}")
if len(set(locs)) != len(locs): fail("sitemap: duplicate loc")
for rel in pages:
    if url_for(rel) not in locs: fail(f"sitemap missing {rel}")
rb = (ROOT / "robots.txt").read_text() if (ROOT / "robots.txt").exists() else ""
if f"Sitemap: {BASE}sitemap.xml" not in rb: fail("robots.txt missing sitemap line")
if not (ROOT / "404.html").exists(): fail("404.html missing")

# internal link / asset targets
missing = set()
for rel in pages:
    t = (ROOT / rel).read_text(encoding="utf-8")
    for m in re.finditer(r'(?:href|src)="([^"#?][^"]*)"', t):
        u = m.group(1)
        if re.match(r"(https?:|mailto:|tel:|data:|javascript:|//)", u): continue
        tgt = (ROOT / rel).parent / unquote(u.split("#")[0].split("?")[0])
        if u.startswith("/"): tgt = ROOT / unquote(u[1:].split("#")[0])
        if tgt.is_dir(): tgt = tgt / "index.html"
        if not tgt.exists(): missing.add(f"{rel} -> {u}")
for m in sorted(missing): fail(f"broken internal link: {m}")

# ---------------- browser ----------------
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT)))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
LOC = f"http://127.0.0.1:{port}/"

WIDTHS = [320, 360, 375, 390, 412, 430, 480, 768, 1024, 1440, 1920]
KEY = ["index.html", "books.html", "lecture-books.html", "learning-paths.html", "agentic-lab.html", "about.html", "research.html", "publications.html", "journal-papers.html", "Research_Lab/index.html",
       "teaching.html", "collaborate.html", "contact.html", "cn.html", "cn-research.html", "Research_Lab/case-studies/researchledger.html"]
browser_res = {"overflow": [], "console_errors": [], "failed_requests": []}
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for rel in KEY:
            for w in WIDTHS:
                ctx = b.new_context(viewport={"width": w, "height": 800}, is_mobile=w < 800, has_touch=w < 800)
                pg = ctx.new_page()
                errs = []
                pg.on("console", lambda m, errs=errs: errs.append(m.text) if m.type == "error" else None)
                pg.on("requestfailed", lambda r, rel=rel: browser_res["failed_requests"].append((rel, r.url)) if LOC in r.url else None)
                pg.goto(LOC + rel, wait_until="load"); pg.wait_for_timeout(250)
                d = pg.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})")
                if d["sw"] > d["cw"] + 1: browser_res["overflow"].append((rel, w, d["sw"]))
                has = pg.locator(".bnav").count() and pg.locator(".bnav").is_visible()
                if w <= 820 and not has: fail(f"{rel}@{w}: bottom nav missing")
                if w > 820 and has: fail(f"{rel}@{w}: bottom nav visible on desktop")
                if w in (390, 1440) and SHOTS: pg.screenshot(path=str(SHOTS / f"{rel.replace('/', '_')}_{w}.png"))
                for e in errs:
                    if "fonts.g" not in e and "ERR_" not in e and "Failed to load resource" not in e: browser_res["console_errors"].append((rel, w, e[:140]))
                ctx.close()
        # More sheet behaviour on mobile
        ctx = b.new_context(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True)
        pg = ctx.new_page(); pg.goto(LOC + "index.html", wait_until="load")
        sheet = pg.locator("#bn-sheet"); more = pg.locator("#bn-more")
        boxes = pg.evaluate("[...document.querySelectorAll('.bnav a,.bnav button')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
        if any(w < 44 or h < 44 for w, h in boxes): fail(f"touch target <44px: {boxes}")
        more.click(); pg.wait_for_timeout(350)
        if "open" not in (sheet.get_attribute("class") or ""): fail("More sheet did not open")
        if more.get_attribute("aria-expanded") != "true": fail("aria-expanded not true")
        if pg.evaluate("document.activeElement.className") != "x": fail("focus not moved into sheet")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(350)
        if "open" in (sheet.get_attribute("class") or ""): fail("Esc did not close sheet")
        more.click(); pg.wait_for_timeout(300); pg.go_back(); pg.wait_for_timeout(350)
        if "open" in (sheet.get_attribute("class") or ""): fail("browser Back did not close sheet")
        if not pg.url.endswith("index.html"): fail("Back navigated away from page: " + pg.url)
        more.click(); pg.wait_for_timeout(300); pg.mouse.click(190, 40); pg.wait_for_timeout(350)
        if "open" in (sheet.get_attribute("class") or ""): fail("backdrop tap did not close sheet")
        # keyboard focus trap
        more.click(); pg.wait_for_timeout(300)
        for _ in range(40): pg.keyboard.press("Tab")
        if not pg.evaluate("document.getElementById('bn-sheet').contains(document.activeElement)"): fail("focus escaped sheet")
        pg.keyboard.press("Escape")
        # language switch preserves page context
        pg.goto(LOC + "research.html", wait_until="load"); pg.locator("#bn-more").click(); pg.wait_for_timeout(300)
        href = pg.locator("#bn-sheet a[hreflang='zh-CN']").get_attribute("href")
        if not href.endswith("cn-research.html"): fail("language switch lost page context: " + href)
        pg.goto(LOC + "cn-teaching.html", wait_until="load"); pg.locator("#bn-more").click(); pg.wait_for_timeout(300)
        href = pg.locator("#bn-sheet a[hreflang='en']").get_attribute("href")
        if not href.endswith("teaching.html") or "cn-" in href: fail("zh->en switch wrong: " + href)
        # active states
        for rel, tab in [("index.html", "Home"), ("research.html", "Research"), ("stats-clinic.html", "Research"), ("Research_Lab/index.html", "Research"), ("student-hub/index.html", "Scholarships"), ("fast-ai.html", "Learn AI")]:
            pg.goto(LOC + rel, wait_until="load")
            cur = pg.locator(".bnav [aria-current='page'] span").all_inner_texts()
            if cur != [tab]: fail(f"active tab on {rel}: {cur} != {tab}")
        pg.goto(LOC + "about.html", wait_until="load")
        if "on" not in (pg.locator("#bn-more").get_attribute("class") or ""): fail("More not active on about.html")
        # content not hidden behind the fixed bar: last element above the bar after scrolling to the end
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(200)
        gap = pg.evaluate("document.body.getBoundingClientRect().bottom - document.querySelector('.bnav').getBoundingClientRect().top")
        if gap < 0: fail(f"page bottom obscured by bar by {-gap}px")
        ctx.close(); b.close()
    for k, v in browser_res.items():
        for item in v: (fail if k != "console_errors" else (lambda m: notes.append("console: " + m)))(f"{k}: {item}")
except ImportError:
    fail("playwright not installed")

print(json.dumps({"pages": len(pages), "failures": fails, "notes": notes[:40]}, indent=1, ensure_ascii=False))
sys.exit(1 if fails else 0)
