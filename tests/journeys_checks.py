"""Homepage journeys: tabs switch, keyboard works, no-JS shows all panels, no overflow, links resolve."""
import functools, http.server, json, os, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent; os.chdir(ROOT)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT))); P = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []; U = f"http://127.0.0.1:{P}/index.html"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w in (1440, 390):
        pg = b.new_context(viewport={"width": w, "height": 900}).new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(U); pg.wait_for_timeout(300)
        h1 = pg.inner_text("h1")
        if "researchers" not in h1.lower() or "healthcare can trust" not in h1.lower(): F.append(f"h1 {h1!r}")
        vis = lambda: [pg.is_visible(f"#jp-{i}") for i in (1, 2, 3, 4)]
        if vis() != [True, False, False, False]: F.append(f"initial panels {vis()}")
        pg.click("#jt-3"); pg.wait_for_timeout(100)
        if vis() != [False, False, True, False] or pg.get_attribute("#jt-3", "aria-selected") != "true": F.append("click tab 3")
        pg.focus("#jt-3"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(100)
        if vis() != [False, False, False, True]: F.append("arrow right")
        pg.keyboard.press("Home"); pg.wait_for_timeout(100)
        if vis()[0] is not True: F.append("home key")
        if pg.evaluate("document.documentElement.scrollWidth") > w: F.append(f"overflow at {w}")
        for sel in ("#jt-1", "#jt-4"):
            if pg.evaluate("s=>document.querySelector(s).getBoundingClientRect().height", sel) < 44: F.append("tab <44px " + sel)
        if errs: F.append(f"page errors {errs}")
        if w == 1440: pg.locator("#journeys").scroll_into_view_if_needed(); pg.evaluate("document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'))"); pg.screenshot(path="docs/screenshots/after_home_v2_1440.png")
        else: pg.screenshot(path="docs/screenshots/after_home_v2_390.png")
    nj = b.new_context(viewport={"width": 1200, "height": 900}, java_script_enabled=False).new_page(); nj.goto(U)
    if [nj.is_visible(f"#jp-{i}") for i in (1, 2, 3, 4)] != [True] * 4: F.append("no-JS panels hidden")
    # internal link targets exist
    html = (ROOT / "index.html").read_text(encoding="utf-8"); sec = html[html.index('id="journeys"'):html.index('id="about"')]
    for h in re.findall(r'href="([^":?#]+)(?:[?#][^"]*)?"', sec):
        if h != "#" and not h.startswith("#") and not (ROOT / h).exists(): F.append("missing " + h)
    b.close()
print(json.dumps({"failures": F}, indent=1)); sys.exit(1 if F else 0)
